import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type {
  ValidationError,
  ValidationRule,
  ValidationSchema,
} from "@/engine/validation";
import type {
  ButtonPresetName,
  ButtonVariant,
  IconName,
  LayoutGap,
} from "@/engine/components";
import type {
  FormCallbackContext,
  FormServiceHandler,
  FormSubmitHandler,
  SerializationMode,
} from "../submission/types";
import type { FormSchema } from "../schema/schemaTypes";

import type { FormServiceRegistry } from "../registries/FormServiceRegistry";

export type FormValues = Record<string, unknown>;

export interface FieldState<TValue = unknown> {
  value: TValue;
  defaultValue: TValue;
  error?: string;
  errors: ValidationError[];
  touched: boolean;
  dirty: boolean;
  validating: boolean;
  disabled: boolean;
  rules?: ValidationRule[];

  visible: boolean;
  selfVisible: boolean;
  parentVisible: boolean;
  effectiveVisible: boolean;
  selfClearOnHide?: boolean;
  inheritedClearOnHide?: boolean;
}

export interface FormState<TValues extends FormValues = FormValues> {
  values: TValues;
  initialValues: TValues;
  errors: Record<string, string | undefined>;
  touched: Record<string, boolean>;
  dirty: boolean;
  isValid: boolean;
  isValidating: boolean;
  isSubmitting: boolean;
  isSubmitSuccessful: boolean;
  submitCount: number;
}

export type FieldSubscriber = (fieldState: FieldState) => void;
export type FormSubscriber = (formState: FormState) => void;

export interface FieldRegistrationConfig {
  defaultValue?: unknown;
  rules?: ValidationRule[];
  disabled?: boolean;
  visible?: boolean;
  parentVisible?: boolean;
  clearOnHide?: boolean;
  inheritedClearOnHide?: boolean;
}

export interface FormStoreConfig<TValues extends FormValues = FormValues> {
  initialValues?: TValues;
  validationSchema?: ValidationSchema;
  validationMode?: "onChange" | "onBlur" | "onSubmit";
  clearOnHide?: boolean;
  enableReinitialize?: boolean;
}

export interface FormStore<TValues extends FormValues = FormValues> {
  getState: () => FormState<TValues>;
  getFieldValue: <T = unknown>(name: string) => T;
  getFieldState: <T = unknown>(name: string) => FieldState<T> | undefined;

  registerField: (name: string, config: FieldRegistrationConfig) => () => void;
  setFieldValue: (name: string, value: unknown, shouldValidate?: boolean) => void;
  setFieldTouched: (name: string, touched?: boolean, shouldValidate?: boolean) => void;
  setFieldError: (name: string, error?: string) => void;

  setFieldVisibility: (name: string, visible: boolean) => void;
  setFieldParentVisibility: (
    name: string,
    parentVisible: boolean,
    inheritedClearOnHide?: boolean
  ) => void;
  setFieldDisabled: (name: string, disabled: boolean) => void;

  setValues: (values: Partial<TValues>, shouldValidate?: boolean) => void;
  setSubmitting: (isSubmitting: boolean) => void;
  setSubmitSuccessful: (isSuccess: boolean) => void;
  incrementSubmitCount: () => void;
  reset: (newValues?: TValues) => void;
  validateField: (name: string) => Promise<boolean>;
  validateForm: () => Promise<boolean>;

  subscribeField: (name: string, callback: FieldSubscriber) => () => void;
  subscribeForm: (callback: FormSubscriber) => () => void;
}

export interface CustomComponentRenderProps {
  name: string;
  label?: string;
  value: unknown;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  helperText?: string;
  onChange: (value: unknown) => void;
  onBlur: () => void;
}

export type CustomComponentRenderer = (
  props: CustomComponentRenderProps
) => ReactNode;

/* =========================================================
   Action Bar & Button Configuration Types
========================================================= */

export type PublicButtonKey = ButtonPresetName;

export interface PublicButtonOverride {
  enabled?: boolean;
  label?: string;
  loadingLabel?: string;
  className?: string;
  icon?: IconName | ReactNode;
  variant?: ButtonVariant;
  disabled?: boolean;
  onClick?: (
    context: FormCallbackContext,
    values: FormValues
  ) => void | Promise<void>;
}

export type FormButtonsConfig = Partial<
  Record<PublicButtonKey, boolean | PublicButtonOverride>
>;

export interface CustomButtonConfig {
  id?: string;
  label: string;
  handler: string;
  className?: string;
  icon?: IconName | ReactNode;
  variant?: ButtonVariant;
  disabled?: boolean;
}

export type FormCustomButtonHandler<TValues extends FormValues = FormValues> = (
  context: FormCallbackContext<TValues>,
  values: TValues
) => void | Promise<void>;

export interface FormProps<TValues extends FormValues = FormValues>
  extends Omit<ComponentPropsWithoutRef<"form">, "onSubmit" | "children"> {
  /**
   * Declarative schema defining layout, sections, fields, validation rules, and conditions.
   */
  schema?: FormSchema;

  initialValues?: TValues;
  validationSchema?: ValidationSchema;
  validationMode?: "onChange" | "onBlur" | "onSubmit";
  clearOnHide?: boolean;
  enableReinitialize?: boolean;
  disabled?: boolean;

  /**
   * Declarative custom field renderers keyed by schema `component` name.
   */
  components?: Record<string, CustomComponentRenderer>;

  /**
   * Declarative named service handlers (including RTK Query mutation triggers).
   */
  services?: Record<string, FormServiceHandler<TValues>>;

  onSubmit?: FormSubmitHandler<any, unknown, TValues>;
  submitService?: string;
  submitParam?: Record<string, unknown>;
  serializationMode?: SerializationMode;
  serviceRegistry?: FormServiceRegistry;

  beforeSubmit?: (
    context: FormCallbackContext<TValues>,
    values: TValues
  ) => Promise<TValues | false | null> | TValues | false | null;
  onSubmitSuccess?: (
    context: FormCallbackContext<TValues>,
    result: unknown
  ) => void;
  onSubmitError?: (
    context: FormCallbackContext<TValues>,
    error: unknown
  ) => void;
  onCancel?: (
    context: FormCallbackContext<TValues>,
    values: TValues
  ) => void;

  gap?: LayoutGap;
  buttons?: FormButtonsConfig | false;
  customButtons?: CustomButtonConfig[];
  stickyButtons?: boolean | "mobile";
  actionBarClassName?: string;

  children?: ReactNode;
}
export type { FormSubmitContext } from "../submission/types";