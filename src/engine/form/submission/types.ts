import type { FormState, FormStore, FormValues } from "../core/types";

export type SerializationMode = "auto" | "json" | "formData";

export interface FormSubmitContext<TValues extends FormValues = FormValues> {
  payload: FormData | Record<string, unknown>;
  rawValues: TValues;
  formState: FormState<TValues>;
  store: FormStore<TValues>;
}

export type FormSubmitHandler<
  TPayload = FormData | Record<string, unknown>,
  TResult = unknown,
  TValues extends FormValues = FormValues,
> = (
  payload: TPayload,
  context: FormSubmitContext<TValues>
) => Promise<TResult> | TResult;

export interface SerializerOptions {
  mode?: SerializationMode;
  /**
   * Field key suffix convention for deleted file IDs.
   * @default "_delete"
   */
  deletedFilesSuffix?: string;
}

export interface SubmissionPipelineConfig<
  TValues extends FormValues = FormValues,
  TResult = unknown,
> {
  store: FormStore<TValues>;
  submitFn?: FormSubmitHandler<any, TResult, TValues>;
  submitService?: string;
  submitParam?: Record<string, unknown>;
  serializationMode?: SerializationMode;
  serviceRegistry?: {
    get: (name: string) => FormSubmitHandler<any, any, any> | undefined;
  };
  beforeSubmit?: (values: TValues) => Promise<TValues> | TValues;
  onSubmitSuccess?: (response: TResult, context: FormSubmitContext<TValues>) => void;
  onSubmitError?: (error: unknown, context: FormSubmitContext<TValues>) => void;
}