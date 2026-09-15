# Validation Schema

A Validation Schema defines which fields should be validated, which rules apply to each field, and how validation should be executed.

A schema is declarative configuration. It describes validation behavior without containing executable validation functions or React-specific state.

---

## Schema Types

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

The `fields` property contains the field configurations that should be validated.

Each field configuration contains:

- `rules` — the validation rules applied to the field.
- `mode` — optional execution mode for the field.
- `enabled` — optional flag that controls whether the field participates in validation.

The schema itself can define an optional `mode`.

---

## Schema-Level Execution Mode

The schema-level `mode` defines the default execution mode for fields that do not specify their own mode.

Supported modes are:

- `allErrors`
- `firstError`

If the schema does not define a mode, the default is `allErrors`.

For example:

```ts
const schema: ValidationSchema = {
  mode: "firstError",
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

In this example, `username` uses `firstError` because it does not define its own `mode`.

---

## Field-Level Mode

A field can override the schema-level execution mode by defining its own `mode`.

```ts
const schema: ValidationSchema = {
  mode: "allErrors",
  fields: {
    username: {
      mode: "firstError",
      rules: [
        { type: "required" },
        { type: "minLength", value: 3 },
        { type: "maxLength", value: 20 },
      ],
    },
  },
};
```

In this example, the schema uses `allErrors` by default, but `username` uses `firstError`.

The precedence is:

```text
Field mode
    ↓
Schema mode
    ↓
"allErrors"
```

Therefore:

1. Field `mode` takes precedence when defined.
2. Otherwise, schema `mode` is used.
3. If neither is defined, `allErrors` is used.

See [Execution](/docs/validation/execution) for details about how execution modes affect validation.

---

## Field Enablement

A field can be disabled using `enabled: false`.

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

A disabled field is considered valid without executing its validation rules.

This is different from disabling an individual rule.

When a field is enabled, its rules are evaluated according to the configured execution mode. When the field is disabled, its rules are not executed.

---

## Validation Rules

Each field must define a `rules` array.

Rules are evaluated in their declaration order.

```ts
const schema: ValidationSchema = {
  fields: {
    username: {
      rules: [
        { type: "required" },
        { type: "minLength", value: 3 },
        { type: "maxLength", value: 20 },
      ],
    },
  },
};
```

Rule order is significant.

With `firstError`, the first emitted error stops execution.

With `allErrors`, emitted errors are preserved in rule execution order.

Disabled rules do not participate in execution.

See [Rules](/docs/validation/rules) for the complete built-in rule reference.

---

## Field Values and Validation Context

When a schema is validated, the value for each field is taken from the corresponding property in the values object.

```ts
const values = {
  username: "elahe",
  email: "elahe@example.com",
};
```

For the `username` field, the validation context receives:

- `value` — `values.username`
- `values` — the complete `values` object
- `field` — `"username"`
- `path` — `"username"`

This allows validation rules to receive both the current field value and the complete set of form values.

---

## Schema Execution Order

`validateSchema` processes the fields in the order in which they are defined in the schema's `fields` object.

For example:

```ts
const schema: ValidationSchema = {
  fields: {
    username: {
      rules: [{ type: "required" }],
    },
    email: {
      rules: [{ type: "email" }],
    },
  },
};
```

Validation processes:

1. `username`
2. `email`

The individual field results are stored in the schema result under `fields`.

The schema-level `errors` array contains the emitted errors from the validated fields in field execution order.

This makes schema validation deterministic for a given schema and set of values.

---

## Complete Schema Example

```ts
const schema: ValidationSchema = {
  mode: "allErrors",

  fields: {
    username: {
      rules: [
        { type: "required" },
        { type: "minLength", value: 3 },
        { type: "maxLength", value: 20 },
      ],
    },

    email: {
      mode: "firstError",
      rules: [
        { type: "required" },
        { type: "email" },
      ],
    },

    age: {
      rules: [
        { type: "required" },
        { type: "integer" },
        { type: "min", value: 18 },
      ],
    },
  },
};
```

In this example:

- The schema default mode is `allErrors`.
- `username` inherits `allErrors`.
- `email` overrides the schema mode and uses `firstError`.
- `age` inherits `allErrors`.
- Rules within each field execute in declaration order.

---

## Related Documentation

- [Validation Overview](/docs/validation) — Introduction to FlowForge Validation.
- [Core Concepts](/docs/validation/concepts) — Understand schemas, rules, contexts, and results.
- [Execution](/docs/validation/execution) — Understand execution flow and validation modes.
- [Rules](/docs/validation/rules) — Reference the built-in validation rules.
- [API Reference](/docs/validation/api) — Reference the public validation API and schema types.