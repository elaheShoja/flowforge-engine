import type { ReactNode } from "react";
import { useCondition } from "./useCondition";
import type { DependencyPredicate } from "./types";

export interface FormConditionProps {
  /**
   * Predicate condition (field condition or complex and/or tree).
   */
  when: DependencyPredicate;

  /**
   * Content rendered when condition evaluates to true.
   */
  children: ReactNode | ((isMet: boolean) => ReactNode);

  /**
   * Optional fallback content rendered when condition evaluates to false.
   */
  fallback?: ReactNode;
}

/**
 * Declarative JSX wrapper for conditional form sections.
 */
export default function FormCondition({
  when,
  children,
  fallback = null,
}: FormConditionProps) {
  const isMet = useCondition(when);

  if (typeof children === "function") {
    return <>{children(isMet)}</>;
  }

  if (!isMet) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}