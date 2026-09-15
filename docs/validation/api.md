# Validation API

The FlowForge Validation API provides functions for validating individual values, fields, and complete validation schemas.

The validation package also provides a rule registry for registering, retrieving, replacing, and removing validation rule definitions.

The public validation API is exported from:

```ts
@/engine/validation
```

---

## Validation Functions

### `validate`

Validates a value against an ordered list of validation rules.

```ts
validate(
  context: ValidationContext,
  rules: ValidationRule[],
  registry: ValidationRuleRegistry,
  mode?: ValidationMode
): ValidationResult
```

#### Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `context` | `ValidationContext` | Value and optional field or validation context |
| `rules` | `ValidationRule[]` | Rules to execute |
| `registry` | `ValidationRuleRegistry` | Registry used to resolve rule definitions |
| `mode` | `ValidationMode` | Optional execution mode; defaults to `allErrors` |

#### Return Value

Returns a `ValidationResult`:

```ts
interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}
```

When no validation errors are emitted:

```ts
{
  valid: true,
  errors: []
}
```

When one or more errors are emitted:

```ts
{
  valid: false,
  errors: [...]
}
```

#### Example

```ts
const result = validate(
  {
    value: "ab",
    field: "username",
    path: "username",
  },
  [
    { type: "required" },
    { type: "minLength", value: 3 },
  ],
  validationRegistry
);
```

---

### `validateField`

Validates one field using a field configuration.

```ts
validateField(
  field: string,
  value: unknown,
  config: ValidationFieldConfig,
  registry: ValidationRuleRegistry,
  values?: Record<string, unknown>
): ValidationResult
```

#### Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `field` | `string` | Field name |
| `value` | `unknown` | Value being validated |
| `config` | `ValidationFieldConfig` | Rules and field-level validation options |
| `registry` | `ValidationRuleRegistry` | Registry used to resolve rule definitions |
| `values` | `Record<string, unknown>` | Optional complete values object |

The `values` parameter is passed to the validation context and allows rules to access the complete set of field values.

If `config.enabled` is `false`, the field returns a valid result without executing its rules.

If the field is enabled, its execution mode is:

```text
config.mode
    ↓
allErrors
```

#### Example

```ts
const result = validateField(
  "username",
  "ab",
  {
    rules: [
      { type: "required" },
      { type: "minLength", value: 3 },
    ],
  },
  validationRegistry
);
```

---

### `validateSchema`

Validates all configured fields in a validation schema.

```ts
validateSchema(
  schema: ValidationSchema,
  values: Record<string, unknown>,
  registry: ValidationRuleRegistry
): ValidationSchemaResult
```

#### Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `schema` | `ValidationSchema` | Validation schema containing field configurations |
| `values` | `Record<string, unknown>` | Values to validate |
| `registry` | `ValidationRuleRegistry` | Registry used to resolve rule definitions |

For each field, the value is read from:

```ts
values[field]
```

The complete `values` object is also passed to the field validation context.

Schema fields are processed in the order of the entries in `schema.fields`.

#### Return Value

Returns a `ValidationSchemaResult`:

```ts
interface ValidationSchemaResult {
  valid: boolean;
  fields: Record<string, ValidationResult>;
  errors: ValidationError[];
}
```

The `fields` object contains an individual validation result for each schema field.

The `errors` array contains the field errors flattened into a single schema-level collection while preserving field execution order.

#### Example

```ts
const schema: ValidationSchema = {
  fields: {
    username: {
      rules: [
        { type: "required" },
        { type: "minLength", value: 3 },
      ],
    },

    age: {
      rules: [
        { type: "required" },
        { type: "min", value: 18 },
      ],
    },
  },
};

const values = {
  username: "elahe",
  age: 25,
};

const result = validateSchema(
  schema,
  values,
  validationRegistry
);
```

---

## Validation Modes

Validation execution supports two modes:

```ts
type ValidationMode = "firstError" | "allErrors";
```

### `allErrors`

This is the default mode.

Enabled rules continue to execute after an error is emitted.

Errors are preserved in execution order.

### `firstError`

Execution stops after the first emitted error.

The first emitted error can be:

- A configuration error
- An unknown-rule error
- A contradictory `min`/`max` configuration error
- A value validation error

For field validation, the field-level mode is used when defined.

For schema validation, the precedence is:

```text
Field mode
    ↓
Schema mode
    ↓
allErrors
```

See [Execution](/docs/validation/execution) for the complete execution model.

---

## Validation Context

The validation context is passed to rule definitions during validation.

```ts
interface ValidationContext {
  value: unknown;
  values?: Record<string, unknown>;
  field?: string;
  path?: string;
}
```

### Properties

| Property | Type | Description |
| --- | --- | --- |
| `value` | `unknown` | Current value being validated |
| `values` | `Record<string, unknown>` | Optional complete values object |
| `field` | `string` | Optional field name |
| `path` | `string` | Optional validation path |

When `validateField` executes a field, the context contains:

- `value` — the value passed to `validateField`
- `values` — the optional `values` argument
- `field` — the field name
- `path` — the field name

When `validateSchema` executes a field, the context contains:

- `values[field]` as `value`
- the complete `values` object
- the field name as `field`
- the field name as `path`

---

## Validation Rules

A validation rule is identified by its `type`.

```ts
interface ValidationRule {
  type: ValidationRuleType;
  value?: unknown;
  message?: string;
  enabled?: boolean;
}
```

### `type`

Identifies the validation rule.

The current built-in rule identifiers are:

```text
required
minLength
maxLength
pattern
contains
notContains
startsWith
endsWith
alpha
numeric
alphaNumeric
trimmed
length
min
max
integer
decimal
positive
negative
multipleOf
between
equals
notEquals
email
```

`ValidationRuleType` is currently a closed TypeScript union containing these identifiers.

### `value`

Contains optional rule configuration.

Rules that require configuration validate the configuration before validating the field value.

### `message`

Provides an optional custom error message.

When a rule produces a validation error and supports a custom message, the configured message can be used instead of the rule's default message.

### `enabled`

Controls whether the rule participates in validation.

A rule with:

```ts
enabled: false
```

is skipped.

---

## Validation Rule Registry

`ValidationRuleRegistry` manages registered validation rule definitions.

```ts
class ValidationRuleRegistry {
  register(rule: ValidationRuleDefinition): void;

  registerMany(
    rules: ValidationRuleDefinition[]
  ): void;

  get(
    type: ValidationRuleType
  ): ValidationRuleDefinition | undefined;

  has(type: ValidationRuleType): boolean;

  getAll(): ValidationRuleDefinition[];

  unregister(type: ValidationRuleType): boolean;

  clear(): void;
}
```

The registry stores rule definitions in a `Map` keyed by rule type.

---

### `register`

Registers one validation rule definition.

```ts
register(rule: ValidationRuleDefinition): void
```

If a rule with the same `type` is already registered, the new definition replaces the existing definition.

For example:

```ts
validationRegistry.register({
  type: "required",
  label: "Required",
  description: "Require a non-empty value.",
  validate: (context, rule) => {
    // validation implementation
    return null;
  },
});
```

The registry does not create a separate entry for the replacement.

The existing definition for the same rule type is overwritten.

> `ValidationRuleType` is currently a closed TypeScript union, so arbitrary custom string identifiers are not part of the public type system.

---

### `registerMany`

Registers multiple validation rule definitions.

```ts
registerMany(
  rules: ValidationRuleDefinition[]
): void
```

Each definition is registered using the same behavior as `register`.

If multiple definitions in the provided array use the same rule type, the later definition replaces the earlier one.

Example:

```ts
validationRegistry.registerMany([
  requiredRule,
  emailRule,
]);
```

---

### `get`

Returns the registered definition for a rule type.

```ts
get(
  type: ValidationRuleType
): ValidationRuleDefinition | undefined
```

Returns `undefined` when no definition is registered for the requested rule type.

Example:

```ts
const definition = validationRegistry.get("email");
```

---

### `has`

Checks whether a rule type is currently registered.

```ts
has(type: ValidationRuleType): boolean
```

Example:

```ts
if (validationRegistry.has("email")) {
  // email rule is registered
}
```

---

### `getAll`

Returns all currently registered rule definitions.

```ts
getAll(): ValidationRuleDefinition[]
```

The returned array contains the current registry contents.

---

### `unregister`

Removes a registered rule.

```ts
unregister(type: ValidationRuleType): boolean
```

Returns:

- `true` when a rule was removed.
- `false` when no matching rule was registered.

Example:

```ts
const removed = validationRegistry.unregister("email");
```

---

### `clear`

Removes all registered rule definitions from the registry.

```ts
clear(): void
```

Use this when a registry needs to be reset or rebuilt.

After `clear()`, the registry contains no registered rules until definitions are registered again.

---

## Validation Rule Definitions

A rule definition describes how a validation rule is identified, presented, configured, and executed.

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
```

### Definition Properties

| Property | Type | Description |
| --- | --- | --- |
| `type` | `ValidationRuleType` | Rule identifier |
| `label` | `string` | Human-readable rule label |
| `description` | `string` | Optional rule description |
| `requiresValue` | `boolean` | Indicates whether rule configuration is required |
| `valueTypes` | `ValidationValueType[]` | Descriptive metadata for intended field value types |
| `configuration` | `ValidationRuleConfiguration` | Optional rule configuration metadata |
| `validate` | function | Performs the actual validation |

The `validate` function receives the validation context and the configured validation rule.

The executor does not use `valueTypes` to reject incompatible field values. Value handling is determined by the rule implementation.

---

## Rule Configuration Metadata

Rules can expose configuration metadata for consumers that need to build configuration interfaces.

```ts
interface ValidationRuleConfiguration {
  type: ValidationConfigurationType;
  label: string;
  description?: string;
  placeholder?: string;
}
```

The supported configuration types are:

```ts
type ValidationConfigurationType =
  | "text"
  | "number"
  | "boolean"
  | "select";
```

This metadata describes the intended configuration UI or input type.

It does not replace the rule's actual configuration validation performed by the executor.

For example, numeric configuration is validated as an actual JavaScript `number` where the executor requires numeric configuration.

---

## Validation Value Types

The validation system defines the following value-type metadata:

```ts
type ValidationValueType =
  | "string"
  | "number"
  | "boolean"
  | "array"
  | "object"
  | "date"
  | "file"
  | "unknown";
```

These types are descriptive metadata associated with rule definitions.

The executor does not globally enforce them against field values.

---

## Validation Schema Types

The schema API uses the following types:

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
```

### `ValidationSchema`

Defines the fields to validate and an optional default execution mode.

### `ValidationFieldConfig`

Defines the rules and optional execution settings for one field.

Field-level `mode` takes precedence over schema-level `mode`.

When:

```ts
enabled: false
```

the field returns a valid result without executing its rules.

---

## Validation Results

### `ValidationResult`

Represents the result of direct or field-level validation.

```ts
interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}
```

The result is valid when the `errors` array is empty.

### `ValidationSchemaResult`

Represents the result of schema-level validation.

```ts
interface ValidationSchemaResult {
  valid: boolean;
  fields: Record<string, ValidationResult>;
  errors: ValidationError[];
}
```

The `fields` property contains the individual result for each configured field.

The top-level `errors` array contains the errors from all validated fields in field execution order.

---

## Validation Errors

All validation errors use the following structure:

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

### Properties

| Property | Type | Description |
| --- | --- | --- |
| `rule` | `ValidationRuleType` | Rule associated with the error |
| `code` | `string` | Machine-readable error code |
| `message` | `string` | Human-readable error message |
| `field` | `string` | Optional field name |
| `path` | `string` | Optional validation path |
| `metadata` | `Record<string, unknown>` | Optional rule-specific information |

Common executor-level error codes include:

```text
invalidConfiguration
invalidPattern
unknownRule
```

Individual rules also use rule-specific value error codes such as:

```text
required
minLength
maxLength
pattern
email
min
max
between
equals
notEquals
```

See [Errors](/docs/validation/errors) for detailed error behavior.

---

## Built-in Registry

FlowForge exports a singleton validation registry containing the built-in validation rules:

```ts
validationRegistry
```

The registry is initialized with the following 24 built-in rules:

```text
required
minLength
maxLength
pattern
contains
notContains
startsWith
endsWith
alpha
numeric
alphaNumeric
trimmed
length
min
max
integer
decimal
positive
negative
multipleOf
between
equals
notEquals
email
```

The singleton registry can be passed directly to the validation functions:

```ts
const result = validateField(
  "email",
  "user@example.com",
  {
    rules: [
      { type: "required" },
      { type: "email" },
    ],
  },
  validationRegistry
);
```

---

## Built-in Rule Exports

The validation package also exports the built-in rule definitions.

```ts
requiredRule

minLengthRule
maxLengthRule
patternRule
containsRule
notContainsRule
startsWithRule
endsWithRule
alphaRule
numericRule
alphaNumericRule
trimmedRule
lengthRule

minRule
maxRule
integerRule
decimalRule
positiveRule
negativeRule
multipleOfRule
betweenRule

emailRule

equalsRule
notEqualsRule
```

These definitions can be inspected directly or registered in a `ValidationRuleRegistry`.

For example:

```ts
const registry = new ValidationRuleRegistry();

registry.registerMany([
  requiredRule,
  emailRule,
]);
```

---

## Public Type Exports

The validation package re-exports the public validation types.

These include:

```text
ValidationMode
ValidationRuleType
ValidationRule
ValidationContext
ValidationRuleDefinition
ValidationRuleConfiguration
ValidationValueType
ValidationConfigurationType
ValidationSchema
ValidationFieldConfig
ValidationResult
ValidationSchemaResult
ValidationError
```

The package also exports:

```text
ValidationRuleRegistry
validationRegistry
validate
validateField
validateSchema
```

as well as the built-in rule definitions.

---

## Form Engine Integration

The Validation API is standalone.

The current implementation does not automatically invoke validation from FlowForge form components and does not provide a form-component adapter.

Consumers are responsible for calling the appropriate validation function and connecting the returned errors to their own form state or component error handling.

Typical integration points are:

```ts
validateField(...)
```

for a single field and:

```ts
validateSchema(...)
```

for complete schema validation.

---

## Related Documentation

- [Validation Overview](/docs/validation) — Introduction to the FlowForge Validation system.
- [Core Concepts](/docs/validation/concepts) — Understand schemas, rules, configuration, and validation results.
- [Schema](/docs/validation/schema) — Define validation schemas, fields, rules, and execution modes.
- [Execution](/docs/validation/execution) — Understand validation flow, execution modes, rule ordering, and error handling.
- [Rules](/docs/validation/rules) — Reference all built-in validation rules and their behavior.
- [Errors](/docs/validation/errors) — Understand validation errors, configuration errors, and value handling.
- [Examples](/docs/validation/examples) — Explore practical examples of field, schema, and rule validation.