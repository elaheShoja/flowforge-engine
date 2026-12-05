import { useCallback, useEffect, useMemo, useState } from "react";
import { useFormContext, useFormDisabled } from "./FormContext";
import { useSectionContext } from "../context/SectionContext";
import type { FieldRegistrationConfig, FieldState } from "./types";

export interface UseFieldOptions extends FieldRegistrationConfig {
  validateOnChange?: boolean;
  validateOnBlur?: boolean;
  required?: boolean;
}

export interface UseFieldReturn<TValue = unknown> {
  value: TValue;
  defaultValue: TValue;
  error?: string;
  errors: FieldState["errors"];
  touched: boolean;
  dirty: boolean;
  validating: boolean;
  disabled: boolean;
  visible: boolean;

  setValue: (value: TValue, shouldValidate?: boolean) => void;
  setTouched: (touched?: boolean, shouldValidate?: boolean) => void;
  setError: (error?: string) => void;
  validate: () => Promise<boolean>;
}

export function useField<TValue = unknown>(
  name: string,
  options: UseFieldOptions = {}
): UseFieldReturn<TValue> {
  const store = useFormContext();
  const formDisabled = useFormDisabled();
  const section = useSectionContext();

  // Stable serialization key for rules so useEffect does not churn on re-renders
  const rulesKey = JSON.stringify(options.rules ?? []);

  const mergedRules = useMemo(() => {
    const base = options.rules ? [...options.rules] : [];
    if (options.required && !base.some((r) => r.type === "required")) {
      base.unshift({ type: "required" });
    }
    return base;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rulesKey, options.required]);

  const [fieldState, setFieldState] = useState<FieldState<TValue>>(() => {
    const existing = store.getFieldState<TValue>(name);
    if (existing) return existing;

    const selfVisible = options.visible ?? true;
    const parentVisible = section.parentVisible;
    const fallbackDefault = (options.defaultValue ?? "") as TValue;
    const effectiveVisible = selfVisible && parentVisible;

    return {
      value: fallbackDefault,
      defaultValue: fallbackDefault,
      error: undefined,
      errors: [],
      touched: false,
      dirty: false,
      validating: false,
      disabled: options.disabled ?? false,
      rules: mergedRules,

      visible: effectiveVisible,
      selfVisible,
      parentVisible,
      effectiveVisible,
      selfClearOnHide: options.clearOnHide,
      inheritedClearOnHide: section.inheritedClearOnHide,
    };
  });

  useEffect(() => {
    const unregister = store.registerField(name, {
      defaultValue: options.defaultValue,
      rules: mergedRules,
      disabled: options.disabled,
      visible: options.visible,
      parentVisible: section.parentVisible,
      clearOnHide: options.clearOnHide,
      inheritedClearOnHide: section.inheritedClearOnHide,
    });

    const unsubscribe = store.subscribeField(name, (next) => {
      setFieldState(next as FieldState<TValue>);
    });

    return () => {
      unsubscribe();
      unregister();
    };
  }, [
    name,
    store,
    options.defaultValue,
    options.disabled,
    options.visible,
    options.clearOnHide,
    section.parentVisible,
    section.inheritedClearOnHide,
    mergedRules,
  ]);

  const setValue = useCallback(
    (value: TValue, shouldValidate?: boolean) => {
      store.setFieldValue(name, value, shouldValidate ?? options.validateOnChange);
    },
    [store, name, options.validateOnChange]
  );

  const setTouched = useCallback(
    (touched = true, shouldValidate?: boolean) => {
      store.setFieldTouched(name, touched, shouldValidate ?? options.validateOnBlur);
    },
    [store, name, options.validateOnBlur]
  );

  const setError = useCallback(
    (error?: string) => {
      store.setFieldError(name, error);
    },
    [store, name]
  );

  const validate = useCallback(() => {
    return store.validateField(name);
  }, [store, name]);

  return {
    value: fieldState.value,
    defaultValue: fieldState.defaultValue,
    error: fieldState.error,
    errors: fieldState.errors,
    touched: fieldState.touched,
    dirty: fieldState.dirty,
    validating: fieldState.validating,
    disabled: Boolean(fieldState.disabled || formDisabled),
    visible: fieldState.effectiveVisible,
    setValue,
    setTouched,
    setError,
    validate,
  };
}