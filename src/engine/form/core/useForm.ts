import { useEffect, useState } from "react";
import { useFormContext } from "./FormContext";
import type { FormState, FormStore, FormValues } from "./types";

export interface UseFormReturn<TValues extends FormValues = FormValues> {
  store: FormStore<TValues>;
  state: FormState<TValues>;
  setFieldValue: FormStore<TValues>["setFieldValue"];
  setFieldTouched: FormStore<TValues>["setFieldTouched"];
  setFieldError: FormStore<TValues>["setFieldError"];
  setValues: FormStore<TValues>["setValues"];
  reset: FormStore<TValues>["reset"];
  validateForm: FormStore<TValues>["validateForm"];
  validateField: FormStore<TValues>["validateField"];
}

export function useForm<TValues extends FormValues = FormValues>(): UseFormReturn<TValues> {
  const store = useFormContext<TValues>();
  const [state, setState] = useState<FormState<TValues>>(() => store.getState());

  useEffect(() => {
    return store.subscribeForm((nextState) => {
      setState(nextState as FormState<TValues>);
    });
  }, [store]);

  return {
    store,
    state,
    setFieldValue: store.setFieldValue,
    setFieldTouched: store.setFieldTouched,
    setFieldError: store.setFieldError,
    setValues: store.setValues,
    reset: store.reset,
    validateForm: store.validateForm,
    validateField: store.validateField,
  };
}