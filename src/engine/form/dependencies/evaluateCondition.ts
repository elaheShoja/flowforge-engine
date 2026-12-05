import type {
  ComplexCondition,
  DependencyOperator,
  DependencyPredicate,
  FieldCondition,
} from "./types";

/**
 * Checks if a value is empty according to FlowForge standards:
 * undefined, null, empty string, whitespace-only string, or empty array.
 */
export function isEmptyValue(val: unknown): boolean {
  if (val === undefined || val === null) {
    return true;
  }
  if (typeof val === "string") {
    return val.trim().length === 0;
  }
  if (Array.isArray(val)) {
    return val.length === 0;
  }
  if (typeof val === "object") {
    return Object.keys(val).length === 0;
  }
  return false;
}

/**
 * Evaluates an atomic operator against field value and target comparison value.
 */
function evaluateOperator(
  operator: DependencyOperator,
  fieldVal: unknown,
  targetVal: unknown
): boolean {
  switch (operator) {
    case "equals":
      return fieldVal === targetVal;

    case "notEquals":
      return fieldVal !== targetVal;

    case "isEmpty":
      return isEmptyValue(fieldVal);

    case "isNotEmpty":
      return !isEmptyValue(fieldVal);

    case "contains":
      if (typeof fieldVal === "string" && typeof targetVal === "string") {
        return fieldVal.includes(targetVal);
      }
      if (Array.isArray(fieldVal)) {
        return fieldVal.includes(targetVal);
      }
      return false;

    case "notContains":
      if (typeof fieldVal === "string" && typeof targetVal === "string") {
        return !fieldVal.includes(targetVal);
      }
      if (Array.isArray(fieldVal)) {
        return !fieldVal.includes(targetVal);
      }
      return true;

    case "in":
      if (Array.isArray(targetVal)) {
        return targetVal.includes(fieldVal);
      }
      return false;

    case "notIn":
      if (Array.isArray(targetVal)) {
        return !targetVal.includes(fieldVal);
      }
      return true;

    case "greaterThan":
      if (typeof fieldVal === "number" && typeof targetVal === "number") {
        return fieldVal > targetVal;
      }
      return false;

    case "greaterThanOrEqual":
      if (typeof fieldVal === "number" && typeof targetVal === "number") {
        return fieldVal >= targetVal;
      }
      return false;

    case "lessThan":
      if (typeof fieldVal === "number" && typeof targetVal === "number") {
        return fieldVal < targetVal;
      }
      return false;

    case "lessThanOrEqual":
      if (typeof fieldVal === "number" && typeof targetVal === "number") {
        return fieldVal <= targetVal;
      }
      return false;

    default:
      return false;
  }
}

/**
 * Checks if a condition is a FieldCondition.
 */
export function isFieldCondition(
  condition: DependencyPredicate
): condition is FieldCondition {
  return "field" in condition && "operator" in condition;
}

/**
 * Recursively evaluates an atomic or complex predicate against a values dictionary.
 */
export function evaluateCondition(
  condition: DependencyPredicate | undefined,
  values: Record<string, unknown>
): boolean {
  if (!condition) {
    return true;
  }

  // Atomic condition
  if (isFieldCondition(condition)) {
    const fieldVal = values[condition.field];
    return evaluateOperator(condition.operator, fieldVal, condition.value);
  }

  const complex = condition as ComplexCondition;

  // Logical AND
  if (complex.and && Array.isArray(complex.and)) {
    if (complex.and.length === 0) return true;
    return complex.and.every((c) => evaluateCondition(c, values));
  }

  // Logical OR
  if (complex.or && Array.isArray(complex.or)) {
    if (complex.or.length === 0) return true;
    return complex.or.some((c) => evaluateCondition(c, values));
  }

  return true;
}

/**
 * Extracts all source field names that a condition observes.
 */
export function extractConditionFields(
  condition: DependencyPredicate | undefined
): string[] {
  if (!condition) return [];

  if (isFieldCondition(condition)) {
    return [condition.field];
  }

  const fields: string[] = [];
  const complex = condition as ComplexCondition;

  if (complex.and) {
    complex.and.forEach((c) => fields.push(...extractConditionFields(c)));
  }

  if (complex.or) {
    complex.or.forEach((c) => fields.push(...extractConditionFields(c)));
  }

  return Array.from(new Set(fields));
}