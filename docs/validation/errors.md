# Validation Errors

FlowForge Validation distinguishes between failures caused by the field value and failures caused by invalid validation configuration.

A validation result contains a `valid` flag and an ordered `errors` array. Schema validation additionally provides per-field results and a flattened schema-level error list.

```ts
interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

interface ValidationSchemaResult {
  valid: boolean;
  fields: Record<string, ValidationResult>;
  errors: ValidationError[];
}
```

Each validation error contains a rule identifier, error code, human-readable message, and optional field, path, and metadata information.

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

---

## Values and Type Handling

FlowForge does not enforce a single field-value type before executing validation rules.

The `valueTypes` metadata declared by a rule describes the intended value types, but the executor does not use it to reject incompatible field values. Each rule determines how the received value is handled.

This means different rules can have different behaviors for the same JavaScript value.

---

## Empty Values

Different rules define emptiness according to their own behavior.

Many rules treat the following values as empty and skip validation:

```text
null
undefined
""
```

The `required` rule uses different empty-value semantics:

- `null` and `undefined` are empty.
- An empty string is empty.
- A whitespace-only string is empty.
- An empty array is empty.
- `0` is not empty.
- `false` is not empty.
- Objects and other non-null values are not considered empty by the rule.

Therefore:

```ts
{ type: "required" }
```

accepts values such as:

```ts
0
false
["value"]
{}
```

but rejects:

```ts
null
undefined
""
"   "
[]
```

Other rules may use different empty-value behavior.

---

## Whitespace-Only Strings

Whitespace-only strings do not have one universal behavior.

For example:

- `required` rejects them.
- `email` skips them.
- String rules generally evaluate them as strings.
- `trimmed` rejects them because trimming produces an empty string.
- Numeric rules attempt numeric conversion where applicable.
- Comparison rules apply their own comparison semantics.

Consumers should therefore consider the behavior of the specific rule rather than assuming a global whitespace policy.

---

## Numeric Strings

Several numeric validation rules convert field values using JavaScript `Number(...)`.

For example:

```ts
{ type: "min", value: 18 }
```

can evaluate a numeric string such as:

```ts
"21"
```

because the field value is converted to a number before comparison.

The same conversion behavior applies to rules such as:

- `min`
- `max`
- `integer`
- `decimal`
- `positive`
- `negative`
- `multipleOf`
- `between`

String rules do not perform this numeric conversion. For example, `numeric` validates string content using its own string pattern.

---

## Zero

`0` is considered a non-empty value.

Therefore:

```ts
{ type: "required" }
```

accepts `0`.

Numeric rules then apply their own semantics:

- `positive` rejects `0`.
- `negative` rejects `0`.
- `integer` accepts `0`.
- `min` and `max` compare `0` against their configured bounds.

---

## Boolean Values

`false` is considered a non-empty value by `required`.

Therefore:

```ts
{ type: "required" }
```

accepts:

```ts
false
```

Comparison rules use strict equality semantics and do not automatically coerce boolean values into numbers or strings.

---

## Non-Finite Numbers

Numeric rules that convert field values through `Number(...)` require the resulting value to be finite.

Values such as:

```ts
NaN
Infinity
-Infinity
```

therefore do not produce ordinary numeric validation failures for rules that reject non-finite converted values.

This behavior is separate from rule configuration.

Configuration values for numeric rules are validated by the executor before the rule is executed.

---

## Arrays and Objects

The executor does not globally reject arrays or objects.

Each rule handles these values according to its own implementation.

For example:

- `required` accepts non-empty arrays.
- String rules generally skip non-string values.
- Numeric rules attempt `Number(...)` conversion where applicable.

Consumers should therefore not assume that `valueTypes` prevents a rule from receiving another JavaScript value type.

---

## Configuration Errors

A configuration error means that the validation rule itself is incorrectly configured.

Configuration validation occurs before the rule validates the field value.

Configuration errors use the following general structure:

```ts
{
  rule: "...",
  code: "invalidConfiguration",
  message: "...",
  metadata: {
    ...
  }
}
```

Configuration errors are different from ordinary value validation failures.

For example, this is an invalid `min` configuration:

```ts
{
  type: "min",
  value: "abc"
}
```

The problem is with the rule configuration itself, not with the field value.

---

## Missing Configuration Values

Rules that require a configuration value must receive `rule.value`.

When the required value is missing, the executor reports:

```ts
{
  property: "value",
  reason: "missing"
}
```

The corresponding error uses:

```ts
code: "invalidConfiguration"
```

The rule is not executed against the field value when its required configuration is missing.

---

## Invalid Configuration Types

When a rule receives a configuration value of the wrong type, the configuration error identifies the expected and actual types.

Example metadata:

```ts
{
  property: "value",
  reason: "invalidType",
  expectedType: "...",
  actualType: "..."
}
```

For example, numeric configuration rules require an actual JavaScript `number`, not a numeric string.

```ts
{
  type: "min",
  value: "18"
}
```

is therefore an invalid configuration.

---

## Invalid Configuration Values

Some configuration values have the correct JavaScript type but are still invalid.

For numeric configuration, values must be finite where the rule requires a finite number.

An invalid configuration value uses:

```ts
{
  property: "value",
  reason: "invalidValue"
}
```

---

## `multipleOf: 0`

The `multipleOf` rule requires a finite, non-zero configuration value.

Therefore:

```ts
{
  type: "multipleOf",
  value: 0
}
```

produces an `invalidConfiguration` error with:

```ts
{
  property: "value",
  reason: "invalidValue"
}
```

---

## `equals` and `notEquals` Configuration

The `equals` and `notEquals` rules require a configuration value of one of these types:

```text
string
number
boolean
```

For these two rules, the executor checks the JavaScript type of the configuration value.

Unlike the numeric configuration rules, the executor does not additionally require a numeric `equals` or `notEquals` configuration to be finite.

---

## Contradictory `min` and `max`

When enabled `min` and `max` rules are both present with valid finite numeric configurations, the executor checks whether their bounds are contradictory.

A contradiction occurs when:

```text
min > max
```

For example:

```ts
rules: [
  { type: "min", value: 10 },
  { type: "max", value: 5 }
]
```

produces a configuration error with:

```text
Minimum and maximum validation rules are contradictory.
```

The error uses:

```ts
code: "invalidConfiguration"
```

and includes range metadata:

```ts
{
  property: "value",
  reason: "invalidRange",
  lowerBound: 10,
  upperBound: 5
}
```

Disabled `min` or `max` rules do not participate in this contradiction check.

The contradiction is checked when execution reaches an enabled `min` or `max` rule.

In `allErrors` mode, execution can continue after this configuration error.

In `firstError` mode, execution stops when this is the first emitted error.

---

## Invalid `between` Configuration

The `between` rule requires exactly two finite numeric values.

The lower bound must appear first:

```ts
{
  type: "between",
  value: [18, 65]
}
```

This is valid.

A reversed range is invalid:

```ts
{
  type: "between",
  value: [65, 18]
}
```

The configuration error uses:

```ts
code: "invalidConfiguration"
```

with:

```ts
{
  property: "value",
  reason: "invalidRange",
  lowerBound: 65,
  upperBound: 18
}
```

The configuration must therefore be:

```text
[number, number]
```

with both numbers finite and the lower bound less than or equal to the upper bound.

This configuration error is different from an ordinary `between` validation failure, where the configuration is valid but the field value falls outside the configured range.

---

## Invalid Regular Expressions

The `pattern` rule requires a string configuration.

A syntactically malformed regular expression is detected when the rule executes.

For example, an invalid pattern produces:

```ts
{
  code: "invalidPattern"
}
```

with the message:

```text
The validation pattern is invalid.
```

This is distinct from `invalidConfiguration`.

The configuration can have the correct JavaScript type (`string`) while still containing an invalid regular expression.

---

## Unknown Rules

Runtime validation input can contain a rule identifier that is not registered.

When this happens, the executor returns an `unknownRule` error instead of silently ignoring the rule.

The error has the following structure:

```ts
{
  rule: rule.type,
  code: "unknownRule",
  message: `Unknown validation rule: ${String(rule.type)}.`,
  field,
  path,
  metadata: {
    ruleType: rule.type
  }
}
```

`field` and `path` are included when they are available from the validation context.

### TypeScript Rule Identifiers

The public `ValidationRuleType` union currently contains the built-in rule identifiers.

It does not include arbitrary custom strings.

However, runtime input can still contain an unknown identifier, for example when validation configuration originates from an external source.

The runtime registry therefore determines whether a rule is actually registered.

---

## Value Validation Errors

A value validation error occurs when the rule configuration is valid but the field value does not satisfy the rule.

Examples include:

```text
required
minLength
maxLength
min
max
email
pattern
between
equals
```

A typical value validation error is:

```ts
{
  rule: "minLength",
  code: "minLength",
  message: "Value must contain at least 5 characters.",
  metadata: {
    minLength: 5,
    actualLength: 3
  }
}
```

The exact error code, message, and metadata depend on the rule.

See [Rules](rules.md) for the complete rule-by-rule reference.

---

## Error Ordering

Validation errors preserve execution order.

In `allErrors` mode, errors are returned in the order in which they are emitted.

For example:

```ts
rules: [
  { type: "minLength", value: 5 },
  { type: "maxLength", value: 2 }
]
```

If both rules emit errors, the resulting errors are ordered as:

```text
minLength
maxLength
```

In `firstError` mode, validation stops after the first emitted error.

Configuration errors and unknown-rule errors therefore participate in the same execution ordering as ordinary validation errors.

See [Execution](execution.md) for more information about execution modes and rule ordering.

---

## Schema-Level Errors

When `validateSchema` is used, each field receives its own `ValidationResult`.

The schema result also contains a flattened `errors` array.

```ts
interface ValidationSchemaResult {
  valid: boolean;
  fields: Record<string, ValidationResult>;
  errors: ValidationError[];
}
```

Fields are processed in `schema.fields` object-entry order.

Their errors are appended to the schema-level `errors` array in the same field execution order.

For example:

```ts
const result = validateSchema(schema, values, registry);
```

provides both:

```ts
result.fields.username.errors
```

and:

```ts
result.errors
```

The first provides errors for a specific field, while the second provides the flattened schema-level error collection.

---

## Error Model Summary

FlowForge validation errors can be grouped into the following categories:

| Category | Code / Behavior | Meaning |
| --- | --- | --- |
| Value error | Rule-specific code | The field value failed a valid rule |
| Configuration error | `invalidConfiguration` | The rule configuration is invalid |
| Invalid pattern | `invalidPattern` | A configured regular expression is malformed |
| Unknown rule | `unknownRule` | The rule identifier is not registered |

All errors use the common `ValidationError` structure:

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

---

## Related Documentation

- [Validation Overview](/docs/validation) — Introduction to the FlowForge Validation system.
- [Core Concepts](/docs/validation/concepts) — Understand schemas, rules, configuration, and validation results.
- [Schema](/docs/validation/schema) — Define validation schemas, fields, rules, and execution modes.
- [Execution](/docs/validation/execution) — Understand validation flow, execution modes, rule ordering, and error handling.
- [Rules](/docs/validation/rules) — Reference all built-in validation rules and their behavior.
- [API Reference](/docs/validation/api) — Reference the public validation API, registry, and validation types.
- [Examples](/docs/validation/examples) — Explore practical examples of field, schema, and rule validation.