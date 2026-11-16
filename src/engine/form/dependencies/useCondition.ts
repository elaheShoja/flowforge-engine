import { useEffect, useState } from "react";
import { useFormContext } from "../core/FormContext";
import { evaluateCondition } from "./evaluateCondition";
import type { DependencyPredicate } from "./types";

/**
 * React hook for conditional visibility in code-first JSX forms.
 * Observes dependent fields and returns a reactive boolean.
 */
export function useCondition(condition: DependencyPredicate | undefined): boolean {
  const store = useFormContext();

  const [isMet, setIsMet] = useState(() => {
    return evaluateCondition(condition, store.getState().values);
  });

  useEffect(() => {
    if (!condition) {
      setIsMet(true);
      return;
    }

    // Initial check
    setIsMet(evaluateCondition(condition, store.getState().values));

    // Subscribe to store updates
    const unsubscribe = store.subscribeForm((formState) => {
      const nextIsMet = evaluateCondition(condition, formState.values);
      setIsMet((prev) => (prev !== nextIsMet ? nextIsMet : prev));
    });

    return () => {
      unsubscribe();
    };
  }, [condition, store]);

  return isMet;
}