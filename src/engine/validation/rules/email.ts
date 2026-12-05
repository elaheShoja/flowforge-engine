import type {
  ValidationRuleDefinition,
} from "../types/validation.types";

const emailPattern =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/;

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

    const trimmed = context.value.trim();

    if (trimmed === "") {
      return null;
    }

    // Reject consecutive dots or leading/trailing dots in local-part
    const [localPart] = trimmed.split("@");
    if (
      !localPart ||
      localPart.startsWith(".") ||
      localPart.endsWith(".") ||
      localPart.includes("..")
    ) {
      return {
        rule: rule.type,
        code: "email",
        message: rule.message ?? "Please enter a valid email address.",
        field: context.field,
        path: context.path,
      };
    }

    if (emailPattern.test(trimmed)) {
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