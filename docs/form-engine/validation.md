# Form Engine Validation

The Form Engine delegates rule evaluation and schema validation to `@/engine/validation` and `validationRegistry` rather than re-implementing rule logic inside form controls or `FormStore`[cite: 3, 5]. This keeps rule definitions and error semantics consistent across standalone validation calls, JSX forms, and schema-driven forms[cite: 3, 5].

---

## Validation Delegation Architecture

In the Form Engine, `<Form>` and `FormStore` coordinate *when* validation runs, *which* values and rules are evaluated, and *how* field errors and form validity (`isValid`) are reflected in store state, while `@/engine/validation` executes the rules[cite: 5].

* **Field-Level Configuration**: Connected controls and schema field nodes pass `required` and `rules` into `useField` / `FormStore.registerField`[cite: 5]. When `required` is set on a field and no rule with `type: "required"` is already present, `useField` prepends `{ type: "required" }` to the merged rule list[cite: 5]. `Form.Checkbox` additionally prepends `{ type: "equals", value: true, message: "This field is required." }` when `required` is true[cite: 5].
* **Form-Level Schema Configuration**: `<Form validationSchema={...}>` accepts a `ValidationSchema` from `@/engine/validation` and evaluates field and schema rules during validity checks and form validation[cite: 5].
* **Effective Visibility Filtering**: `FormStore` evaluates rules only for fields where `field.effectiveVisible` is `true`; hidden fields are skipped during field and form validation[cite: 5].

For complete details on the standalone validation engine, rule definitions, error models, and registries, see the dedicated Validation documentation:

* [Validation Overview](/docs/validation)
* [Validation Core Concepts](/docs/validation/concepts)
* [Validation Schema](/docs/validation/schema)
* [Validation Execution](/docs/validation/execution)
* [Validation Rules](/docs/validation/rules)
* [Validation Errors](/docs/validation/errors)
* [Validation API Reference](/docs/validation/api)
* [Validation Examples](/docs/validation/examples)

[Open Validation Showcase in Playground](/playground/form-engine?focusId=demo-validation&innerFocusId=validation-essential-form)

---

## Validation Modes & Trigger Timing

`<Form>` accepts `validationMode?: "onChange" | "onBlur" | "onSubmit"`, defaulting to `"onBlur"`[cite: 5]. Validation runs at distinct moments depending on the configured mode and interaction:

* **On Value Change (`setFieldValue`)**: When `shouldValidate` is `true`, `FormStore` triggers `validateField(name)` if `validationMode === "onChange"`, or if `validationMode === "onBlur"` and the field has already been marked `touched`[cite: 5].
* **On Blur (`setFieldTouched`)**: When a field blurs, `onBlur` calls `field.setTouched(true, true)`. When `shouldValidate` is `true` and `validationMode === "onBlur"`, `FormStore` runs `validateField(name)`[cite: 5]. Controls that select or toggle directly without a text-blur step (`Form.Select`, `Form.Checkbox`, and custom widgets registered via `<Form components={...} />`) set `touchOnChange: true` so changing the value marks the field `touched` and triggers validation immediately[cite: 5].
* **On Form Submission (`validateForm`)**: Before `executeSubmitPipeline` dispatches `beforeSubmit`, `submitService`, or `onSubmit`, it calls `store.validateForm()`. `validateForm()` marks all visible fields as `touched = true`, validates each visible field's `rules` and `validationSchema.fields[name]`, and runs `executeValidateSchema(validationSchema, ...)` when `validationSchema` is provided[cite: 5]. If any check fails, submission stops immediately[cite: 5].

### Edge Case: Synchronous Validity (`isValid`) vs. Displayed Errors

`FormStore.getState()` runs a synchronous `checkFormValidity(values)` pass across all `effectiveVisible` fields using `executeValidateField` and `executeValidateSchema`[cite: 5]. `FormActionBar` uses `formState.isValid` to disable primary commit buttons (`submit`, `save`, `send`) when the form is invalid, even before a user blurs an untouched required field[cite: 5]. Meanwhile, individual field error messages appear on a field once `field.error` is populated by validation (such as on blur, change in `onChange` mode, or submit)[cite: 5].

---

## Supported Validation Rules & Mechanisms

The Form Engine supports any rule registered in `validationRegistry` from `@/engine/validation`[cite: 5]. Built-in rules in `@/engine/validation` cover:

* **Presence & Whitespace**: `required`, `trimmed`[cite: 5]
* **String Length & Content**: `minLength`, `maxLength`, `length`, `pattern`, `contains`, `notContains`, `startsWith`, `endsWith`, `alpha`, `numeric`, `alphaNumeric`, `email`[cite: 5]
* **Numeric & Range Checks**: `min`, `max`, `integer`, `decimal`, `positive`, `negative`, `multipleOf`, `between`[cite: 5]
* **Equality**: `equals`, `notEquals`[cite: 5]

[Open Supported Validation Rules List in Playground](/playground/form-engine?focusId=demo-validation&innerFocusId=validation-supported-list)

### Example: JSX Form with Field Rules and `validationMode`

```tsx
import { Form } from "@/engine/form";

const registrationInitialValues = {
  username: "",
  email: "",
};

const usernameRules = [
  {
    type: "trimmed" as const,
    message: "Username cannot have leading or trailing spaces.",
  },
  {
    type: "minLength" as const,
    value: 3,
    message: "Username must be at least 3 characters.",
  },
];

const emailRules = [
  {
    type: "email" as const,
    message: "Please enter a valid email address.",
  },
];

export function ValidatedAccountForm() {
  const handleSubmit = (
    context: { formId: string },
    values: Record<string, unknown>
  ) => {
    console.log("Valid submission from:", context.formId);
    console.log("Values:", values);
  };

  return (
    <Form initialValues="{registrationInitialValues}" onSubmit="{handleSubmit}" validationMode="onBlur">
      <Form.Layout columns="{12}" gap="md">
        <Form.Input label="Username" name="username" placeholder="Enter username" required rules="{usernameRules}"/>
        <Form.InputType label="Email Address" name="email" placeholder="name@domain.com" required rules="{emailRules}" type="email"/>
      </Form.Layout>
    </Form>
  );
}
```

### Example: Schema Form with Multiple Built-In Rules

```tsx
import {
  Form,
  type Schema,
} from "@/engine/form";

const accountPolicySchema: Schema = {
  id: "account-policy-schema",
  layout: {
    columns: 12,
    gap: "md",
  },
  children: [
    {
      type: "field",
      name: "score",
      component: "input",
      label: "Allocation Score (10 - 100)",
      required: true,
      colSpan: {
        base: 12,
        md: 6,
      },
      rules: [
        {
          type: "numeric",
        },
        {
          type: "integer",
        },
        {
          type: "between",
          value: [10, 100],
        },
      ],
    },
    {
      type: "field",
      name: "password",
      component: "input-type",
      label: "Password",
      required: true,
      colSpan: {
        base: 12,
        md: 6,
      },
      rules: [
        {
          type: "minLength",
          value: 8,
        },
        {
          type: "pattern",
          value: "^(?=.*[A-Z])(?=.*\\d).+$",
          message: "Must include at least one uppercase letter and one digit.",
        },
      ],
      props: {
        type: "password",
      },
    },
  ],
};

export function PolicyValidationExample() {
  const handleSubmit = (
    _context: unknown,
    values: Record<string, unknown>
  ) => {
    console.log("Validated policy values:", values);
  };

  return (
    <Form onSubmit="{handleSubmit}" schema="{accountPolicySchema}" validationMode="onChange"/>
  );
}
```

---

## Related Pages

* [Form Engine Overview](./overview.md)
* [Architecture & Design Decisions](./architecture.md)
* [Core Concepts & Store Mechanics](./concepts.md)
* [Direct JSX Form Guide](./jsx.md)
* [Schema Specification](./schema.md)
* [Nested Layouts & Responsive Grid Composition](./layout.md)
* [Reactive Dependencies & Conditional Logic](./dependencies.md)
* [Component & Service Registries](./registries.md)
* [Submission Pipeline, Action Bar & Serialization](./submission.md)
* [API Reference](./api.md)
* [Practical Examples](./examples.md)
* [Validation Overview](/docs/validation)
* [Validation Rules](/docs/validation/rules)
* [Validation Execution](/docs/validation/execution)