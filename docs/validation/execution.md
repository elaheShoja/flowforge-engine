# Validation Execution

FlowForge Validation executes rules through a predictable validation pipeline.

The execution process determines which fields and rules are evaluated, how rule configuration is checked, how errors are collected, and when validation stops.

---

## Execution Flow

When `validateSchema` is executed, the validation engine processes the fields defined in `schema.fields` in object-entry order.

For each field:

1. The field value is read from `values[field]`.
2. The complete `values` object is provided to the validation context.
3. The field name is provided as `field`.
4. The field name is also used as the validation `path`.
5. If the field is disabled, validation for that field returns immediately as valid.
6. Otherwise, the field's active rules are executed in declaration order.
7. Disabled rules are skipped.
8. The executor checks for contradictory enabled `min` and `max` configuration.
9. The rule is resolved through the validation registry.
10. The rule configuration is validated.
11. The field value is validated.
12. Errors are collected according to the selected execution mode.

The resulting field validation result is stored in the schema result under `fields`.

Errors from each field are also appended to the schema-level `errors` array in field execution order.

---

## Field Enablement

A field with `enabled: false` does not execute its validation rules.

```ts
const schema: ValidationSchema = {
  fields: {
    username: {
      enabled: false,
      rules: [
        { type: "required" },
      ],
    },
  },
};
```

The field returns a valid validation result with no errors.

This is different from a disabled rule. A disabled rule is skipped while other rules for the same enabled field can continue to execute.

---

## Rule Enablement

Individual rules can also be disabled:

```ts
rules: [
  { type: "required" },
  { type: "minLength", value: 3, enabled: false },
]
```

Disabled rules do not participate in validation and do not produce errors.

The remaining enabled rules continue according to the selected execution mode.

---

## Execution Modes

FlowForge supports two execution modes:

- `allErrors`
- `firstError`

The default mode is `allErrors`.

A field-level `mode` takes precedence over the schema-level `mode`.

If neither the field nor the schema specifies a mode, `allErrors` is used.

The precedence is:

```text
Field mode
    ↓
Schema mode
    ↓
allErrors
```

---

## `allErrors`

In `allErrors` mode, validation continues after an error is emitted.

All applicable rules are evaluated, and emitted errors are preserved in execution order.

Configuration errors, unknown-rule errors, contradictory `min`/`max` errors, and ordinary value validation errors are included when execution continues.

For example:

```ts
rules: [
  { type: "required" },
  { type: "minLength", value: 5 },
  { type: "maxLength", value: 2 },
]
```

If the value produces errors for multiple rules, the returned errors follow the order in which those errors were emitted.

---

## `firstError`

In `firstError` mode, validation stops after the first emitted error.

The first error can be:

- A rule configuration error
- An unknown-rule error
- A contradictory `min`/`max` configuration error
- A value validation error

For example:

```ts
rules: [
  { type: "minLength", value: 5 },
  { type: "maxLength", value: 2 },
]
```

If the value fails both rules, the `minLength` rule is evaluated first and its error stops execution.

The `maxLength` rule is therefore not evaluated after the first emitted error.

---

## Rule Ordering

Rules are executed in the order in which they appear in the field's `rules` array.

```ts
rules: [
  { type: "minLength", value: 5 },
  { type: "maxLength", value: 2 },
]
```

Rule order affects both execution and error ordering.

In `firstError` mode, the first rule that emits an error determines the validation result.

In `allErrors` mode, emitted errors remain in execution order.

Disabled rules do not participate in execution and therefore do not affect the resulting error order.

---

## Configuration Validation

Rule configuration is checked before the rule validates the field value.

For example, a numeric rule configuration must contain an appropriate finite numeric value when the rule requires one.

Invalid configuration is reported as a configuration error rather than as a value validation error.

The executor checks enabled `min` and `max` rules for contradictory bounds when execution reaches the first enabled `min` or `max` rule.

For example:

```ts
rules: [
  { type: "min", value: 10 },
  { type: "max", value: 5 },
]
```

This configuration is contradictory because the minimum is greater than the maximum.

The executor reports an `invalidConfiguration` error with an `invalidRange` reason.

Disabled `min` or `max` rules do not participate in this contradictory-bound check.

---

## Rule Resolution

Rules are resolved through the active `ValidationRuleRegistry`.

If a rule type cannot be found in the registry, the executor produces an `unknownRule` error.

In `allErrors` mode, execution continues after an unknown-rule error.

In `firstError` mode, validation stops when the unknown-rule error is emitted.

This allows runtime validation configuration problems to be distinguished from ordinary field value failures.

---

## Schema-Level Error Ordering

When validating a schema, fields are processed in the order of the entries in `schema.fields`.

For example:

```ts
const schema: ValidationSchema = {
  fields: {
    username: {
      rules: [{ type: "required" }],
    },

    email: {
      rules: [{ type: "required" }],
    },
  },
};
```

The execution order is:

```text
username
    ↓
email
```

The individual results are stored in `fields`, while their emitted errors are appended to the schema-level `errors` array in the same field execution order.

Therefore, for a given schema and set of values, the validation error ordering is deterministic.

---

## Validation Context During Execution

Each rule receives a validation context containing the current field value and, when available, the complete set of values.

```ts
interface ValidationContext {
  value: unknown;
  values?: Record<string, unknown>;
  field?: string;
  path?: string;
}
```

For schema validation, the context for a field contains:

- `value` — `values[field]`
- `values` — the complete values object
- `field` — the current field name
- `path` — the current field name

This allows rule implementations to access both the value being validated and the broader validation context.

---

## Execution Summary

The validation pipeline can be summarized as:

```text
Schema
  │
  ▼
Field
  │
  ├── Disabled?
  │     └── Yes → Valid
  │
  ▼
Active Rules
  │
  ├── Rule disabled?
  │     └── Skip
  │
  ├── Check min/max configuration
  │
  ├── Resolve rule
  │
  ├── Validate rule configuration
  │
  └── Validate field value
  │
  ▼
Validation Error?
  │
  ├── firstError → Stop
  │
  └── allErrors → Continue
```

---

## Related Documentation

- [Validation Overview](/docs/validation) — Introduction to FlowForge Validation.
- [Core Concepts](/docs/validation/concepts) — Understand the main validation concepts.
- [Schema](/docs/validation/schema) — Define validation schemas and field configurations.
- [Rules](/docs/validation/rules) — Reference the built-in validation rules.
- [Errors](/docs/validation/errors) — Understand validation errors and configuration errors.
- [API Reference](/docs/validation/api) — Reference the public validation API.