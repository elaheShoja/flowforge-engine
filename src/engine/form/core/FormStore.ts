import {
  validateField as executeValidateField,
  validateSchema as executeValidateSchema,
  validationRegistry,
} from "@/engine/validation";

import type {
  FieldRegistrationConfig,
  FieldState,
  FieldSubscriber,
  FormState,
  FormStore,
  FormStoreConfig,
  FormSubscriber,
  FormValues,
} from "./types";

export function createFormStore<TValues extends FormValues = FormValues>(
  config: FormStoreConfig<TValues> = {}
): FormStore<TValues> {
  const {
    initialValues = {} as TValues,
    validationSchema,
    validationMode = "onBlur",
    clearOnHide: globalClearOnHide = true,
  } = config;

  let currentInitialValues: TValues = { ...initialValues };

  const fields = new Map<string, FieldState>();
  const fieldSubscribers = new Map<string, Set<FieldSubscriber>>();
  const formSubscribers = new Set<FormSubscriber>();

  let isSubmitting = false;
  let isSubmitSuccessful = false;
  let submitCount = 0;

  function notifyField(name: string): void {
    const state = fields.get(name);
    if (!state) return;
    const subs = fieldSubscribers.get(name);
    if (subs) {
      subs.forEach((cb) => cb({ ...state }));
    }
  }

  function notifyForm(): void {
    const formState = getState();
    formSubscribers.forEach((cb) => cb(formState));
  }

  function resolveEffectiveClearOnHide(field: FieldState): boolean {
    if (field.selfClearOnHide !== undefined) {
      return field.selfClearOnHide;
    }
    if (field.inheritedClearOnHide !== undefined) {
      return field.inheritedClearOnHide;
    }
    return globalClearOnHide;
  }

  function updateEffectiveVisibility(
    field: FieldState,
    name: string,
    nextSelfVisible: boolean,
    nextParentVisible: boolean
  ): void {
    const wasEffectiveVisible = field.effectiveVisible;
    const nextEffectiveVisible = nextSelfVisible && nextParentVisible;

    field.selfVisible = nextSelfVisible;
    field.parentVisible = nextParentVisible;
    field.effectiveVisible = nextEffectiveVisible;
    field.visible = nextEffectiveVisible;

    const shouldClear = resolveEffectiveClearOnHide(field);

    if (wasEffectiveVisible && !nextEffectiveVisible && shouldClear) {
      field.value = field.defaultValue;
      field.error = undefined;
      field.errors = [];
      field.touched = false;
      field.dirty = false;
    }

    notifyField(name);
    notifyForm();
  }

  function computeValues(): TValues {
    const values: Record<string, unknown> = {};

    fields.forEach((field, name) => {
      const shouldClear = resolveEffectiveClearOnHide(field);
      if (!field.effectiveVisible && shouldClear) {
        return;
      }
      values[name] = field.value;
    });

    return values as TValues;
  }

  function computeErrors(): Record<string, string | undefined> {
    const errors: Record<string, string | undefined> = {};
    fields.forEach((field, name) => {
      if (field.effectiveVisible && field.error) {
        errors[name] = field.error;
      }
    });
    return errors;
  }

  function computeTouched(): Record<string, boolean> {
    const touched: Record<string, boolean> = {};
    fields.forEach((field, name) => {
      touched[name] = field.touched;
    });
    return touched;
  }

  /**
   * Synchronously evaluates all visible fields against @/engine/validation
   * so `isValid` is accurate from initial mount (before fields are blurred).
   */
  function checkFormValidity(values: TValues): boolean {
    for (const [name, field] of fields.entries()) {
      if (!field.effectiveVisible) continue;

      if (field.error) {
        return false;
      }

      if (field.rules && field.rules.length > 0) {
        const res = executeValidateField(
          name,
          field.value,
          { rules: field.rules },
          validationRegistry,
          values
        );
        if (!res.valid) {
          return false;
        }
      }

      if (validationSchema?.fields[name]) {
        const res = executeValidateField(
          name,
          field.value,
          validationSchema.fields[name],
          validationRegistry,
          values
        );
        if (!res.valid) {
          return false;
        }
      }
    }

    if (validationSchema) {
      const schemaRes = executeValidateSchema(
        validationSchema,
        values,
        validationRegistry
      );
      if (!schemaRes.valid) {
        return false;
      }
    }

    return true;
  }

  function getState(): FormState<TValues> {
    const values = computeValues();
    const errors = computeErrors();
    const touched = computeTouched();
    const isValid = checkFormValidity(values);
    const isDirty = Array.from(fields.values()).some((f) => f.dirty);
    const isValidating = Array.from(fields.values()).some((f) => f.validating);

    return {
      values,
      initialValues: currentInitialValues,
      errors,
      touched,
      dirty: isDirty,
      isValid,
      isValidating,
      isSubmitting,
      isSubmitSuccessful,
      submitCount,
    };
  }

  function resolveInitialFieldValue(name: string, fallbackDefault: unknown): unknown {
    if (
      currentInitialValues &&
      Object.prototype.hasOwnProperty.call(currentInitialValues, name)
    ) {
      const topVal = currentInitialValues[name];
      if (topVal !== undefined) return topVal;
    }
    return fallbackDefault !== undefined ? fallbackDefault : "";
  }

  function registerField(name: string, fieldConfig: FieldRegistrationConfig): () => void {
    const existing = fields.get(name);

    if (!existing) {
      const fallbackDefault =
        fieldConfig.defaultValue !== undefined ? fieldConfig.defaultValue : "";
      const resolvedValue = resolveInitialFieldValue(name, fallbackDefault);

      const selfVisible = fieldConfig.visible ?? true;
      const parentVisible = fieldConfig.parentVisible ?? true;
      const effectiveVisible = selfVisible && parentVisible;

      const fieldState: FieldState = {
        value: resolvedValue,
        defaultValue: fallbackDefault,
        errors: [],
        error: undefined,
        touched: false,
        dirty: false,
        validating: false,
        disabled: fieldConfig.disabled ?? false,
        rules: fieldConfig.rules,

        visible: effectiveVisible,
        selfVisible,
        parentVisible,
        effectiveVisible,
        selfClearOnHide: fieldConfig.clearOnHide,
        inheritedClearOnHide: fieldConfig.inheritedClearOnHide,
      };

      if (!effectiveVisible && resolveEffectiveClearOnHide(fieldState)) {
        fieldState.value = fallbackDefault;
      }

      fields.set(name, fieldState);
    } else {
      existing.rules = fieldConfig.rules ?? existing.rules;
      if (fieldConfig.disabled !== undefined) existing.disabled = fieldConfig.disabled;
      if (fieldConfig.clearOnHide !== undefined) {
        existing.selfClearOnHide = fieldConfig.clearOnHide;
      }
      if (fieldConfig.inheritedClearOnHide !== undefined) {
        existing.inheritedClearOnHide = fieldConfig.inheritedClearOnHide;
      }

      const nextSelfVisible = fieldConfig.visible ?? existing.selfVisible;
      const nextParentVisible = fieldConfig.parentVisible ?? existing.parentVisible;
      if (
        nextSelfVisible !== existing.selfVisible ||
        nextParentVisible !== existing.parentVisible
      ) {
        updateEffectiveVisibility(existing, name, nextSelfVisible, nextParentVisible);
      }
    }

    notifyField(name);
    notifyForm();

    return () => {
      fields.delete(name);
      fieldSubscribers.delete(name);
      notifyForm();
    };
  }

  function getFieldValue<T = unknown>(name: string): T {
    return fields.get(name)?.value as T;
  }

  function getFieldState<T = unknown>(name: string): FieldState<T> | undefined {
    return fields.get(name) as FieldState<T> | undefined;
  }

  async function validateField(name: string): Promise<boolean> {
    const field = fields.get(name);
    if (!field || !field.effectiveVisible) return true;

    field.validating = true;
    notifyField(name);

    let hasError = false;
    let errorMessage: string | undefined = undefined;
    const currentValues = computeValues();

    if (field.rules && field.rules.length > 0) {
      const result = executeValidateField(
        name,
        field.value,
        { rules: field.rules },
        validationRegistry,
        currentValues
      );

      if (!result.valid && result.errors.length > 0) {
        hasError = true;
        errorMessage = result.errors[0].message;
        field.errors = result.errors;
      }
    }

    if (!hasError && validationSchema?.fields[name]) {
      const result = executeValidateField(
        name,
        field.value,
        validationSchema.fields[name],
        validationRegistry,
        currentValues
      );

      if (!result.valid && result.errors.length > 0) {
        hasError = true;
        errorMessage = result.errors[0].message;
        field.errors = result.errors;
      }
    }

    if (!hasError) {
      field.errors = [];
      field.error = undefined;
    } else {
      field.error = errorMessage;
    }

    field.validating = false;
    notifyField(name);
    notifyForm();

    return !hasError;
  }

  async function validateForm(): Promise<boolean> {
    let isValid = true;

    const fieldPromises = Array.from(fields.entries()).map(async ([name, field]) => {
      if (!field.effectiveVisible) return true;
      field.touched = true;
      const valid = await validateField(name);
      if (!valid) isValid = false;
      return valid;
    });

    await Promise.all(fieldPromises);

    if (validationSchema) {
      const schemaResult = executeValidateSchema(
        validationSchema,
        computeValues(),
        validationRegistry
      );

      if (!schemaResult.valid) {
        isValid = false;
        Object.entries(schemaResult.fields).forEach(([fieldName, res]) => {
          const field = fields.get(fieldName);
          if (field && field.effectiveVisible && !res.valid && res.errors.length > 0) {
            field.touched = true;
            field.error = res.errors[0].message;
            field.errors = res.errors;
            notifyField(fieldName);
          }
        });
      }
    }

    notifyForm();
    return isValid;
  }

  function setFieldValue(name: string, value: unknown, shouldValidate = true): void {
    const field = fields.get(name);
    if (!field) return;

    field.value = value;
    field.dirty = value !== field.defaultValue;

    notifyField(name);
    notifyForm();

    if (
      shouldValidate &&
      (validationMode === "onChange" ||
        (validationMode === "onBlur" && field.touched))
    ) {
      void validateField(name);
    }
  }

  function setFieldTouched(name: string, touched = true, shouldValidate = true): void {
    const field = fields.get(name);
    if (!field) return;

    field.touched = touched;
    notifyField(name);
    notifyForm();

    if (shouldValidate && validationMode === "onBlur") {
      void validateField(name);
    }
  }

  function setFieldError(name: string, error?: string): void {
    const field = fields.get(name);
    if (!field) return;

    field.error = error;
    notifyField(name);
    notifyForm();
  }

  function setFieldVisibility(name: string, visible: boolean): void {
    const field = fields.get(name);
    if (!field || field.selfVisible === visible) return;
    updateEffectiveVisibility(field, name, visible, field.parentVisible);
  }

  function setFieldParentVisibility(
    name: string,
    parentVisible: boolean,
    inheritedClearOnHide?: boolean
  ): void {
    const field = fields.get(name);
    if (!field) return;
    if (inheritedClearOnHide !== undefined) {
      field.inheritedClearOnHide = inheritedClearOnHide;
    }
    if (field.parentVisible === parentVisible) return;
    updateEffectiveVisibility(field, name, field.selfVisible, parentVisible);
  }

  function setFieldDisabled(name: string, disabled: boolean): void {
    const field = fields.get(name);
    if (!field || field.disabled === disabled) return;

    field.disabled = disabled;
    notifyField(name);
    notifyForm();
  }

  function setValues(values: Partial<TValues>, shouldValidate = false): void {
    Object.entries(values).forEach(([name, val]) => {
      const field = fields.get(name);
      if (field) {
        field.value = val;
        field.dirty = val !== field.defaultValue;
        notifyField(name);
      }
    });

    notifyForm();

    if (shouldValidate) {
      void validateForm();
    }
  }

  function reset(newValues?: TValues): void {
    if (newValues) {
      currentInitialValues = { ...newValues };
    }

    fields.forEach((field, name) => {
      const resetVal = resolveInitialFieldValue(name, field.defaultValue);
      field.value = resetVal;
      field.error = undefined;
      field.errors = [];
      field.touched = false;
      field.dirty = false;
      field.validating = false;
      notifyField(name);
    });

    isSubmitting = false;
    isSubmitSuccessful = false;
    submitCount = 0;

    notifyForm();
  }

  function setSubmitting(submitting: boolean): void {
    isSubmitting = submitting;
    notifyForm();
  }

  function setSubmitSuccessful(isSuccess: boolean): void {
    isSubmitSuccessful = isSuccess;
    notifyForm();
  }

  function incrementSubmitCount(): void {
    submitCount += 1;
    notifyForm();
  }

  function subscribeField(name: string, callback: FieldSubscriber): () => void {
    let subs = fieldSubscribers.get(name);
    if (!subs) {
      subs = new Set();
      fieldSubscribers.set(name, subs);
    }
    subs.add(callback);

    const current = fields.get(name);
    if (current) {
      callback({ ...current });
    }

    return () => {
      subs?.delete(callback);
    };
  }

  function subscribeForm(callback: FormSubscriber): () => void {
    formSubscribers.add(callback);
    callback(getState());

    return () => {
      formSubscribers.delete(callback);
    };
  }

  return {
    getState,
    getFieldValue,
    getFieldState,
    registerField,
    setFieldValue,
    setFieldTouched,
    setFieldError,
    setFieldVisibility,
    setFieldParentVisibility,
    setFieldDisabled,
    setValues,
    setSubmitting,
    setSubmitSuccessful,
    incrementSubmitCount,
    reset,
    validateField,
    validateForm,
    subscribeField,
    subscribeForm,
  };
}