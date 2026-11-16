import { serializePayload } from "./serializer";
import type { FormSubmitContext, SubmissionPipelineConfig } from "./types";
import type { FormValues } from "../core/types";

/**
 * Executes the complete submission workflow:
 * 1. Form validation
 * 2. beforeSubmit data transformation
 * 3. Contextual parameter merging (submitParam overrides form values)
 * 4. Payload serialization (auto, json, or formData)
 * 5. Handler resolution (submitFn takes precedence over submitService)
 * 6. Success / error lifecycle invocation
 */
export async function executeSubmitPipeline<
  TValues extends FormValues = FormValues,
  TResult = unknown,
>(config: SubmissionPipelineConfig<TValues, TResult>): Promise<boolean> {
  const {
    store,
    submitFn,
    submitService,
    submitParam,
    serializationMode = "auto",
    serviceRegistry,
    beforeSubmit,
    onSubmitSuccess,
    onSubmitError,
  } = config;

  store.incrementSubmitCount();

  // 1. Validate all fields
  const isValid = await store.validateForm();
  if (!isValid) {
    const state = store.getState();
    const firstErrorField = Object.keys(state.errors)[0];
    if (firstErrorField && typeof document !== "undefined") {
      const element = document.getElementById(`ff-form-field-${firstErrorField}`);
      element?.focus();
    }
    return false;
  }

  store.setSubmitting(true);
  store.setSubmitSuccessful(false);

  const rawValues = store.getState().values;

  try {
    // 2. Pre-submit transformation hook
    let transformedValues = rawValues;
    if (beforeSubmit) {
      transformedValues = await beforeSubmit(rawValues);
    }

    // 3. Serialize payload (submitParam overrides colliding keys)
    const payload = serializePayload(transformedValues, submitParam, {
      mode: serializationMode,
    });

    const submitContext: FormSubmitContext<TValues> = {
      payload,
      rawValues: transformedValues,
      formState: store.getState(),
      store,
    };

    let response: TResult;

    // 4. Resolve and invoke dispatcher
    if (submitFn) {
      if (submitService && import.meta.env?.DEV) {
        console.warn(
          `[FlowForge Form] Both 'submitFn' and 'submitService' ("${submitService}") were provided. Bypassing 'submitService' in favor of direct 'submitFn'.`
        );
      }
      response = (await submitFn(payload, submitContext)) as TResult;
    } else if (submitService) {
      const handler = serviceRegistry?.get(submitService);
      if (!handler) {
        throw new Error(
          `[FlowForge Form] Unknown submission service: "${submitService}". Ensure it is registered in FormServiceRegistry.`
        );
      }
      response = (await handler(payload, submitContext)) as TResult;
    } else {
      // Default: emit serialized payload if no custom handler is configured
      response = payload as unknown as TResult;
    }

    store.setSubmitSuccessful(true);
    onSubmitSuccess?.(response, submitContext);
    return true;
  } catch (err: unknown) {
    store.setSubmitSuccessful(false);
    const errorContext: FormSubmitContext<TValues> = {
      payload: {},
      rawValues,
      formState: store.getState(),
      store,
    };
    onSubmitError?.(err, errorContext);
    return false;
  } finally {
    store.setSubmitting(false);
  }
}