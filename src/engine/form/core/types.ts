import type { ComponentPropsWithoutRef, ReactNode } from "react";
import type { ValidationError, ValidationRule, ValidationSchema } from "@/engine/validation";
import type {
  ButtonPresetName,
  ButtonVariant,
  IconName,
  LayoutGap,
} from "@/engine/components";
import type { FormServiceRegistry } from "../registries/FormServiceRegistry";
import type { FormComponentRegistry } from "../registries/FormComponentRegistry";
import type { SerializationMode, FormSubmitHandler } from "../submission/types";
import type { FormSchema } from "../schema/schemaTypes";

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

export interface FormSubmitContext<TValues extends FormValues = FormValues> {
  payload: unknown;
  formState: FormState<TValues>;
  store: FormStore<TValues>;
}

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
  onClick?: (context: {
    values: FormValues;
    store: FormStore<any>;
    reset: () => void;
  }) => void | Promise<void>;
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
  values: TValues,
  context: {
    formState: FormState<TValues>;
    store: FormStore<TValues>;
  }
) => void | Promise<void>;

export interface FormProps<TValues extends FormValues = FormValues>
  extends Omit<ComponentPropsWithoutRef<"form">, "onSubmit" | "children"> {
  /**
   * Optional declarative schema. When provided, <Form schema={...} />
   * compiles and renders the schema using the unified Form Engine.
   */
  schema?: FormSchema;

  initialValues?: TValues;
  validationSchema?: ValidationSchema;
  validationMode?: "onChange" | "onBlur" | "onSubmit";
  clearOnHide?: boolean;
  enableReinitialize?: boolean;
  disabled?: boolean;

  onSubmit?: FormSubmitHandler<any, unknown, TValues>;
  submitService?: string;
  submitParam?: Record<string, unknown>;
  serializationMode?: SerializationMode;

  beforeSubmit?: (values: TValues) => Promise<TValues> | TValues;
  onSubmitSuccess?: (response: unknown, context: FormSubmitContext<TValues>) => void;
  onSubmitError?: (error: unknown, context: FormSubmitContext<TValues>) => void;
  onCancel?: () => void;

  /**
   * Vertical spacing between stacked top-level form fields or layout blocks.
   * Accepts FlowForge spacing tokens ("xs" | "sm" | "md" | "lg" | "xl") or pixel values.
   * @default "lg"
   */
  gap?: LayoutGap;

  /**
   * Public button selection & overrides (submit, save, send, cancel, reset, back, close, delete, edit).
   * Defaults to { submit: true, cancel: Boolean(onCancel) } when buttons are enabled.
   */
  buttons?: FormButtonsConfig | false;

  /**
   * Custom buttons defined by label, handler function name, CSS class, and icon.
   */
  customButtons?: CustomButtonConfig[];

  /**
   * Local handler lookup map for customButtons (falls back to FormServiceRegistry).
   */
  buttonHandlers?: Record<string, FormCustomButtonHandler<TValues>>;

  /**
   * Controls sticky/fixed positioning of the action bar.
   * - "mobile" (default): fixed bottom bar on mobile viewports (<= 768px)
   * - true: always fixed bottom bar
   * - false: static inline flow
   */
  stickyButtons?: boolean | "mobile";

  /**
   * Optional CSS class applied to the sticky/action bar container.
   */
  actionBarClassName?: string;

  serviceRegistry?: FormServiceRegistry;
  componentRegistry?: FormComponentRegistry;

  children?: ReactNode;
}