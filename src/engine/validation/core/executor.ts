import type {
  ValidationContext,
  ValidationFieldConfig,
  ValidationMode,
  ValidationResult,
  ValidationRule,
  ValidationRuleDefinition,
  ValidationError,
  ValidationSchema,
  ValidationSchemaResult,
} from "../types/validation.types";

import { ValidationRuleRegistry } from "./registry";

function getConfigurationError(
  context: ValidationContext,
  rule: ValidationRule,
  definition: ValidationRuleDefinition
): ValidationError | null {
  if (!definition.requiresValue) {
    return null;
  }

  if (rule.value === undefined) {
    return {
      rule: rule.type,
      code: "invalidConfiguration",
      message: `Validation rule "${String(rule.type)}" requires a configuration value.`,
      field: context.field,
      path: context.path,
      metadata: {
        property: "value",
        reason: "missing",
      },
    };
  }

  let valid = true;
  let expectedType: string | undefined;
  let reason = "invalidType";
  let rangeMetadata: Record<string, unknown> = {};

  if (rule.type === "between") {
    expectedType = "array of two numbers";
    valid =
      Array.isArray(rule.value) &&
      rule.value.length === 2 &&
      rule.value.every(
        (value) =>
          typeof value === "number" && Number.isFinite(value)
      );

    if (
      valid &&
      Array.isArray(rule.value) &&
      rule.value[0] > rule.value[1]
    ) {
      valid = false;
      reason = "invalidRange";
      rangeMetadata = {
        lowerBound: rule.value[0],
        upperBound: rule.value[1],
      };
    }
  } else if (rule.type === "equals" || rule.type === "notEquals") {
    expectedType = "string, number, or boolean";
    valid =
      rule.value !== null &&
      ["string", "number", "boolean"].includes(
        typeof rule.value
      );
  } else if (definition.configuration?.type === "number") {
    expectedType = "number";
    valid =
      typeof rule.value === "number" &&
      Number.isFinite(rule.value);

    if (valid && rule.type === "multipleOf" && rule.value === 0) {
      valid = false;
      reason = "invalidValue";
    }
  } else if (definition.configuration?.type === "text") {
    expectedType = "string";
    valid = typeof rule.value === "string";
  }

  if (valid) {
    return null;
  }

  return {
    rule: rule.type,
    code: "invalidConfiguration",
    message: `Validation rule "${String(rule.type)}" has an invalid configuration value.`,
    field: context.field,
    path: context.path,
    metadata: {
      property: "value",
      reason,
      expectedType,
      actualType: Array.isArray(rule.value)
        ? "array"
        : typeof rule.value,
      ...rangeMetadata,
    },
  };
}

function getMinMaxConfigurationError(
  context: ValidationContext,
  rules: ValidationRule[]
): ValidationError | null {
  const minRules = rules.filter(
    (rule) =>
      rule.enabled !== false &&
      rule.type === "min" &&
      typeof rule.value === "number" &&
      Number.isFinite(rule.value)
  );
  const maxRules = rules.filter(
    (rule) =>
      rule.enabled !== false &&
      rule.type === "max" &&
      typeof rule.value === "number" &&
      Number.isFinite(rule.value)
  );

  const min = minRules[0]?.value;
  const max = maxRules[0]?.value;

  if (
    minRules.length !== 1 ||
    maxRules.length !== 1 ||
    typeof min !== "number" ||
    typeof max !== "number" ||
    !Number.isFinite(min) ||
    !Number.isFinite(max) ||
    min <= max
  ) {
    return null;
  }

  return {
    rule: "min",
    code: "invalidConfiguration",
    message: "Minimum and maximum validation rules are contradictory.",
    field: context.field,
    path: context.path,
    metadata: {
      property: "value",
      reason: "invalidRange",
      lowerBound: min,
      upperBound: max,
    },
  };
}

export function validate(
  context: ValidationContext,
  rules: ValidationRule[],
  registry: ValidationRuleRegistry,
  mode: ValidationMode = "allErrors"
): ValidationResult {
  const errors = [];
  let minMaxConfigurationReported = false;

  for (const rule of rules) {
    if (rule.enabled === false) {
      continue;
    }

    if (
      !minMaxConfigurationReported &&
      (rule.type === "min" || rule.type === "max")
    ) {
      const minMaxConfigurationError = getMinMaxConfigurationError(
        context,
        rules
      );

      if (minMaxConfigurationError) {
        errors.push(minMaxConfigurationError);
        minMaxConfigurationReported = true;

        if (mode === "firstError") {
          break;
        }
      }
    }

    const definition = registry.get(rule.type);

    if (!definition) {
      errors.push({
        rule: rule.type,
        code: "unknownRule",
        message: `Unknown validation rule: ${String(rule.type)}.`,
        field: context.field,
        path: context.path,
        metadata: {
          ruleType: rule.type,
        },
      });

      if (mode === "firstError") {
        break;
      }

      continue;
    }

    const configurationError = getConfigurationError(
      context,
      rule,
      definition
    );

    if (configurationError) {
      errors.push(configurationError);

      if (mode === "firstError") {
        break;
      }

      continue;
    }

    const error = definition.validate(context, rule);

    if (!error) {
      continue;
    }

    errors.push(error);

    if (mode === "firstError") {
      break;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateField(
  field: string,
  value: unknown,
  config: ValidationFieldConfig,
  registry: ValidationRuleRegistry,
  values?: Record<string, unknown>
): ValidationResult {
  if (config.enabled === false) {
    return {
      valid: true,
      errors: [],
    };
  }

  const context: ValidationContext = {
    value,
    values,
    field,
    path: field,
  };

  return validate(
    context,
    config.rules,
    registry,
    config.mode ?? "allErrors"
  );
}

export function validateSchema(
  schema: ValidationSchema,
  values: Record<string, unknown>,
  registry: ValidationRuleRegistry
): ValidationSchemaResult {
  const fields: Record<string, ValidationResult> = {};
  const errors = [];

  for (const [field, config] of Object.entries(schema.fields)) {
    const result = validateField(
      field,
      values[field],
      {
        ...config,
        mode: config.mode ?? schema.mode,
      },
      registry,
      values
    );

    fields[field] = result;

    if (result.errors.length > 0) {
      errors.push(...result.errors);
    }
  }

  return {
    valid: errors.length === 0,
    fields,
    errors,
  };
}