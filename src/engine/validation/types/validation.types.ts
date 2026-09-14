export type ValidationRuleType =
  | "required"
  | "minLength"
  | "maxLength"
  | "min"
  | "max"
  | "pattern"
  | "email"
  | "contains"
  | "notContains"
  | "startsWith"
  | "endsWith"
  | "alpha"
  | "numeric"
  | "alphaNumeric"
  | "trimmed"
  | "length"
  | "integer"
  | "decimal"
  | "positive"
  | "negative"
  | "multipleOf"
  | "between"
  | "equals"
  | "notEquals";

export type ValidationMode =
  | "firstError"
  | "allErrors";

export interface ValidationRule {
  type: ValidationRuleType;
  value?: unknown;
  message?: string;
  enabled?: boolean;
}

export interface ValidationContext {
  value: unknown;
  values?: Record<string, unknown>;
  field?: string;
  path?: string;
}

export interface ValidationError {
  rule: ValidationRuleType;
  code: string;
  message: string;
  field?: string;
  path?: string;
  metadata?: Record<string, unknown>;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

export interface ValidationSchemaResult {
  valid: boolean;
  fields: Record<string, ValidationResult>;
  errors: ValidationError[];
}

/**
 * Validation configuration for a single field.
 */
export interface ValidationFieldConfig {
  rules: ValidationRule[];

  /**
   * Validation execution mode for this field.
   */
  mode?: ValidationMode;

  /**
   * Allows validation for this field to be disabled
   * without removing its rules from the schema.
   */
  enabled?: boolean;
}

/**
 * Declarative validation schema.
 *
 * The schema contains validation configuration only.
 * It does not contain executable functions or React-specific values.
 */
export interface ValidationSchema {
  fields: Record<string, ValidationFieldConfig>;

  /**
   * Default validation mode used when a field does not
   * explicitly define its own mode.
   */
  mode?: ValidationMode;
}

export type ValidationConfigurationType =
  | "text"
  | "number"
  | "boolean"
  | "select";

export interface ValidationRuleConfiguration {
  type: ValidationConfigurationType;
  label: string;
  description?: string;
  placeholder?: string;
}

export interface ValidationRuleDefinition {
  type: ValidationRuleType;

  /**
   * Human-readable label used by consumers such as Form Builder.
   */
  label: string;

  /**
   * Optional description of what the rule does.
   */
  description?: string;

  /**
   * Whether the rule requires configuration.
   */
  requiresValue?: boolean;

  /**
   * Data types supported by the rule.
   */
  valueTypes?: ValidationValueType[];

  /**
   * Configuration metadata used by consumers such as Form Builder.
   */
  configuration?: ValidationRuleConfiguration;


  /**
   * Executes the rule.
   *
   * Returning null means the value is valid.
   * Returning a ValidationError means the value is invalid.
   */
  validate: (
    context: ValidationContext,
    rule: ValidationRule
  ) => ValidationError | null;
}

export type ValidationValueType =
  | "string"
  | "number"
  | "boolean"
  | "array"
  | "object"
  | "date"
  | "file"
  | "unknown";