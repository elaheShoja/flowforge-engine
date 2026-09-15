# Validation Examples

This page provides practical examples for using the FlowForge Validation API.

The examples cover individual value validation, field validation, schema validation, execution modes, disabled rules, custom messages, validation context, built-in rules, configuration errors, and rule registry operations.

The examples use the built-in `validationRegistry` unless otherwise specified.

---

## Validate a Single Value

The `validate` function can validate a value directly against an ordered list of rules.

```ts
import {
  validate,
  validationRegistry,
} from "@/engine/validation";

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

For the value `"ab"`, the `required` rule passes and the `minLength` rule fails.

The result contains:

```ts
{
  valid: false,
  errors: [
    {
      rule: "minLength",
      code: "minLength",
      message: "Value must contain at least 3 characters.",
      field: "username",
      path: "username",
      metadata: {
        minLength: 3,
        actualLength: 2
      }
    }
  ]
}
```

---

## Validate a Field

For form-oriented validation, `validateField` accepts a field name, its value, and a field configuration.

```ts
import {
  validateField,
  validationRegistry,
} from "@/engine/validation";

const result = validateField(
  "username",
  "el",
  {
    rules: [
      { type: "required" },
      { type: "minLength", value: 3 },
    ],
  },
  validationRegistry
);
```

The result is a `ValidationResult`:

```ts
{
  valid: false,
  errors: [...]
}
```

The field name is automatically included in the validation context as both `field` and `path`.

---

## Validate a Valid Field

A field passes validation when all active rules pass.

```ts
const result = validateField(
  "username",
  "elahe",
  {
    rules: [
      { type: "required" },
      { type: "minLength", value: 3 },
      { type: "maxLength", value: 20 },
    ],
  },
  validationRegistry
);
```

The result is:

```ts
{
  valid: true,
  errors: []
}
```

---

## Multiple Rules

A field can contain multiple validation rules.

```ts
const result = validateField(
  "username",
  "ab",
  {
    rules: [
      { type: "required" },
      { type: "minLength", value: 5 },
      { type: "alpha" },
    ],
  },
  validationRegistry
);
```

With the default `allErrors` mode:

- `required` passes.
- `minLength` fails.
- `alpha` passes.

Therefore only the `minLength` error is returned.

---

## `allErrors` Mode

`allErrors` is the default execution mode.

It continues after errors and preserves errors in the order in which they are emitted.

```ts
const result = validateField(
  "username",
  "ab",
  {
    rules: [
      { type: "minLength", value: 5 },
      { type: "maxLength", value: 1 },
    ],
    mode: "allErrors",
  },
  validationRegistry
);
```

Both rules fail.

The errors are returned in rule declaration order:

```text
minLength
maxLength
```

This makes the returned error order deterministic.

---

## `firstError` Mode

`firstError` stops validation after the first emitted error.

```ts
const result = validateField(
  "username",
  "ab",
  {
    rules: [
      { type: "minLength", value: 5 },
      { type: "maxLength", value: 1 },
    ],
    mode: "firstError",
  },
  validationRegistry
);
```

Only the first emitted error is returned:

```text
minLength
```

The `maxLength` rule is not executed after the first error.

---

## Schema-Level Execution Mode

A schema can define a default execution mode:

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

Fields without their own `mode` use the schema mode.

In this example, `username` uses `firstError`.

---

## Field Mode Overrides Schema Mode

A field can override the schema execution mode.

```ts
const schema: ValidationSchema = {
  mode: "firstError",

  fields: {
    username: {
      mode: "allErrors",
      rules: [
        { type: "required" },
        { type: "minLength", value: 3 },
      ],
    },
  },
};
```

Here:

- The schema default is `firstError`.
- `username` explicitly uses `allErrors`.
- The field-level mode takes precedence over the schema-level mode.

The precedence is:

```text
Field mode
    ↓
Schema mode
    ↓
allErrors
```

---

## Disabled Rules

A rule can be disabled with:

```ts
enabled: false
```

Disabled rules do not participate in validation.

```ts
const result = validateField(
  "username",
  "ab",
  {
    rules: [
      { type: "required" },
      {
        type: "minLength",
        value: 5,
        enabled: false,
      },
    ],
  },
  validationRegistry
);
```

The `minLength` rule is skipped.

Since `required` passes, the field is valid:

```ts
{
  valid: true,
  errors: []
}
```

---

## Disabled Field

A complete field configuration can also be disabled.

```ts
const result = validateField(
  "username",
  "",
  {
    enabled: false,
    rules: [
      { type: "required" },
      { type: "minLength", value: 3 },
    ],
  },
  validationRegistry
);
```

When the field is disabled, validation returns a valid result immediately:

```ts
{
  valid: true,
  errors: []
}
```

The configured rules are not executed.

---

## Custom Error Messages

A validation rule can provide a custom `message`.

```ts
const result = validateField(
  "username",
  "ab",
  {
    rules: [
      {
        type: "minLength",
        value: 3,
        message: "Username must contain at least 3 characters.",
      },
    ],
  },
  validationRegistry
);
```

When the rule produces a validation error, the configured message can be used instead of the rule's default message.

This allows consumers to provide application-specific validation text without changing the rule definition.

---

## Validate a Complete Schema

`validateSchema` validates all configured fields.

```ts
import {
  validateSchema,
  validationRegistry,
} from "@/engine/validation";

const schema: ValidationSchema = {
  fields: {
    username: {
      rules: [
        { type: "required" },
        { type: "minLength", value: 3 },
      ],
    },

    email: {
      rules: [
        { type: "required" },
        { type: "email" },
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
  email: "invalid-email",
  age: 25,
};

const result = validateSchema(
  schema,
  values,
  validationRegistry
);
```

The schema result contains:

```ts
{
  valid: false,

  fields: {
    username: {
      valid: true,
      errors: []
    },

    email: {
      valid: false,
      errors: [...]
    },

    age: {
      valid: true,
      errors: []
    }
  },

  errors: [...]
}
```

The `errors` property contains the field errors flattened into one array.

---

## Accessing Field Results

After schema validation, individual field results can be accessed through `fields`.

```ts
const result = validateSchema(
  schema,
  values,
  validationRegistry
);

const emailResult = result.fields.email;

if (!emailResult.valid) {
  console.log(emailResult.errors);
}
```

This allows consumers to connect validation errors to individual form fields.

---

## Accessing Flattened Schema Errors

The schema-level `errors` array contains all emitted field errors.

```ts
const result = validateSchema(
  schema,
  values,
  validationRegistry
);

for (const error of result.errors) {
  console.log(error.field, error.message);
}
```

The errors are appended according to the order in which fields are processed.

---

## Passing Complete Values to a Field

`validateField` accepts an optional `values` object.

```ts
const values = {
  username: "elahe",
  email: "elahe@example.com",
};

const result = validateField(
  "email",
  values.email,
  {
    rules: [
      { type: "required" },
      { type: "email" },
    ],
  },
  validationRegistry,
  values
);
```

The complete values object becomes available through:

```ts
context.values
```

This allows rule implementations to access broader form data when their implementation requires it.

---

## Numeric Validation

Numeric rules can evaluate numeric strings because the relevant numeric rules convert field values using `Number(...)`.

```ts
const result = validateField(
  "age",
  "25",
  {
    rules: [
      { type: "min", value: 18 },
      { type: "max", value: 65 },
      { type: "integer" },
    ],
  },
  validationRegistry
);
```

The value `"25"` can satisfy these rules because it is converted to the number `25`.

This behavior applies to the numeric rules that perform numeric conversion, including:

```text
min
max
integer
decimal
positive
negative
multipleOf
between
```

---

## String Validation

String rules operate on string values.

```ts
const result = validateField(
  "username",
  "Elahe",
  {
    rules: [
      { type: "required" },
      { type: "alpha" },
      { type: "minLength", value: 3 },
    ],
  },
  validationRegistry
);
```

The value passes all three rules.

---

## Email Validation

The built-in `email` rule can be combined with `required`.

```ts
const result = validateField(
  "email",
  "elahe@example.com",
  {
    rules: [
      { type: "required" },
      { type: "email" },
    ],
  },
  validationRegistry
);
```

For an invalid non-empty email string:

```ts
const result = validateField(
  "email",
  "invalid-email",
  {
    rules: [
      { type: "required" },
      { type: "email" },
    ],
  },
  validationRegistry
);
```

The `email` rule produces an email validation error.

---

## Range Validation

The `between` rule requires exactly two finite numeric configuration values and includes both boundaries.

```ts
const result = validateField(
  "age",
  30,
  {
    rules: [
      {
        type: "between",
        value: [18, 65],
      },
    ],
  },
  validationRegistry
);
```

The value `30` passes because it is within the inclusive range.

The boundary values also pass:

```text
18
65
```

A value outside the range fails.

The configuration must contain the lower bound first:

```ts
value: [18, 65]
```

A reversed range such as:

```ts
value: [65, 18]
```

produces an `invalidConfiguration` error.

---

## Strict Equality

The `equals` rule uses strict equality and does not perform type coercion.

```ts
const result = validateField(
  "status",
  "active",
  {
    rules: [
      {
        type: "equals",
        value: "active",
      },
    ],
  },
  validationRegistry
);
```

A numeric value and numeric string are not considered equal:

```ts
1 === "1"
```

This expression evaluates to:

```ts
false
```

The `notEquals` rule uses the corresponding strict inequality semantics.

---

## Configuration Error

Invalid rule configuration produces a configuration error instead of an ordinary value validation error.

For example:

```ts
const result = validateField(
  "age",
  20,
  {
    rules: [
      {
        type: "min",
        value: "invalid",
      },
    ],
  },
  validationRegistry
);
```

The `min` configuration is invalid because it requires a finite JavaScript number.

The result contains an `invalidConfiguration` error.

See [Errors](/docs/validation/errors) for the configuration error model.

---

## Contradictory `min` and `max`

A contradictory range is a configuration problem.

```ts
const result = validateField(
  "age",
  20,
  {
    rules: [
      { type: "min", value: 50 },
      { type: "max", value: 10 },
    ],
  },
  validationRegistry
);
```

Because:

```text
50 > 10
```

the configuration is contradictory.

The executor reports an `invalidConfiguration` error:

```text
Minimum and maximum validation rules are contradictory.
```

In `firstError` mode, this can stop execution immediately.

In `allErrors` mode, validation can continue according to the normal execution flow.

---

## Unknown Rule

Runtime configuration can contain a rule identifier that is not registered.

When the executor encounters an unknown rule, it returns an `unknownRule` error.

Because `ValidationRuleType` is currently a closed TypeScript union, a runtime-only unknown identifier normally requires data from an external or otherwise untyped source.

For example, conceptually:

```ts
const runtimeRule = {
  type: "someUnknownRule",
};

const result = validate(
  {
    value: "test",
    field: "name",
    path: "name",
  },
  [runtimeRule as ValidationRule],
  validationRegistry
);
```

The runtime result contains:

```text
code: "unknownRule"
```

with metadata identifying the unknown rule type.

This prevents unknown rules from being silently ignored.

---

## Registering a Rule Definition

A validation rule definition can be registered with a `ValidationRuleRegistry`.

The current `ValidationRuleType` is a closed TypeScript union containing the built-in identifiers. Therefore, a genuinely new rule identifier is not directly accepted by the current public type definition.

An integration that intentionally extends the type system can provide its own type-level strategy.

For example, the registry itself can register a definition using an appropriate type-level extension:

```ts
const registry = new ValidationRuleRegistry();

registry.register({
  type: "customRule" as ValidationRuleType,
  label: "Custom Rule",
  description: "Example custom validation rule.",
  validate: (context, rule) => {
    return null;
  },
});
```

The important distinction is:

- The runtime registry stores rule definitions by their `type`.
- The current public TypeScript API restricts `type` to `ValidationRuleType`.
- Consumers need a type-level extension strategy to introduce genuinely new rule identifiers safely.

For most use cases, replacing or configuring an existing built-in rule type is simpler than introducing a new identifier.

---

## Replacing a Registered Rule

Registering another definition with an existing rule type replaces the current definition.

For example:

```ts
const registry = new ValidationRuleRegistry();

registry.register({
  type: "required",
  label: "Custom Required",
  description: "Replacement required rule.",
  validate: (context, rule) => {
    return null;
  },
});
```

The registry now resolves the newly registered definition for `required`.

This behavior allows consumers to customize an existing rule implementation when needed.

---

## Getting a Registered Rule

A rule definition can be retrieved from the registry:

```ts
const rule = validationRegistry.get("email");

if (rule) {
  console.log(rule.label);
}
```

If no matching definition exists, `get` returns `undefined`.

---

## Checking Rule Registration

The registry can also be queried with `has`:

```ts
if (validationRegistry.has("email")) {
  console.log("Email validation is available.");
}
```

This can be useful when consumers need to check registry capabilities before configuring validation.

---

## Listing Registered Rules

All registered definitions can be retrieved with:

```ts
const rules = validationRegistry.getAll();
```

The returned array contains the current registry definitions.

This can be useful for consumers building rule-selection or configuration interfaces.

---

## Removing a Rule

A registered rule can be removed:

```ts
const removed = validationRegistry.unregister("email");
```

The return value indicates whether a matching rule was removed.

After removal, attempting to execute a rule with that type can result in an `unknownRule` error.

---

## Clearing a Registry

A registry can be cleared completely:

```ts
validationRegistry.clear();
```

After clearing, previously registered rules are no longer available in that registry.

Consumers that need an isolated configuration can create and populate their own `ValidationRuleRegistry`.

---

## Combining Rules in a Form

A typical form can define separate validation rules for each field.

```ts
const schema: ValidationSchema = {
  fields: {
    firstName: {
      rules: [
        { type: "required" },
        { type: "alpha" },
      ],
    },

    email: {
      rules: [
        { type: "required" },
        { type: "email" },
      ],
    },

    age: {
      rules: [
        { type: "required" },
        { type: "integer" },
        { type: "between", value: [18, 65] },
      ],
    },

    username: {
      rules: [
        { type: "required" },
        { type: "trimmed" },
        { type: "minLength", value: 3 },
        { type: "maxLength", value: 30 },
      ],
    },
  },
};

const values = {
  firstName: "Elahe",
  email: "elahe@example.com",
  age: 30,
  username: "elahe",
};

const result = validateSchema(
  schema,
  values,
  validationRegistry
);
```

The resulting schema object can then be used by the consuming application to determine whether the form values are valid.

---

## Using Validation Results in Application State

FlowForge Validation returns validation data rather than directly manipulating UI state.

For example:

```ts
const result = validateSchema(
  schema,
  values,
  validationRegistry
);

if (!result.valid) {
  // Map result.fields to application or form state.
}
```

The validation package does not automatically update React component state or form error props.

The consuming application decides how validation results should be presented.

---

## Recommended Validation Flow

A typical application-level flow is:

```text
1. Define validation schema
2. Collect current field values
3. Call validateSchema
4. Inspect result.valid
5. Read result.fields for field-level errors
6. Read result.errors for the flattened error collection
7. Map errors to the application's form state or UI
```

For single-field validation, the corresponding flow is:

```text
1. Define field rules
2. Read the current field value
3. Call validateField
4. Inspect result.valid
5. Use result.errors for field-level feedback
```

---

## Related Documentation

- [Validation Overview](/docs/validation) — Introduction to the FlowForge Validation system.
- [Core Concepts](/docs/validation/concepts) — Understand schemas, rules, configuration, and validation results.
- [Schema](/docs/validation/schema) — Define validation schemas, fields, rules, and execution modes.
- [Execution](/docs/validation/execution) — Understand validation flow, execution modes, rule ordering, and error handling.
- [Rules](/docs/validation/rules) — Reference all built-in validation rules and their behavior.
- [Errors](/docs/validation/errors) — Understand validation errors, configuration errors, and value handling.
- [API Reference](/docs/validation/api) — Reference the public validation API, registry, types, and built-in rules.