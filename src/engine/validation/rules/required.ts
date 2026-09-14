import type {
  ValidationRuleDefinition,
} from "../types/validation.types";

function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) {
    return true;
  }

  if (typeof value === "string") {
    return value.trim().length === 0;
  }

  if (Array.isArray(value)) {
    return value.length === 0;
  }

  return false;
}

export const requiredRule: ValidationRuleDefinition = {
  type: "required",

  label: "Required",

  description: "Requires a value to be provided.",

  requiresValue: false,

  valueTypes: [
    "string",
    "number",
    "boolean",
    "array",
    "object",
    "file",
  ],

  configuration: {
    type: "boolean",
    label: "Required",
    description: "Whether the field must have a value.",
  },

  validate: (context, rule) => {
    if (!isEmpty(context.value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "required",
      message: rule.message ?? "This field is required.",
      field: context.field,
      path: context.path,
    };
  },
};