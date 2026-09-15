# Validation Rules

FlowForge Validation provides a set of built-in validation rules for common field validation scenarios.

Each rule is identified by its `type` and can optionally define configuration through `value`, a custom `message`, and an `enabled` flag.

Rules are executed through the validation engine in their declaration order.

---

## Rule Structure

A validation rule has the following structure:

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

The built-in rule types are:

- `required`
- `minLength`
- `maxLength`
- `min`
- `max`
- `pattern`
- `email`
- `contains`
- `notContains`
- `startsWith`
- `endsWith`
- `alpha`
- `numeric`
- `alphaNumeric`
- `trimmed`
- `length`
- `integer`
- `decimal`
- `positive`
- `negative`
- `multipleOf`
- `between`
- `equals`
- `notEquals`

### `value`

Provides configuration for rules that require a value.

For example:

```ts
{
  type: "minLength",
  value: 8
}
```

Rules that require configuration are validated by the executor before their validation logic runs.

### `message`

Provides an optional custom error message.

If `message` is not provided, the rule uses its built-in default message.

Example:

```ts
{
  type: "required",
  message: "Please enter your name."
}
```

### `enabled`

Controls whether the rule participates in validation.

A rule with:

```ts
enabled: false
```

is skipped and does not produce an error.

---

# Required

The `required` rule requires a value to be provided.

```ts
{
  type: "required"
}
```

## Behavior

The rule considers the following values empty:

- `null`
- `undefined`
- `""`
- whitespace-only strings
- empty arrays

The following values are considered non-empty:

- `0`
- `false`
- non-empty strings
- non-empty arrays
- objects
- other non-empty values

Example:

```ts
{
  type: "required"
}
```

The value:

```ts
""
```

produces a validation error.

The value:

```ts
0
```

passes the rule.

## Default Error

```text
This field is required.
```

## Error Code

```text
required
```

---

# Minimum Length

The `minLength` rule requires a string to contain at least the specified number of characters.

```ts
{
  type: "minLength",
  value: 8
}
```

## Configuration

The configuration value must be a finite number.

```ts
{
  type: "minLength",
  value: 8
}
```

## Behavior

The rule:

- evaluates string values
- uses JavaScript string `length`
- skips `null`, `undefined`, and `""`
- skips non-string values

Example:

```ts
{
  type: "minLength",
  value: 8
}
```

The value:

```text
password
```

passes because its length is `8`.

The value:

```text
hello
```

fails because its length is less than `8`.

## Default Error

```text
Value must contain at least 8 characters.
```

The configured value is included in the message.

## Error Code

```text
minLength
```

## Error Metadata

A failed validation includes:

```ts
{
  minLength: 8,
  actualLength: 5
}
```

---

# Maximum Length

The `maxLength` rule requires a string to contain no more than the specified number of characters.

```ts
{
  type: "maxLength",
  value: 20
}
```

## Configuration

The configuration value must be a finite number.

## Behavior

The rule:

- evaluates string values
- uses JavaScript string `length`
- skips `null`, `undefined`, and `""`
- skips non-string values

## Default Error

```text
Value must contain no more than 20 characters.
```

## Error Code

```text
maxLength
```

## Error Metadata

A failed validation includes:

```ts
{
  maxLength: 20,
  actualLength: 25
}
```

---

# Minimum

The `min` rule requires a numeric value to be greater than or equal to the configured minimum.

```ts
{
  type: "min",
  value: 18
}
```

## Configuration

The configuration value must be a finite number.

```ts
{
  type: "min",
  value: 18
}
```

## Behavior

The field value is converted using `Number(...)`.

This means numeric strings can also be evaluated.

For example:

```text
"25"
```

is evaluated as:

```text
25
```

The comparison is inclusive:

```text
value >= min
```

Empty values (`null`, `undefined`, and `""`) are skipped.

## Default Error

```text
Value must be greater than or equal to 18.
```

## Error Code

```text
min
```

## Error Metadata

A failed validation includes:

```ts
{
  min: 18,
  actualValue: 12
}
```

## Contradictory Bounds

When both enabled `min` and `max` rules are present and:

```text
min > max
```

the executor reports a configuration error.

For example:

```ts
[
  { type: "min", value: 10 },
  { type: "max", value: 5 }
]
```

produces:

```text
Minimum and maximum validation rules are contradictory.
```

with:

```text
code: invalidConfiguration
reason: invalidRange
```

---

# Maximum

The `max` rule requires a numeric value to be less than or equal to the configured maximum.

```ts
{
  type: "max",
  value: 100
}
```

## Configuration

The configuration value must be a finite number.

## Behavior

The field value is converted using `Number(...)`.

Numeric strings can therefore be evaluated.

The comparison is inclusive:

```text
value <= max
```

Empty values are skipped.

## Default Error

```text
Value must be less than or equal to 100.
```

## Error Code

```text
max
```

## Error Metadata

A failed validation includes:

```ts
{
  max: 100,
  actualValue: 120
}
```

See [Minimum](#minimum) for contradictory `min`/`max` configuration behavior.

---

# Pattern

The `pattern` rule requires a string to match a regular expression.

```ts
{
  type: "pattern",
  value: "^[A-Z]+$"
}
```

## Configuration

The configuration value must be a string.

The string is passed to JavaScript `RegExp`:

```ts
new RegExp(rule.value)
```

## Behavior

The rule:

- evaluates string values
- skips `null`, `undefined`, and `""`
- skips non-string values
- evaluates the configured regular expression

An invalid regular expression produces a configuration-related validation error from the rule itself.

## Invalid Pattern

For example:

```ts
{
  type: "pattern",
  value: "["
}
```

produces:

```text
The validation pattern is invalid.
```

with:

```text
code: invalidPattern
```

## Default Value Error

```text
Value has an invalid format.
```

## Error Code

```text
pattern
```

## Error Metadata

A failed pattern validation includes:

```ts
{
  pattern: "^[A-Z]+$"
}
```

---

# Email

The `email` rule validates a string as an email address.

```ts
{
  type: "email"
}
```

## Behavior

The rule:

- evaluates string values
- skips `null`
- skips `undefined`
- skips non-string values
- skips empty strings
- skips whitespace-only strings
- validates the original string without trimming it first

The validation uses the following pattern:

```text
^[^\s@]+@[^\s@]+\.[^\s@]+$
```

The rule therefore expects a basic email structure containing:

- text before `@`
- `@`
- text after `@`
- `.`
- text after the final dot

## Default Error

```text
Please enter a valid email address.
```

## Error Code

```text
email
```

---

# Contains

The `contains` rule requires a string to contain the specified text.

```ts
{
  type: "contains",
  value: "@"
}
```

## Configuration

The configuration value must be a string.

## Behavior

The comparison is case-sensitive and uses:

```ts
value.includes(expected)
```

Empty values and non-string values are skipped.

## Default Error

```text
Value must contain "@".
```

## Error Code

```text
contains
```

## Error Metadata

A failed validation includes:

```ts
{
  expected: "@"
}
```

---

# Does Not Contain

The `notContains` rule requires a string not to contain the specified text.

```ts
{
  type: "notContains",
  value: "admin"
}
```

## Configuration

The configuration value must be a string.

## Behavior

The comparison is case-sensitive.

The rule passes when the configured text is not present in the value.

## Default Error

```text
Value must not contain "admin".
```

## Error Code

```text
notContains
```

## Error Metadata

A failed validation includes:

```ts
{
  forbidden: "admin"
}
```

---

# Starts With

The `startsWith` rule requires a string to start with the specified text.

```ts
{
  type: "startsWith",
  value: "https://"
}
```

## Configuration

The configuration value must be a string.

## Behavior

The comparison is case-sensitive and uses:

```ts
value.startsWith(expected)
```

## Default Error

```text
Value must start with "https://".
```

## Error Code

```text
startsWith
```

## Error Metadata

A failed validation includes:

```ts
{
  expected: "https://"
}
```

---

# Ends With

The `endsWith` rule requires a string to end with the specified text.

```ts
{
  type: "endsWith",
  value: ".com"
}
```

## Configuration

The configuration value must be a string.

## Behavior

The comparison is case-sensitive and uses:

```ts
value.endsWith(expected)
```

## Default Error

```text
Value must end with ".com".
```

## Error Code

```text
endsWith
```

## Error Metadata

A failed validation includes:

```ts
{
  expected: ".com"
}
```

---

# Alphabetic

The `alpha` rule requires a string to contain alphabetic characters only.

```ts
{
  type: "alpha"
}
```

## Behavior

The rule uses:

```regex
^[A-Za-z]+$
```

Only ASCII English letters are accepted.

Examples:

```text
John       → valid
JohnDoe    → valid
John123    → invalid
John Doe   → invalid
é          → invalid
```

Empty values and non-string values are skipped.

## Default Error

```text
Value must contain alphabetic characters only.
```

## Error Code

```text
alpha
```

---

# Numeric

The `numeric` rule requires a string to contain numeric characters only.

```ts
{
  type: "numeric"
}
```

## Behavior

The rule uses:

```regex
^\d+$
```

Only ASCII digits are accepted.

Examples:

```text
12345  → valid
00123  → valid
12.5   → invalid
-12    → invalid
+12    → invalid
12 34  → invalid
```

The rule is defined for string values. Non-string values are skipped.

Empty values are skipped.

## Default Error

```text
Value must contain numeric characters only.
```

## Error Code

```text
numeric
```

---

# Alphanumeric

The `alphaNumeric` rule requires a string to contain letters and numbers only.

```ts
{
  type: "alphaNumeric"
}
```

## Behavior

The rule uses:

```regex
^[A-Za-z0-9]+$
```

Only ASCII letters and digits are accepted.

Examples:

```text
User123  → valid
ABC      → valid
123      → valid
User 123 → invalid
User-123 → invalid
```

Empty values and non-string values are skipped.

## Default Error

```text
Value must contain letters and numbers only.
```

## Error Code

```text
alphaNumeric
```

---

# Trimmed

The `trimmed` rule requires a string not to contain leading or trailing whitespace.

```ts
{
  type: "trimmed"
}
```

## Behavior

The rule compares the original value with:

```ts
value.trim()
```

For example:

```text
"hello"      → valid
" hello"     → invalid
"hello "     → invalid
" hello "    → invalid
```

Whitespace-only values are treated as empty and skipped by this rule.

## Default Error

```text
Value must not contain leading or trailing whitespace.
```

## Error Code

```text
trimmed
```

---

# Exact Length

The `length` rule requires a string to have exactly the specified number of characters.

```ts
{
  type: "length",
  value: 6
}
```

## Configuration

The configuration value must be a finite number.

## Behavior

The rule compares the JavaScript string `length` directly.

Empty values and non-string values are skipped.

## Default Error

```text
Value must contain exactly 6 characters.
```

## Error Code

```text
length
```

## Error Metadata

A failed validation includes:

```ts
{
  expectedLength: 6,
  actualLength: 4
}
```

---

# Integer

The `integer` rule requires a numeric value to be an integer.

```ts
{
  type: "integer"
}
```

## Behavior

The field value is converted using:

```ts
Number(value)
```

Finite numeric values are then checked using:

```ts
Number.isInteger(value)
```

Numeric strings can therefore be evaluated.

Examples:

```text
10      → valid
-10     → valid
10.5    → invalid
"10"    → valid
"10.5"  → invalid
```

Empty values are skipped.

## Default Error

```text
Value must be an integer.
```

## Error Code

```text
integer
```

## Error Metadata

A failed validation includes:

```ts
{
  actualValue: 10.5
}
```

---

# Decimal

The `decimal` rule requires a numeric value to contain a decimal part.

```ts
{
  type: "decimal"
}
```

## Behavior

The field value is converted using:

```ts
Number(value)
```

The resulting finite number must not be an integer.

Examples:

```text
10.5    → valid
-10.5   → valid
10      → invalid
"10.5"  → valid
"10"    → invalid
```

Empty values are skipped.

## Default Error

```text
Value must be a decimal.
```

## Error Code

```text
decimal
```

## Error Metadata

A failed validation includes:

```ts
{
  actualValue: 10
}
```

---

# Positive

The `positive` rule requires a numeric value to be greater than zero.

```ts
{
  type: "positive"
}
```

## Behavior

The field value is converted using:

```ts
Number(value)
```

The value must satisfy:

```text
value > 0
```

Examples:

```text
10     → valid
0      → invalid
-10    → invalid
"10"   → valid
```

Empty values are skipped.

## Default Error

```text
Value must be greater than zero.
```

## Error Code

```text
positive
```

## Error Metadata

A failed validation includes:

```ts
{
  actualValue: 0
}
```

---

# Negative

The `negative` rule requires a numeric value to be less than zero.

```ts
{
  type: "negative"
}
```

## Behavior

The field value is converted using:

```ts
Number(value)
```

The value must satisfy:

```text
value < 0
```

Examples:

```text
-10    → valid
0      → invalid
10     → invalid
"-10"  → valid
```

Empty values are skipped.

## Default Error

```text
Value must be less than zero.
```

## Error Code

```text
negative
```

## Error Metadata

A failed validation includes:

```ts
{
  actualValue: 0
}
```

---

# Multiple Of

The `multipleOf` rule requires a numeric value to be a multiple of the specified number.

```ts
{
  type: "multipleOf",
  value: 5
}
```

## Configuration

The configuration value must be:

- a finite number
- non-zero

For example:

```ts
{
  type: "multipleOf",
  value: 0
}
```

is an invalid configuration.

## Behavior

The field value is converted using `Number(...)`.

The rule checks:

```ts
value % multiple === 0
```

Examples:

```text
10 with multiple 5 → valid
12 with multiple 5 → invalid
```

Empty values are skipped.

## Default Error

```text
Value must be a multiple of 5.
```

## Error Code

```text
multipleOf
```

## Error Metadata

A failed validation includes:

```ts
{
  multiple: 5,
  actualValue: 12
}
```

---

# Between

The `between` rule requires a numeric value to be within an inclusive range.

```ts
{
  type: "between",
  value: [10, 20]
}
```

## Configuration

The configuration must be an array containing exactly two finite numbers:

```ts
[minimum, maximum]
```

For example:

```ts
{
  type: "between",
  value: [10, 20]
}
```

is valid configuration.

The following configurations are invalid:

```ts
value: [10]
```

```ts
value: [10, 20, 30]
```

```ts
value: ["10", "20"]
```

```ts
value: [10, Infinity]
```

The lower bound must not be greater than the upper bound.

Therefore:

```ts
value: [20, 10]
```

is an invalid configuration.

## Behavior

The field value is converted using `Number(...)`.

The comparison is inclusive:

```text
value >= minimum
value <= maximum
```

Therefore:

```text
10 with [10, 20] → valid
15 with [10, 20] → valid
20 with [10, 20] → valid
21 with [10, 20] → invalid
```

Empty values are skipped.

## Default Error

```text
Value must be between 10 and 20.
```

## Error Code

```text
between
```

## Error Metadata

A failed validation includes:

```ts
{
  min: 10,
  max: 20,
  actualValue: 25
}
```

---

# Equals

The `equals` rule requires the value to strictly equal the configured value.

```ts
{
  type: "equals",
  value: "active"
}
```

## Configuration

The configuration value must be a non-null:

- string
- number
- boolean

The comparison uses strict equality:

```ts
value === rule.value
```

No type coercion is performed.

For example:

```text
1 === "1" → false
```

## Behavior

Empty values (`null`, `undefined`, and `""`) are skipped.

## Default Error

```text
Value must equal the specified value.
```

## Error Code

```text
equals
```

## Error Metadata

A failed validation includes:

```ts
{
  expected: "active",
  actualValue: "inactive"
}
```

---

# Does Not Equal

The `notEquals` rule requires the value not to strictly equal the configured value.

```ts
{
  type: "notEquals",
  value: "blocked"
}
```

## Configuration

The configuration value must be a non-null:

- string
- number
- boolean

The comparison uses strict inequality:

```ts
value !== rule.value
```

No type coercion is performed.

## Behavior

Empty values (`null`, `undefined`, and `""`) are skipped.

## Default Error

```text
Value must not equal the specified value.
```

## Error Code

```text
notEquals
```

## Error Metadata

A failed validation includes:

```ts
{
  forbidden: "blocked",
  actualValue: "blocked"
}
```

---

# Rule Configuration Errors

Rules that require configuration are checked by the validation executor before their validation logic runs.

A missing configuration value produces:

```text
code: invalidConfiguration
```

with metadata such as:

```ts
{
  property: "value",
  reason: "missing"
}
```

For example:

```ts
{
  type: "minLength"
}
```

produces a configuration error because `minLength` requires a value.

Invalid configuration types also produce:

```text
code: invalidConfiguration
```

with metadata describing the expected and actual types.

---

# Unknown Rules

Validation rules are resolved through the active `ValidationRuleRegistry`.

If a rule type is not registered, the executor produces an `unknownRule` error.

For example:

```ts
{
  type: "customRule"
}
```

when `customRule` is not registered produces:

```text
Unknown validation rule: customRule.
```

with:

```text
code: unknownRule
```

and metadata:

```ts
{
  ruleType: "customRule"
}
```

In `allErrors` mode, validation continues after an unknown-rule error.

In `firstError` mode, validation stops after the error is emitted.

---

# Execution Behavior

Rules are executed in the order in which they are declared.

For example:

```ts
rules: [
  { type: "required" },
  { type: "minLength", value: 8 },
  { type: "email" }
]
```

The execution order is:

```text
required
   ↓
minLength
   ↓
email
```

Disabled rules are skipped.

## `allErrors`

In `allErrors` mode, validation continues after an error and collects subsequent errors.

## `firstError`

In `firstError` mode, validation stops after the first emitted error.

The first error can be:

- configuration error
- unknown-rule error
- contradictory `min`/`max` configuration error
- value validation error

See [Execution](/docs/validation/execution) for the complete execution pipeline.

---

# Built-in Rule Reference

| Rule | Configuration | Main Behavior |
|---|---|---|
| `required` | None | Requires a non-empty value |
| `minLength` | Number | Minimum string length |
| `maxLength` | Number | Maximum string length |
| `min` | Number | Minimum numeric value |
| `max` | Number | Maximum numeric value |
| `pattern` | String | Matches a regular expression |
| `email` | None | Validates basic email format |
| `contains` | String | Requires specified text |
| `notContains` | String | Rejects specified text |
| `startsWith` | String | Requires specified prefix |
| `endsWith` | String | Requires specified suffix |
| `alpha` | None | ASCII alphabetic characters only |
| `numeric` | None | ASCII numeric characters only |
| `alphaNumeric` | None | ASCII letters and digits only |
| `trimmed` | None | Rejects leading/trailing whitespace |
| `length` | Number | Exact string length |
| `integer` | None | Requires an integer numeric value |
| `decimal` | None | Requires a non-integer numeric value |
| `positive` | None | Requires a value greater than zero |
| `negative` | None | Requires a value less than zero |
| `multipleOf` | Number | Requires a numeric multiple |
| `between` | Two-number array | Inclusive numeric range |
| `equals` | String/Number/Boolean | Strict equality |
| `notEquals` | String/Number/Boolean | Strict inequality |

---

# Related Documentation

- [Validation Overview](/docs/validation) — Introduction to FlowForge Validation.
- [Core Concepts](/docs/validation/concepts) — Understand the main validation concepts.
- [Schema](/docs/validation/schema) — Define validation schemas and field configurations.
- [Execution](/docs/validation/execution) — Understand validation flow and execution modes.
- [Errors](/docs/validation/errors) — Understand validation errors and configuration errors.
- [API Reference](/docs/validation/api) — Reference the public validation API.
- [Examples](/docs/validation/examples) — Explore practical validation scenarios.