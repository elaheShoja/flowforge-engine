# Validation Concepts

FlowForge Validation is built around a small set of core concepts that define how validation rules are configured, executed, and reported.

---

## Validation Schema

A Validation Schema defines the fields that should be validated and the rules that apply to each field.

A schema contains validation configuration only. It does not contain executable validation functions or React-specific values.

A schema can also define a default execution mode for its fields:

- `allErrors`
- `firstError`

A field can override the schema-level mode with its own `mode`.

See [Schema](/docs/validation/schema) for the complete schema structure.

---

## Validation Rules

A Validation Rule identifies a registered validation rule through its `type`.

A rule may also provide:

- `value` — configuration data required by rules that need a value. Before a rule is executed, the validation executor checks its configuration. The expected configuration type depends on the specific rule.
- `message` — an optional custom validation message.
- `enabled` — controls whether the rule participates in validation.

Rules are resolved through the validation rule registry before they are executed.

FlowForge provides a set of built-in validation rules, while the registry also allows rule definitions to be registered, replaced, and removed.

See [Rules](/docs/validation/rules) for the built-in rule reference.

---

## Rule Configuration

Some validation rules require configuration before they can evaluate a field value.

For example, `minLength` requires a numeric configuration value, while `pattern` requires a string configuration value.

Configuration is validated before the field value is evaluated.

If a rule configuration is invalid, the executor reports a configuration error rather than treating the problem as an ordinary field validation failure.

A rule with `enabled: false` is skipped and does not produce validation errors.

See [Errors](/docs/validation/errors) for details about configuration errors.

---

## Validation Context

A Validation Context provides the information available to a validation rule when it executes.

```ts
interface ValidationContext {
  value: unknown;
  values?: Record<string, unknown>;
  field?: string;
  path?: string;
}
```

The context contains:

- `value` — the value being validated.
- `values` — the complete set of values when available.
- `field` — the field name when validation is associated with a field.
- `path` — the validation path when available.

For schema validation, the field value is taken from `values[field]`, while the complete `values` object is passed to the validation context.

This allows validation rules to receive both the current field value and the broader validation context.

---

## Validation Result

Field-level and direct rule validation return a consistent validation result:

```ts
interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}
```

The `valid` property indicates whether validation completed without errors.

The `errors` array contains the validation errors produced during execution.

When `validateSchema` is used, the result additionally contains the validation result for each field and a flattened schema-level error collection:

```ts
interface ValidationSchemaResult {
  valid: boolean;
  fields: Record<string, ValidationResult>;
  errors: ValidationError[];
}
```

The `fields` property preserves the individual validation result for each field.

The schema-level `errors` array contains the errors from the validated fields in field execution order.

---

## Execution Modes

FlowForge supports two validation execution modes.

### `allErrors`

All applicable rules are evaluated and emitted errors are preserved in execution order.

This mode is useful when consumers need to report multiple validation problems at the same time.

### `firstError`

Validation stops after the first emitted error.

The first emitted error can be a configuration error, an unknown-rule error, a contradictory `min`/`max` configuration error, or an ordinary value validation error.

Field-level `mode` takes precedence over the schema-level mode. If neither is specified, validation uses `allErrors`.

See [Execution](/docs/validation/execution) for the complete execution flow and ordering behavior.

---

## Validation Registry

Validation rules are resolved through a central `ValidationRuleRegistry`.

The registry is responsible for storing rule definitions and resolving them by their rule type.

The registry supports:

- Registering a rule
- Registering multiple rules
- Replacing an existing rule definition
- Checking whether a rule exists
- Retrieving a rule definition
- Retrieving all registered rules
- Removing a rule
- Clearing registered rules

FlowForge provides a singleton registry containing the built-in validation rules.

See [API Reference](/docs/validation/api) for the registry API and rule definition types.

---

## Separation from UI Components

FlowForge Validation is independent of React components and form UI state.

The validation engine does not automatically invoke validation from form components. Consumers decide when validation should run and how the resulting validation state should be connected to their forms or user interface.

This separation allows the validation engine to be reused independently of a specific UI implementation.

---

## Related Documentation

- [Validation Overview](/docs/validation) — Introduction to the FlowForge Validation system.
- [Schema](/docs/validation/schema) — Define validation schemas and field configurations.
- [Execution](/docs/validation/execution) — Understand validation flow, execution modes, and rule ordering.
- [Rules](/docs/validation/rules) — Reference the built-in validation rules.
- [Errors](/docs/validation/errors) — Understand validation errors and configuration errors.
- [API Reference](/docs/validation/api) — Reference the public validation API and registry.