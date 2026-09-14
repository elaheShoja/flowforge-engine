import type {
  ValidationRuleDefinition,
} from "../types/validation.types";

function isEmpty(value: unknown): boolean {
  return (
    value === null ||
    value === undefined ||
    value === ""
  );
}

function getNumber(value: unknown): number | null {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : null;
}

export const minRule: ValidationRuleDefinition = {
  type: "min",
  label: "Minimum",
  description:
    "Requires a numeric value to be greater than or equal to the minimum.",
  requiresValue: true,
  valueTypes: ["number"],
  configuration: {
    type: "number",
    label: "Minimum",
    description: "Minimum allowed numeric value.",
    placeholder: "Enter minimum value",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    const value = getNumber(context.value);
    const min = getNumber(rule.value);

    if (value === null || min === null) {
      return null;
    }

    if (value >= min) {
      return null;
    }

    return {
      rule: rule.type,
      code: "min",
      message:
        rule.message ??
        `Value must be greater than or equal to ${min}.`,
      field: context.field,
      path: context.path,
      metadata: {
        min,
        actualValue: value,
      },
    };
  },
};

export const maxRule: ValidationRuleDefinition = {
  type: "max",
  label: "Maximum",
  description:
    "Requires a numeric value to be less than or equal to the maximum.",
  requiresValue: true,
  valueTypes: ["number"],
  configuration: {
    type: "number",
    label: "Maximum",
    description: "Maximum allowed numeric value.",
    placeholder: "Enter maximum value",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    const value = getNumber(context.value);
    const max = getNumber(rule.value);

    if (value === null || max === null) {
      return null;
    }

    if (value <= max) {
      return null;
    }

    return {
      rule: rule.type,
      code: "max",
      message:
        rule.message ??
        `Value must be less than or equal to ${max}.`,
      field: context.field,
      path: context.path,
      metadata: {
        max,
        actualValue: value,
      },
    };
  },
};

export const integerRule: ValidationRuleDefinition = {
  type: "integer",
  label: "Integer",
  description: "Requires a numeric value to be an integer.",
  requiresValue: false,
  valueTypes: ["number"],
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    const value = getNumber(context.value);

    if (value === null) {
      return null;
    }

    if (Number.isInteger(value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "integer",
      message:
        rule.message ?? "Value must be an integer.",
      field: context.field,
      path: context.path,
      metadata: {
        actualValue: value,
      },
    };
  },
};

export const decimalRule: ValidationRuleDefinition = {
  type: "decimal",
  label: "Decimal",
  description: "Requires a numeric value to contain a decimal part.",
  requiresValue: false,
  valueTypes: ["number"],
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    const value = getNumber(context.value);

    if (value === null) {
      return null;
    }

    if (!Number.isInteger(value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "decimal",
      message:
        rule.message ?? "Value must be a decimal.",
      field: context.field,
      path: context.path,
      metadata: {
        actualValue: value,
      },
    };
  },
};

export const positiveRule: ValidationRuleDefinition = {
  type: "positive",
  label: "Positive",
  description:
    "Requires a numeric value to be greater than zero.",
  requiresValue: false,
  valueTypes: ["number"],
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    const value = getNumber(context.value);

    if (value === null) {
      return null;
    }

    if (value > 0) {
      return null;
    }

    return {
      rule: rule.type,
      code: "positive",
      message:
        rule.message ?? "Value must be greater than zero.",
      field: context.field,
      path: context.path,
      metadata: {
        actualValue: value,
      },
    };
  },
};

export const negativeRule: ValidationRuleDefinition = {
  type: "negative",
  label: "Negative",
  description:
    "Requires a numeric value to be less than zero.",
  requiresValue: false,
  valueTypes: ["number"],
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    const value = getNumber(context.value);

    if (value === null) {
      return null;
    }

    if (value < 0) {
      return null;
    }

    return {
      rule: rule.type,
      code: "negative",
      message:
        rule.message ?? "Value must be less than zero.",
      field: context.field,
      path: context.path,
      metadata: {
        actualValue: value,
      },
    };
  },
};

export const multipleOfRule: ValidationRuleDefinition = {
  type: "multipleOf",
  label: "Multiple Of",
  description:
    "Requires a numeric value to be a multiple of the specified number.",
  requiresValue: true,
  valueTypes: ["number"],
  configuration: {
    type: "number",
    label: "Multiple Of",
    description: "The value must be divisible by this number.",
    placeholder: "Enter divisor",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    const value = getNumber(context.value);
    const multiple = getNumber(rule.value);

    if (
      value === null ||
      multiple === null ||
      multiple === 0
    ) {
      return null;
    }

    if (value % multiple === 0) {
      return null;
    }

    return {
      rule: rule.type,
      code: "multipleOf",
      message:
        rule.message ??
        `Value must be a multiple of ${multiple}.`,
      field: context.field,
      path: context.path,
      metadata: {
        multiple,
        actualValue: value,
      },
    };
  },
};

export const betweenRule: ValidationRuleDefinition = {
  type: "between",
  label: "Between",
  description:
    "Requires a numeric value to be within the specified range.",
  requiresValue: true,
  valueTypes: ["number"],
  configuration: {
    type: "text",
    label: "Range",
    description:
      "Specify the minimum and maximum allowed values.",
    placeholder: "Enter range",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    const value = getNumber(context.value);

    if (value === null || !Array.isArray(rule.value)) {
      return null;
    }

    if (rule.value.length !== 2) {
      return null;
    }

    const min = getNumber(rule.value[0]);
    const max = getNumber(rule.value[1]);

    if (min === null || max === null) {
      return null;
    }

    if (value >= min && value <= max) {
      return null;
    }

    return {
      rule: rule.type,
      code: "between",
      message:
        rule.message ??
        `Value must be between ${min} and ${max}.`,
      field: context.field,
      path: context.path,
      metadata: {
        min,
        max,
        actualValue: value,
      },
    };
  },
};