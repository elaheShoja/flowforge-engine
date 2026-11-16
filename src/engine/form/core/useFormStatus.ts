import { useEffect, useState } from "react";
import { useFormContext } from "./FormContext";

export interface FormStatus {
  isSubmitting: boolean;
  isValidating: boolean;
  isSubmitSuccessful: boolean;
  isValid: boolean;
  dirty: boolean;
  submitCount: number;
}

/**
 * Lightweight hook providing submit and lifecycle status
 * without subscribing to high-frequency form values.
 */
export function useFormStatus(): FormStatus {
  const store = useFormContext();
  const [status, setStatus] = useState<FormStatus>(() => {
    const s = store.getState();
    return {
      isSubmitting: s.isSubmitting,
      isValidating: s.isValidating,
      isSubmitSuccessful: s.isSubmitSuccessful,
      isValid: s.isValid,
      dirty: s.dirty,
      submitCount: s.submitCount,
    };
  });

  useEffect(() => {
    return store.subscribeForm((next) => {
      setStatus((prev) => {
        if (
          prev.isSubmitting === next.isSubmitting &&
          prev.isValidating === next.isValidating &&
          prev.isSubmitSuccessful === next.isSubmitSuccessful &&
          prev.isValid === next.isValid &&
          prev.dirty === next.dirty &&
          prev.submitCount === next.submitCount
        ) {
          return prev;
        }

        return {
          isSubmitting: next.isSubmitting,
          isValidating: next.isValidating,
          isSubmitSuccessful: next.isSubmitSuccessful,
          isValid: next.isValid,
          dirty: next.dirty,
          submitCount: next.submitCount,
        };
      });
    });
  }, [store]);

  return status;
}