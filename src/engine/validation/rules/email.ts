import type {
  ValidationRuleDefinition,
} from "../types/validation.types";

const emailPattern =
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailRule: ValidationRuleDefinition = {
  type: "email",

  label: "Email",

  description: "Requires a valid email address.",

  requiresValue: false,

  valueTypes: ["string"],

  validate: (context, rule) => {
    if (context.value === null || context.value === undefined) {
      return null;
    }

    if (typeof context.value !== "string") {
      return null;
    }

    if (context.value.trim() === "") {
      return null;
    }

    if (emailPattern.test(context.value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "email",
      message: rule.message ?? "Please enter a valid email address.",
      field: context.field,
      path: context.path,
    };
  },
};