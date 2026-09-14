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

export const minLengthRule: ValidationRuleDefinition = {
  type: "minLength",
  label: "Minimum Length",
  description:
    "Requires a string to have at least the specified length.",
  requiresValue: true,
  valueTypes: ["string"],
  configuration: {
    type: "number",
    label: "Minimum Length",
    description: "Minimum number of characters.",
    placeholder: "Enter minimum length",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (typeof context.value !== "string") {
      return null;
    }

    const minLength = Number(rule.value);

    if (!Number.isFinite(minLength)) {
      return null;
    }

    if (context.value.length >= minLength) {
      return null;
    }

    return {
      rule: rule.type,
      code: "minLength",
      message:
        rule.message ??
        `Value must contain at least ${minLength} characters.`,
      field: context.field,
      path: context.path,
      metadata: {
        minLength,
        actualLength: context.value.length,
      },
    };
  },
};

export const maxLengthRule: ValidationRuleDefinition = {
  type: "maxLength",
  label: "Maximum Length",
  description:
    "Requires a string to have no more than the specified length.",
  requiresValue: true,
  valueTypes: ["string"],
  configuration: {
    type: "number",
    label: "Maximum Length",
    description: "Maximum number of characters.",
    placeholder: "Enter maximum length",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (typeof context.value !== "string") {
      return null;
    }

    const maxLength = Number(rule.value);

    if (!Number.isFinite(maxLength)) {
      return null;
    }

    if (context.value.length <= maxLength) {
      return null;
    }

    return {
      rule: rule.type,
      code: "maxLength",
      message:
        rule.message ??
        `Value must contain no more than ${maxLength} characters.`,
      field: context.field,
      path: context.path,
      metadata: {
        maxLength,
        actualLength: context.value.length,
      },
    };
  },
};

export const patternRule: ValidationRuleDefinition = {
  type: "pattern",
  label: "Pattern",
  description:
    "Requires a string to match a regular expression.",
  requiresValue: true,
  valueTypes: ["string"],
  configuration: {
    type: "text",
    label: "Pattern",
    description:
      "Regular expression used to validate the value.",
    placeholder: "Enter regular expression",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (typeof context.value !== "string") {
      return null;
    }

    if (typeof rule.value !== "string") {
      return null;
    }

    let regex: RegExp;

    try {
      regex = new RegExp(rule.value);
    } catch {
      return {
        rule: rule.type,
        code: "invalidPattern",
        message: "The validation pattern is invalid.",
        field: context.field,
        path: context.path,
      };
    }

    if (regex.test(context.value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "pattern",
      message:
        rule.message ?? "Value has an invalid format.",
      field: context.field,
      path: context.path,
      metadata: {
        pattern: rule.value,
      },
    };
  },
};

export const containsRule: ValidationRuleDefinition = {
  type: "contains",
  label: "Contains",
  description:
    "Requires a string to contain the specified text.",
  requiresValue: true,
  valueTypes: ["string"],
  configuration: {
    type: "text",
    label: "Contains",
    description: "Text that must be present.",
    placeholder: "Enter text",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (
      typeof context.value !== "string" ||
      typeof rule.value !== "string"
    ) {
      return null;
    }

    if (context.value.includes(rule.value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "contains",
      message:
        rule.message ??
        `Value must contain "${rule.value}".`,
      field: context.field,
      path: context.path,
      metadata: {
        expected: rule.value,
      },
    };
  },
};

export const notContainsRule: ValidationRuleDefinition = {
  type: "notContains",
  label: "Does Not Contain",
  description:
    "Requires a string not to contain the specified text.",
  requiresValue: true,
  valueTypes: ["string"],
  configuration: {
    type: "text",
    label: "Does Not Contain",
    description: "Text that must not be present.",
    placeholder: "Enter text",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (
      typeof context.value !== "string" ||
      typeof rule.value !== "string"
    ) {
      return null;
    }

    if (!context.value.includes(rule.value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "notContains",
      message:
        rule.message ??
        `Value must not contain "${rule.value}".`,
      field: context.field,
      path: context.path,
      metadata: {
        forbidden: rule.value,
      },
    };
  },
};

export const startsWithRule: ValidationRuleDefinition = {
  type: "startsWith",
  label: "Starts With",
  description:
    "Requires a string to start with the specified text.",
  requiresValue: true,
  valueTypes: ["string"],
  configuration: {
    type: "text",
    label: "Starts With",
    description: "Text the value must start with.",
    placeholder: "Enter prefix",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (
      typeof context.value !== "string" ||
      typeof rule.value !== "string"
    ) {
      return null;
    }

    if (context.value.startsWith(rule.value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "startsWith",
      message:
        rule.message ??
        `Value must start with "${rule.value}".`,
      field: context.field,
      path: context.path,
      metadata: {
        expected: rule.value,
      },
    };
  },
};

export const endsWithRule: ValidationRuleDefinition = {
  type: "endsWith",
  label: "Ends With",
  description:
    "Requires a string to end with the specified text.",
  requiresValue: true,
  valueTypes: ["string"],
  configuration: {
    type: "text",
    label: "Ends With",
    description: "Text the value must end with.",
    placeholder: "Enter suffix",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (
      typeof context.value !== "string" ||
      typeof rule.value !== "string"
    ) {
      return null;
    }

    if (context.value.endsWith(rule.value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "endsWith",
      message:
        rule.message ??
        `Value must end with "${rule.value}".`,
      field: context.field,
      path: context.path,
      metadata: {
        expected: rule.value,
      },
    };
  },
};

export const alphaRule: ValidationRuleDefinition = {
  type: "alpha",
  label: "Alphabetic",
  description:
    "Requires a string to contain alphabetic characters only.",
  requiresValue: false,
  valueTypes: ["string"],
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (typeof context.value !== "string") {
      return null;
    }

    if (/^[A-Za-z]+$/.test(context.value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "alpha",
      message:
        rule.message ??
        "Value must contain alphabetic characters only.",
      field: context.field,
      path: context.path,
    };
  },
};

export const numericRule: ValidationRuleDefinition = {
  type: "numeric",
  label: "Numeric",
  description:
    "Requires a string to contain numeric characters only.",
  requiresValue: false,
  valueTypes: ["string"],
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (typeof context.value !== "string") {
      return null;
    }

    if (/^\d+$/.test(context.value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "numeric",
      message:
        rule.message ??
        "Value must contain numeric characters only.",
      field: context.field,
      path: context.path,
    };
  },
};

export const alphaNumericRule: ValidationRuleDefinition = {
  type: "alphaNumeric",
  label: "Alphanumeric",
  description:
    "Requires a string to contain letters and numbers only.",
  requiresValue: false,
  valueTypes: ["string"],
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (typeof context.value !== "string") {
      return null;
    }

    if (/^[A-Za-z0-9]+$/.test(context.value)) {
      return null;
    }

    return {
      rule: rule.type,
      code: "alphaNumeric",
      message:
        rule.message ??
        "Value must contain letters and numbers only.",
      field: context.field,
      path: context.path,
    };
  },
};

export const trimmedRule: ValidationRuleDefinition = {
  type: "trimmed",
  label: "Trimmed",
  description:
    "Requires a string not to contain leading or trailing whitespace.",
  requiresValue: false,
  valueTypes: ["string"],
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (typeof context.value !== "string") {
      return null;
    }

    if (context.value === context.value.trim()) {
      return null;
    }

    return {
      rule: rule.type,
      code: "trimmed",
      message:
        rule.message ??
        "Value must not contain leading or trailing whitespace.",
      field: context.field,
      path: context.path,
    };
  },
};

export const lengthRule: ValidationRuleDefinition = {
  type: "length",
  label: "Exact Length",
  description:
    "Requires a string to have exactly the specified length.",
  requiresValue: true,
  valueTypes: ["string"],
  configuration: {
    type: "number",
    label: "Length",
    description: "Exact number of characters.",
    placeholder: "Enter length",
  },
  validate: (context, rule) => {
    if (isEmpty(context.value)) {
      return null;
    }

    if (typeof context.value !== "string") {
      return null;
    }

    const length = Number(rule.value);

    if (!Number.isFinite(length)) {
      return null;
    }

    if (context.value.length === length) {
      return null;
    }

    return {
      rule: rule.type,
      code: "length",
      message:
        rule.message ??
        `Value must contain exactly ${length} characters.`,
      field: context.field,
      path: context.path,
      metadata: {
        expectedLength: length,
        actualLength: context.value.length,
      },
    };
  },
};