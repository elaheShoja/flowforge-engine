import { serializePayload } from "./serializer";
import type {
  FormCallbackContext,
  SubmissionPipelineConfig,
} from "./types";
import type { FormValues } from "../core/types";

function cloneValues<T>(input: T): T {
  if (typeof structuredClone === "function") {
    try {
      return structuredClone(input);
    } catch {
      // Fallback for non-cloneable values such as File instances
    }
  }
  if (Array.isArray(input)) {
    return input.map((item) => cloneValues(item)) as unknown as T;
  }
  if (
    input &&
    typeof input === "object" &&
    !(input instanceof File) &&
    !(input instanceof Blob)
  ) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      out[k] = cloneValues(v);
    }
    return out as T;
  }
  return input;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) return false;
  if (typeof FormData !== "undefined" && value instanceof FormData) return false;
  if (
    value instanceof Date ||
    value instanceof RegExp ||
    value instanceof Map ||
    value instanceof Set
  ) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}

export async function executeSubmitPipeline<TValues extends FormValues = FormValues>(
  config: SubmissionPipelineConfig<TValues>
): Promise<void> {
  const {
    formId = "flowforge-form",
    store,
    submitFn,
    submitService,
    submitParam,
    serializationMode = "auto",
    services,
    serviceRegistry,
    beforeSubmit,
    onSubmitSuccess,
    onSubmitError,
  } = config;

  // 1. Validate all visible fields first
  const isValid = await store.validateForm();
  if (!isValid) {
    return;
  }

  const baseContext: FormCallbackContext<TValues> = {
    formId,
    action: submitService ? "service" : "submit",
    ...(submitService ? { serviceName: submitService } : {}),
    serializationMode,
    ...(submitParam ? { submitParam: cloneValues(submitParam) } : {}),
    formState: store.getState(),
    store,
    timestamp: new Date().toISOString(),
  };

  store.setSubmitting(true);
  store.incrementSubmitCount();

  let serializedPayload: unknown = undefined;

  try {
    // 2. Defensive deep clone so beforeSubmit never mutates live store values
    let workingValues: TValues = cloneValues(store.getState().values);

    // 3. Execute beforeSubmit(context, values)
    if (beforeSubmit) {
      const transformed = await beforeSubmit(baseContext, workingValues);

      // Explicit cancellation: halt cleanly without calling onSubmitError
      if (transformed === false || transformed === null) {
        return;
      }

      // Invalid return guard
      if (!isPlainObject(transformed)) {
        throw new TypeError(
          "beforeSubmit must return a plain payload object or false to cancel."
        );
      }

      workingValues = cloneValues(transformed) as TValues;
    }

    // 4. Serialize transformed values and merge submitParam
    serializedPayload = serializePayload(workingValues, {
      mode: serializationMode,
      submitParam: submitParam ? cloneValues(submitParam) : undefined,
    });

    const dispatchContext: FormCallbackContext<TValues> = {
      ...baseContext,
      submittedValues: serializedPayload,
      formState: store.getState(),
      timestamp: new Date().toISOString(),
    };

    // 5. Unified dispatch target: named service OR direct onSubmit callback
    let result: unknown;

    if (submitService) {
      const declarativeHandler = services?.[submitService];
      const registryHandler = serviceRegistry?.get(submitService);

      if (declarativeHandler) {
        result = await declarativeHandler(dispatchContext, serializedPayload);
      } else if (registryHandler) {
        result = await registryHandler(serializedPayload, dispatchContext);
      } else {
        throw new Error(
          `Submit service "${submitService}" is not defined in Form "services".`
        );
      }
    } else if (submitFn) {
      result = await submitFn(dispatchContext, serializedPayload);
    }

    // 6. Uniform success handling
    store.setSubmitSuccessful(true);
    onSubmitSuccess?.(dispatchContext, result);
  } catch (error) {
    store.setSubmitSuccessful(false);
    const errorContext: FormCallbackContext<TValues> = {
      ...baseContext,
      ...(serializedPayload !== undefined
        ? { submittedValues: serializedPayload }
        : {}),
      formState: store.getState(),
      timestamp: new Date().toISOString(),
    };
    onSubmitError?.(errorContext, error);
  } finally {
    store.setSubmitting(false);
  }
}