import type { FormState, FormStore, FormValues } from "../core/types";

export type SerializationMode = "auto" | "json" | "formData";

export interface SerializerOptions {
  mode?: SerializationMode;
  submitParam?: Record<string, unknown>;
  deletedFilesSuffix?: string;
}

export interface FormCallbackContext<TValues extends FormValues = FormValues> {
  formId: string;
  action: "submit" | "service" | "customButton" | "cancel";
  serviceName?: string;
  triggerButtonId?: string;
  handlerName?: string;
  serializationMode: SerializationMode;
  submitParam?: Record<string, unknown>;
  submittedValues?: unknown;
  formState: FormState<TValues>;
  store: FormStore<TValues>;
  timestamp: string;
}

export type FormSubmitContext<TValues extends FormValues = FormValues> =
  FormCallbackContext<TValues>;

export type FormSubmitHandler<
  TPayload = any,
  TResponse = unknown,
  TValues extends FormValues = FormValues,
> = (
  context: FormCallbackContext<TValues>,
  values: TPayload
) => Promise<TResponse> | TResponse;

export type FormServiceHandler<TValues extends FormValues = FormValues> = (
  context: FormCallbackContext<TValues>,
  values: any
) => Promise<unknown> | unknown;

export interface SubmissionPipelineConfig<TValues extends FormValues = FormValues> {
  formId?: string;
  store: FormStore<TValues>;
  submitFn?: FormSubmitHandler<any, unknown, TValues>;
  submitService?: string;
  submitParam?: Record<string, unknown>;
  serializationMode?: SerializationMode;
  services?: Record<string, FormServiceHandler<TValues>>;
  serviceRegistry?: {
    get: (name: string) => ((payload: any, context?: any) => Promise<any> | any) | undefined;
  };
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
}