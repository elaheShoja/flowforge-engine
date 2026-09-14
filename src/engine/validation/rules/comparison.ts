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

export const equalsRule: ValidationRuleDefinition = {
  type: "equals",
  label: "Equals",
  description:
    "Requires the value to equal the specified value.",
  requiresValue: true,
  valueTypes: ["string", "number", "boolean"],
  configuration: {
    type: "text",
    label: "Equals",
    description: "Value that must match exactly.",
    placeholder: "Enter value",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (context.value === rule.value) {
      return null;
    }

    return {
      rule: rule.type,
      code: "equals",
      message:
        rule.message ??
        "Value must equal the specified value.",
      field: context.field,
      path: context.path,
      metadata: {
        expected: rule.value,
        actualValue: context.value,
      },
    };
  },
};

export const notEqualsRule: ValidationRuleDefinition = {
  type: "notEquals",
  label: "Does Not Equal",
  description:
    "Requires the value not to equal the specified value.",
  requiresValue: true,
  valueTypes: ["string", "number", "boolean"],
  configuration: {
    type: "text",
    label: "Does Not Equal",
    description: "Value that must not match.",
    placeholder: "Enter value",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (context.value !== rule.value) {
      return null;
    }

    return {
      rule: rule.type,
      code: "notEquals",
      message:
        rule.message ??
        "Value must not equal the specified value.",
      field: context.field,
      path: context.path,
      metadata: {
        forbidden: rule.value,
        actualValue: context.value,
      },
    };
  },
};