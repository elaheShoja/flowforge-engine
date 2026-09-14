# Validation

## 1. Overview

FlowForge Validation evaluates field values against declarative validation rules. A Validation Schema describes fields, their rules, and optional execution modes. The engine executes those rules and returns a Validation Result containing either no errors or ordered Validation Errors.

Validation configuration is separate from the value being validated. Invalid rule configuration is reported as a Configuration Error rather than an ordinary value failure.

---

## 2. Core Concepts

### 2.1 Validation Schema

A Validation Schema contains field configurations and an optional default execution mode. It contains configuration only; it does not contain executable functions or React-specific values.

### 2.2 Validation Rules

A Validation Rule identifies a registered rule by its `type`. A rule may also provide a configuration `value`, a custom `message`, and an `enabled` flag.

### 2.3 Rule Configuration

Rules that require a configuration value validate that configuration before checking the field value. A rule with `enabled: false` is skipped.

### 2.4 Validation Result

The engine returns `{ valid, errors }` for a field or direct validation call. Schema validation additionally returns per-field results in `fields` and a flattened schema-level `errors` array.

---

## 3. Validation Schema

```ts
interface ValidationSchema {
  fields: Record<string, ValidationFieldConfig>;
  mode?: ValidationMode;
}

interface ValidationFieldConfig {
  rules: ValidationRule[];
  mode?: ValidationMode;
  enabled?: boolean;
}

type ValidationMode = "firstError" | "allErrors";
```

`fields` and each field's `rules` are required. Field `mode` and `enabled` are optional. Schema `mode` is the default for fields without their own mode. If no mode is provided, validation uses `"allErrors"`.

```ts
const schema: ValidationSchema = {
  fields: {
    username: {
      rules: [
        { type: "required" },
        { type: "minLength", value: 3 },
      ],
    },
  },
};
```

---

## 4. Execution

### 4.1 Execution Flow

`validateSchema` processes `schema.fields` in object-entry order. Each field receives `values[field]`, the complete `values` object, the field name, and a path equal to the field name. Field results are stored in `fields`; their errors are appended to the schema-level `errors` array in field order.

For a field, `enabled: false` returns a valid result immediately. Otherwise active rules execute in declaration order. Disabled rules are skipped. The executor checks contradictory `min`/`max` configuration, resolves the rule from the registry, validates rule configuration, and then validates the field value.

### 4.2 Execution Modes

The default mode is `"allErrors"`.

#### `allErrors`

`allErrors` continues after errors and preserves emitted errors in rule order. Configuration errors, unknown-rule errors, and ordinary value errors are included when execution continues.

#### `firstError`

`firstError` stops after the first emitted error. The first error may be a configuration error, unknown-rule error, contradictory `min`/`max` error, or ordinary validation error.

Field `mode` overrides schema `mode`. Without either, the field uses `"allErrors"`.

### 4.3 Rule Ordering

Rule declaration order affects `firstError` and the order of errors returned by `allErrors`:

```ts
rules: [
  { type: "minLength", value: 5 },
  { type: "maxLength", value: 2 },
]
```

For a value that fails both rules, `allErrors` returns `minLength` then `maxLength`; `firstError` returns only `minLength`. Disabled rules do not participate.

---

## 5. Validation Rules

The registry contains 24 rules.

### 5.1 Required

`required`

### 5.2 String Rules

`minLength`, `maxLength`, `pattern`, `contains`, `notContains`, `startsWith`, `endsWith`, `alpha`, `numeric`, `alphaNumeric`, `trimmed`, and `length`.

### 5.3 Number Rules

`min`, `max`, `integer`, `decimal`, `positive`, `negative`, `multipleOf`, and `between`.

### 5.4 Comparison Rules

`equals` and `notEquals`.

### 5.5 Email

`email`.

Rule definitions also expose labels, descriptions, `requiresValue`, `valueTypes`, optional configuration metadata, and a validation function. `valueTypes` is descriptive metadata; the executor does not use it to reject incompatible field values.

---

## 6. Rule Reference

Each rule below uses the same reference fields: purpose, configuration, accepted value type, behavior, failure condition, empty value behavior, error, and example.

### Rule: `required`

- **Purpose:** Require a non-empty value.
- **Configuration:** None.
- **Accepted Value Type:** Metadata lists `string`, `number`, `boolean`, `array`, `object`, and `file`.
- **Behavior:** Accepts normal strings, `false`, `0`, non-empty arrays, and other non-empty values.
- **Failure Condition:** `null`, `undefined`, `""`, whitespace-only strings, or empty arrays.
- **Empty Value Behavior:** These values fail.
- **Error:** Code `required`; default `This field is required.`
- **Example:** `{ type: "required" }`

### Rule: `minLength`

- **Purpose:** Require a string to have at least a configured length.
- **Configuration:** Required finite number in `value`.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Uses JavaScript string `.length`; equality passes.
- **Failure Condition:** Length is less than `value`.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `minLength`; default `Value must contain at least N characters.`; metadata `minLength`, `actualLength`.
- **Example:** `{ type: "minLength", value: 3 }`

### Rule: `maxLength`

- **Purpose:** Require a string to have no more than a configured length.
- **Configuration:** Required finite number in `value`.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Uses JavaScript string `.length`; equality passes.
- **Failure Condition:** Length is greater than `value`.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `maxLength`; default `Value must contain no more than N characters.`; metadata `maxLength`, `actualLength`.
- **Example:** `{ type: "maxLength", value: 100 }`

### Rule: `pattern`

- **Purpose:** Require a string to match a regular expression.
- **Configuration:** Required string in `value`.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Constructs `new RegExp(rule.value)` and tests the field string.
- **Failure Condition:** The expression does not match.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `pattern`; malformed expressions return `invalidPattern` with `The validation pattern is invalid.`
- **Example:** `{ type: "pattern", value: "^[A-Z]+[0-9]+$" }`

### Rule: `contains`

- **Purpose:** Require a string to contain configured text.
- **Configuration:** Required string in `value`.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Uses case-sensitive `includes`.
- **Failure Condition:** Configured text is absent.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `contains`; default `Value must contain "X".`; metadata `expected`.
- **Example:** `{ type: "contains", value: "FlowForge" }`

### Rule: `notContains`

- **Purpose:** Require a string not to contain configured text.
- **Configuration:** Required string in `value`.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Uses case-sensitive `includes`.
- **Failure Condition:** Configured text is present.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `notContains`; default `Value must not contain "X".`; metadata `forbidden`.
- **Example:** `{ type: "notContains", value: "blocked" }`

### Rule: `startsWith`

- **Purpose:** Require a string to start with configured text.
- **Configuration:** Required string in `value`.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Uses case-sensitive `startsWith`.
- **Failure Condition:** Configured prefix does not match the start.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `startsWith`; default `Value must start with "X".`; metadata `expected`.
- **Example:** `{ type: "startsWith", value: "FF-" }`

### Rule: `endsWith`

- **Purpose:** Require a string to end with configured text.
- **Configuration:** Required string in `value`.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Uses case-sensitive `endsWith`.
- **Failure Condition:** Configured suffix does not match the end.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `endsWith`; default `Value must end with "X".`; metadata `expected`.
- **Example:** `{ type: "endsWith", value: "@example.com" }`

### Rule: `alpha`

- **Purpose:** Allow ASCII alphabetic characters only.
- **Configuration:** None.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Tests `/^[A-Za-z]+$/`.
- **Failure Condition:** Any non-ASCII letter, digit, whitespace, or symbol.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `alpha`; default `Value must contain alphabetic characters only.`
- **Example:** `{ type: "alpha" }`

### Rule: `numeric`

- **Purpose:** Allow ASCII digits only in a string.
- **Configuration:** None.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Tests `/^\d+$/`; signs, decimals, spaces, and empty strings do not match.
- **Failure Condition:** A non-empty string contains anything other than digits.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `numeric`; default `Value must contain numeric characters only.`
- **Example:** `{ type: "numeric" }`

### Rule: `alphaNumeric`

- **Purpose:** Allow ASCII letters and digits only.
- **Configuration:** None.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Tests `/^[A-Za-z0-9]+$/`.
- **Failure Condition:** Whitespace, punctuation, symbols, or non-ASCII letters.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `alphaNumeric`; default `Value must contain letters and numbers only.`
- **Example:** `{ type: "alphaNumeric" }`

### Rule: `trimmed`

- **Purpose:** Require no leading or trailing whitespace.
- **Configuration:** None.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Compares the value with `value.trim()`.
- **Failure Condition:** Leading or trailing whitespace is present.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped; whitespace-only strings fail.
- **Error:** Code `trimmed`; default `Value must not contain leading or trailing whitespace.`
- **Example:** `{ type: "trimmed" }`

### Rule: `length`

- **Purpose:** Require an exact string length.
- **Configuration:** Required finite number in `value`.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Uses JavaScript string `.length` and exact equality.
- **Failure Condition:** Length differs from `value`.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `length`; default `Value must contain exactly N characters.`; metadata `expectedLength`, `actualLength`.
- **Example:** `{ type: "length", value: 6 }`

### Rule: `min`

- **Purpose:** Require a numeric value greater than or equal to a minimum.
- **Configuration:** Required finite number in `value`.
- **Accepted Value Type:** `number` metadata; field values use `Number(...)`.
- **Behavior:** Numeric strings can be evaluated; equality passes.
- **Failure Condition:** Converted value is below the minimum.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `min`; default `Value must be greater than or equal to N.`; metadata `min`, `actualValue`.
- **Example:** `{ type: "min", value: 18 }`

### Rule: `max`

- **Purpose:** Require a numeric value less than or equal to a maximum.
- **Configuration:** Required finite number in `value`.
- **Accepted Value Type:** `number` metadata; field values use `Number(...)`.
- **Behavior:** Numeric strings can be evaluated; equality passes.
- **Failure Condition:** Converted value is above the maximum.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `max`; default `Value must be less than or equal to N.`; metadata `max`, `actualValue`.
- **Example:** `{ type: "max", value: 65 }`

### Rule: `integer`

- **Purpose:** Require a numeric integer.
- **Configuration:** None.
- **Accepted Value Type:** `number` metadata; field values use `Number(...)`.
- **Behavior:** Uses `Number.isInteger` after finite conversion.
- **Failure Condition:** Converted value is finite but not an integer.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `integer`; default `Value must be an integer.`; metadata `actualValue`.
- **Example:** `{ type: "integer" }`

### Rule: `decimal`

- **Purpose:** Require a finite non-integer number.
- **Configuration:** None.
- **Accepted Value Type:** `number` metadata; field values use `Number(...)`.
- **Behavior:** Negative decimals also pass.
- **Failure Condition:** Converted value is an integer.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `decimal`; default `Value must be a decimal.`; metadata `actualValue`.
- **Example:** `{ type: "decimal" }`

### Rule: `positive`

- **Purpose:** Require a number greater than zero.
- **Configuration:** None.
- **Accepted Value Type:** `number` metadata; field values use `Number(...)`.
- **Behavior:** Requires `value > 0`.
- **Failure Condition:** Value is zero or negative.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `positive`; default `Value must be greater than zero.`; metadata `actualValue`.
- **Example:** `{ type: "positive" }`

### Rule: `negative`

- **Purpose:** Require a number less than zero.
- **Configuration:** None.
- **Accepted Value Type:** `number` metadata; field values use `Number(...)`.
- **Behavior:** Requires `value < 0`.
- **Failure Condition:** Value is zero or positive.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `negative`; default `Value must be less than zero.`; metadata `actualValue`.
- **Example:** `{ type: "negative" }`

### Rule: `multipleOf`

- **Purpose:** Require divisibility by a configured multiple.
- **Configuration:** Required finite non-zero number in `value`.
- **Accepted Value Type:** `number` metadata; field values use `Number(...)`.
- **Behavior:** Accepts values where `value % multiple === 0`.
- **Failure Condition:** The finite value is not an exact multiple.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `multipleOf`; default `Value must be a multiple of N.`; metadata `multiple`, `actualValue`.
- **Example:** `{ type: "multipleOf", value: 5 }`

### Rule: `between`

- **Purpose:** Require a number within an inclusive range.
- **Configuration:** Required array of exactly two finite numbers, lower bound first.
- **Accepted Value Type:** `number` metadata; field values use `Number(...)`.
- **Behavior:** Both boundaries are inclusive.
- **Failure Condition:** Value is below the lower bound or above the upper bound.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `between`; default `Value must be between MIN and MAX.`; metadata `min`, `max`, `actualValue`.
- **Example:** `{ type: "between", value: [18, 65] }`

### Rule: `equals`

- **Purpose:** Require strict equality with the configured value.
- **Configuration:** Required non-null string, number, or boolean in `value`.
- **Accepted Value Type:** `string`, `number`, or `boolean` metadata.
- **Behavior:** Uses `===`; no coercion.
- **Failure Condition:** A non-empty value is not strictly equal to `value`.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `equals`; default `Value must equal the specified value.`; metadata `expected`, `actualValue`.
- **Example:** `{ type: "equals", value: "active" }`

### Rule: `notEquals`

- **Purpose:** Require strict inequality with the configured value.
- **Configuration:** Required non-null string, number, or boolean in `value`.
- **Accepted Value Type:** `string`, `number`, or `boolean` metadata.
- **Behavior:** Uses `!==`; no coercion.
- **Failure Condition:** A non-empty value is strictly equal to `value`.
- **Empty Value Behavior:** `null`, `undefined`, and `""` are skipped.
- **Error:** Code `notEquals`; default `Value must not equal the specified value.`; metadata `forbidden`, `actualValue`.
- **Example:** `{ type: "notEquals", value: "blocked" }`

### Rule: `email`

- **Purpose:** Validate a basic email-shaped string.
- **Configuration:** None.
- **Accepted Value Type:** `string` metadata; non-string values pass without an error.
- **Behavior:** Tests `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` without trimming first.
- **Failure Condition:** A non-empty string does not match.
- **Empty Value Behavior:** `null`, `undefined`, and whitespace-only strings are skipped.
- **Error:** Code `email`; default `Please enter a valid email address.`
- **Example:** `{ type: "email" }`

---

## 7. Values and Type Handling

The executor does not enforce a rule definition's `valueTypes` metadata. Each rule decides how incompatible field values behave.

| Value | Behavior |
| --- | --- |
| `null`, `undefined`, `""` | Skipped by optional rules; rejected by `required`. |
| Whitespace-only string | Rejected by `required`; skipped by `email`; evaluated as strings by string rules; converted to `0` by numeric rules; and compared normally by comparison rules. |
| Numeric string | Converted by numeric rules; treated as a string by string rules. |
| `0` | Valid for `required`; fails `positive` and `negative`. |
| `NaN`, `Infinity` | For field values, numeric rules skip `NaN`, `Infinity`, and `-Infinity` after conversion. Non-finite numeric rule configuration produces `invalidConfiguration`. `required` treats these values as non-empty. |
| `false` | Valid for `required`; comparison rules compare it strictly. |
| Arrays and objects | `required` rejects only empty arrays. String rules generally skip non-string values. Numeric rules coerce field values with `Number(...)`, so some arrays, booleans, and objects may produce numeric results or failures. |

Empty value, invalid value, and invalid configuration are distinct. Optional rules commonly skip empty values. A non-empty value can produce a rule-specific error. Executor-detected configuration errors produce `invalidConfiguration` before rule validation. A malformed regex is detected during `pattern` execution and produces `invalidPattern`.

---

## 8. Configuration Errors

Configuration Errors are returned as `ValidationError` objects with code `invalidConfiguration`. They are not thrown and are not ordinary value errors.

### 8.1 Invalid Rule Configuration

Rules with `requiresValue: true` require `rule.value`. Missing values use metadata `property: "value", reason: "missing"`. Incorrect types use `reason: "invalidType"` with `expectedType` and `actualType`. Invalid numeric values use `reason: "invalidValue"`.

`allErrors` continues after a configuration error; `firstError` stops at it.

### 8.2 Contradictory Min/Max

When exactly one enabled finite `min` and one enabled finite `max` are present and `min > max`, the executor reports once with code `invalidConfiguration`, reason `invalidRange`, and `lowerBound`/`upperBound` metadata. The error uses rule `"min"` and message `Minimum and maximum validation rules are contradictory.`

The error is checked when execution reaches the first enabled `min` or `max`. In `allErrors`, normal execution continues; in `firstError`, execution stops. Disabled rules do not participate.

### 8.3 Invalid `multipleOf`

`multipleOf: 0` is invalid configuration. It returns code `invalidConfiguration` with metadata reason `invalidValue`, not a normal `multipleOf` value error.

### 8.4 Malformed Configuration

`between` requires exactly two finite numbers and rejects reversed bounds with `reason: "invalidRange"`, `lowerBound`, and `upperBound`. `equals` and `notEquals` require a non-null string, number, or boolean. Text-configured rules require strings. A malformed regex string passes the configuration type check, then produces `invalidPattern` when `RegExp` construction fails.

### 8.5 Unknown Rules

At runtime, an unregistered rule returns an error with `rule: rule.type`, `code: "unknownRule"`, message `Unknown validation rule: ${String(rule.type)}.`, optional `field` and `path`, and metadata `{ ruleType: rule.type }`. `allErrors` continues; `firstError` stops. The TypeScript `ValidationRuleType` union contains the registered identifiers only, but runtime input can still contain an unknown identifier.

---

## 9. Error Model

### 9.1 Success Result

```ts
interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}
```

A successful result is `{ valid: true, errors: [] }`.

### 9.2 Validation Failure

```ts
interface ValidationSchemaResult {
  valid: boolean;
  fields: Record<string, ValidationResult>;
  errors: ValidationError[];
}
```

Schema results include one result for every configured field and flatten field errors into `errors`.

### 9.3 Validation Error

```ts
interface ValidationError {
  rule: ValidationRuleType;
  code: string;
  message: string;
  field?: string;
  path?: string;
  metadata?: Record<string, unknown>;
}
```

`rule` identifies the rule, `code` identifies the result category, and `message` is the default or custom message. `field` and `path` are populated by field and schema validation.

### 9.4 Configuration Error

Configuration errors use the same `ValidationError` shape with `code: "invalidConfiguration"`. Metadata identifies the property and reason, such as `missing`, `invalidType`, `invalidValue`, or `invalidRange`.

```ts
const success = validateField(
  "username",
  "flowforge",
  { rules: [{ type: "required" }] },
  validationRegistry
);

const failure = validateField(
  "username",
  "ff",
  { rules: [{ type: "minLength", value: 3 }] },
  validationRegistry
);
```

---

## 10. Examples

### 10.1 Required Field

```ts
const result = validateField(
  "email",
  "",
  { rules: [{ type: "required" }] },
  validationRegistry
);
```

### 10.2 String Validation

```ts
const result = validateField(
  "username",
  "ab",
  { rules: [{ type: "minLength", value: 3 }] },
  validationRegistry
);
```

### 10.3 Number Validation

```ts
const result = validateField(
  "age",
  "21",
  { rules: [{ type: "integer" }, { type: "between", value: [18, 65] }] },
  validationRegistry
);
```

Numeric rules convert numeric strings before evaluation.

### 10.4 Multiple Rules

```ts
const result = validateField(
  "code",
  "abc",
  {
    rules: [
      { type: "required" },
      { type: "minLength", value: 5, message: "Code is too short." },
      { type: "pattern", value: "^[A-Z]+$" },
    ],
  },
  validationRegistry
);
```

### 10.5 `firstError`

```ts
const result = validateField(
  "username",
  "ab",
  {
    mode: "firstError",
    rules: [{ type: "minLength", value: 3 }, { type: "alphaNumeric" }],
  },
  validationRegistry
);
```

Only the first emitted error is returned.

### 10.6 `allErrors`

```ts
const result = validateField(
  "username",
  "ab!",
  {
    mode: "allErrors",
    rules: [{ type: "minLength", value: 5 }, { type: "alphaNumeric" }],
  },
  validationRegistry
);
```

All emitted errors are returned in rule order. This is the default mode.

### 10.7 Configuration Error

```ts
const result = validateField(
  "count",
  10,
  { rules: [{ type: "multipleOf", value: 0 }] },
  validationRegistry
);

// result.errors[0].code === "invalidConfiguration"
```

---

## 11. Form Engine Integration

The validation package exposes standalone validation functions and a singleton registry. The inspected implementation does not invoke validation automatically from FlowForge form components or provide a Form Engine adapter.

Consumers can call `validateField` or `validateSchema`, then use the returned errors to update their own form state or component error props.

---

## 12. API Reference

The public package is exported from `@/engine/validation`.

### Functions

| API | Signature | Purpose |
| --- | --- | --- |
| `validate` | `(context: ValidationContext, rules: ValidationRule[], registry: ValidationRuleRegistry, mode?: ValidationMode) => ValidationResult` | Execute rules for one context. Default mode is `"allErrors"`. |
| `validateField` | `(field: string, value: unknown, config: ValidationFieldConfig, registry: ValidationRuleRegistry, values?: Record<string, unknown>) => ValidationResult` | Validate one named field. |
| `validateSchema` | `(schema: ValidationSchema, values: Record<string, unknown>, registry: ValidationRuleRegistry) => ValidationSchemaResult` | Validate all schema fields. |

### Registry

```ts
class ValidationRuleRegistry {
  register(rule: ValidationRuleDefinition): void;
  registerMany(rules: ValidationRuleDefinition[]): void;
  get(type: ValidationRuleType): ValidationRuleDefinition | undefined;
  has(type: ValidationRuleType): boolean;
  getAll(): ValidationRuleDefinition[];
  unregister(type: ValidationRuleType): boolean;
  clear(): void;
}
```

`validationRegistry` is the exported singleton containing the 24 built-in definitions. Registering an existing type replaces its definition.

### Core Types

```ts
type ValidationRuleType =
  | "required" | "minLength" | "maxLength" | "min" | "max"
  | "pattern" | "email" | "contains" | "notContains"
  | "startsWith" | "endsWith" | "alpha" | "numeric"
  | "alphaNumeric" | "trimmed" | "length" | "integer"
  | "decimal" | "positive" | "negative" | "multipleOf"
  | "between" | "equals" | "notEquals";

interface ValidationRule {
  type: ValidationRuleType;
  value?: unknown;
  message?: string;
  enabled?: boolean;
}

interface ValidationContext {
  value: unknown;
  values?: Record<string, unknown>;
  field?: string;
  path?: string;
}
```

```ts
interface ValidationRuleDefinition {
  type: ValidationRuleType;
  label: string;
  description?: string;
  requiresValue?: boolean;
  valueTypes?: ValidationValueType[];
  configuration?: ValidationRuleConfiguration;
  validate: (
    context: ValidationContext,
    rule: ValidationRule
  ) => ValidationError | null;
}

interface ValidationRuleConfiguration {
  type: "text" | "number" | "boolean" | "select";
  label: string;
  description?: string;
  placeholder?: string;
}

type ValidationValueType =
  | "string" | "number" | "boolean" | "array"
  | "object" | "date" | "file" | "unknown";

type ValidationConfigurationType =
  | "text" | "number" | "boolean" | "select";
```

`ValidationResult`, `ValidationSchemaResult`, `ValidationError`, `ValidationFieldConfig`, and `ValidationSchema` are documented in the preceding sections.

### Exported Rule Definitions

The package exports these built-in definitions, each with type `ValidationRuleDefinition`:

```ts
requiredRule;
minLengthRule;
maxLengthRule;
patternRule;
containsRule;
notContainsRule;
startsWithRule;
endsWithRule;
alphaRule;
numericRule;
alphaNumericRule;
trimmedRule;
lengthRule;
minRule;
maxRule;
integerRule;
decimalRule;
positiveRule;
negativeRule;
multipleOfRule;
betweenRule;
emailRule;
equalsRule;
notEqualsRule;
```

---

## 13. Design Notes

- Rule definitions are registered in `ValidationRuleRegistry` and resolved by rule type.
- The executor separates configuration validation from field-value validation.
- Rules return `null` for valid values or a `ValidationError` for failures.
- Execution modes control whether the executor stops at the first emitted error or preserves all emitted errors.
- Schema validation composes field results without embedding UI or React-specific behavior.

---

## 14. Related Documentation

- [Component Documentation](/docs)
- [Validation Overview](/docs/validation)

No separate Form Engine or Form Builder documentation page is currently registered, so no links to those sections are included.
