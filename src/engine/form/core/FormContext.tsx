import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";

import { createFormStore } from "./FormStore";
import type { FormStore, FormStoreConfig, FormValues } from "./types";

const FormContext = createContext<FormStore<any> | null>(null);
const FormDisabledContext = createContext<boolean>(false);

export interface FormProviderProps<TValues extends FormValues = FormValues>
  extends FormStoreConfig<TValues> {
  store?: FormStore<TValues>;
  disabled?: boolean;
  children: ReactNode;
}

export function FormProvider<TValues extends FormValues = FormValues>({
  store: externalStore,
  initialValues,
  validationSchema,
  validationMode,
  clearOnHide,
  enableReinitialize = false,
  disabled = false,
  children,
}: FormProviderProps<TValues>) {
  const internalStoreRef = useRef<FormStore<TValues> | null>(null);

  if (!externalStore && !internalStoreRef.current) {
    internalStoreRef.current = createFormStore<TValues>({
      initialValues,
      validationSchema,
      validationMode,
      clearOnHide,
      enableReinitialize,
    });
  }

  const store = externalStore ?? internalStoreRef.current!;

  // Handle controlled initialValues updates without overwriting dirty fields
  const prevInitialValuesRef = useRef(initialValues);
  useEffect(() => {
    if (
      enableReinitialize &&
      initialValues &&
      prevInitialValuesRef.current !== initialValues
    ) {
      prevInitialValuesRef.current = initialValues;

      // Update pristine fields with newly arrived initialValues
      const valuesToUpdate: Partial<TValues> = {};
      Object.entries(initialValues).forEach(([key, val]) => {
        const field = store.getFieldState(key);
        if (!field || !field.dirty) {
          valuesToUpdate[key as keyof TValues] = val as any;
        }
      });

      if (Object.keys(valuesToUpdate).length > 0) {
        store.setValues(valuesToUpdate);
      }
    }
  }, [initialValues, enableReinitialize, store]);

  return (
    <FormContext.Provider value={store}>
      <FormDisabledContext.Provider value={Boolean(disabled)}>
        {children}
      </FormDisabledContext.Provider>
    </FormContext.Provider>
  );
}

export function useFormContext<TValues extends FormValues = FormValues>(): FormStore<TValues> {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error("useFormContext must be used within a FormProvider or <Form>.");
  }
  return context as FormStore<TValues>;
}

export function useFormDisabled(): boolean {
  return useContext(FormDisabledContext);
}