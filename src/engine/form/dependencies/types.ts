export type DependencyOperator =
  | "equals"
  | "notEquals"
  | "contains"
  | "notContains"
  | "in"
  | "notIn"
  | "greaterThan"
  | "lessThan"
  | "greaterThanOrEqual"
  | "lessThanOrEqual"
  | "isEmpty"
  | "isNotEmpty";

export interface FieldCondition {
  field: string;
  operator: DependencyOperator;
  value?: unknown;
}

export interface ComplexCondition {
  and?: Array<FieldCondition | ComplexCondition>;
  or?: Array<FieldCondition | ComplexCondition>;
}

export type DependencyPredicate = FieldCondition | ComplexCondition;

export type DependencyAction =
  | { type: "visible"; when: DependencyPredicate }
  | { type: "disabled"; when: DependencyPredicate }
  | {
      type: "filterOptions";
      parentField: string;
      optionsMap: Record<string, Array<{ value: string; label: string }>>;
      resetOnChange?: boolean; // Default: true
    };

export type DependencyRule = DependencyPredicate | DependencyAction[];