# Direct JSX Form Guide

Direct JSX composition lets you build forms directly in React using `<Form>` and its compound sub-components (`Form.Input`, `Form.InputType`, `Form.Textarea`, `Form.Select`, `Form.Checkbox`, `Form.Radio`, `Form.Switch`, `Form.GroupInput`, `Form.Layout`, and `Form.createField`).

Use this guide when authoring forms directly in JSX/TSX. For declarative `Schema` definitions, see [Schema Specification](./schema.md).

---

## Why Use Direct JSX Composition

Direct JSX composition is best when:

* You want full TypeScript type checking directly on `<Form>` props, compound controls (`Form.Input`, `Form.Select`, `Form.Checkbox`, etc.), and nested `<Form.Layout>` trees
* You want to compose custom React UI, conditional branches, or custom connected controls via `Form.createField` inside `<Form>`
* You want every field inside `<Form>` to register automatically with the enclosing `FormStore` without manually threading form values through parent state

[Open JSX View in Playground](/playground/form-engine?focusId=demo-jsx-mode&innerFocusId=jsx-composition-form)

---

## Basic Composition and Field Registration

Import `Form` from `@/engine/form` and place compound fields inside `<Form>`. Each connected control takes a `name` prop and registers with `FormStore` on mount, subscribing only to its own field state.

```tsx
import { Form } from "@/engine/form";

const profileInitialValues = {
  fullName: "Alex Mercer",
  country: "de",
  notifyTeam: true,
  agreed: false,
};

const fullNameRules = [
  {
    type: "minLength" as const,
    value: 3,
  },
];

const emailRules = [
  {
    type: "email" as const,
  },
];

const countryOptions = [
  {
    value: "de",
    label: "Germany",
  },
  {
    value: "us",
    label: "United States",
  },
];

export function ProfileJsxForm() {
  const handleSubmit = (
    context: { submittedValues?: unknown },
    values: Record<string, unknown>
  ) => {
    console.log("Submitted:", values);
    console.log("Context:", context.submittedValues);
  };

  return (
    <Form initialValues="{profileInitialValues}" onSubmit="{handleSubmit}" validationMode="onBlur">
      <Form.Layout columns="{12}" gap="md">
        <Form.Input label="Full Name" name="fullName" placeholder="Enter full name" required rules="{fullNameRules}"/>
        <Form.InputType label="Work Email" name="email" placeholder="alex@company.com" required rules="{emailRules}" type="email"/>
        <Form.Select label="Country" name="country" options="{countryOptions}" required/>
        <Form.Switch label="Notify Team on Save" name="notifyTeam"/>
        <Form.Checkbox label="Accept Terms" name="agreed" required/>
        <Form.Textarea label="Notes" name="notes" rows="{3}"/>
      </Form.Layout>
    </Form>
  );
}
```

### Edge Case: Rendering Outside `<Form>` or Duplicate Field Names

Compound controls (`Form.Input`, `Form.Select`, etc.) and `Form.createField` components require an enclosing `<Form>` provider (`FormContext`). Additionally, each field `name` inside a form should be unique so `FormStore` maps each field state and error to a single field entry.

---

## Nested Layouts in JSX

In Direct JSX forms, `<Form.Layout>` is attached on `Form`, and `Layout.Item` from `@/engine/components` can wrap items when specifying `colSpan`, `rowSpan`, or nested sub-grids.

```tsx
import { Layout } from "@/engine/components";
import { Form } from "@/engine/form";

const nestedInitialValues = {
  firstName: "Elahe",
  lastName: "Shoja",
};

const outerSpan = {
  base: 12,
  lg: 6,
};

export function NestedJsxLayoutExample() {
  return (
    <Form initialValues="{nestedInitialValues}">
      <Form.Layout columns="{12}" gap="md">
        <Layout.Item colSpan="{outerSpan}">
          <Form.Layout bordered columns="{2}" gap="sm">
            <Layout.Item colSpan="{1}">
              <Form.Input label="First Name" name="firstName" required/>
            </Layout.Item>
            <Layout.Item colSpan="{1}">
              <Form.Input label="Last Name" name="lastName" required/>
            </Layout.Item>
          </Form.Layout>
        </Layout.Item>
        <Layout.Item colSpan="{outerSpan}">
          <Form.Textarea label="Summary" name="summary" rows="{3}"/>
        </Layout.Item>
      </Form.Layout>
    </Form>
  );
}
```

For full layout details, see [Nested Layouts & Responsive Grid Composition](./layout.md).

[Open Nested Layout Composition in Playground](/playground/form-engine?focusId=demo-nested-layout&innerFocusId=nested-layout-grid-form)

---

## Custom Connected Fields with `Form.createField`

When a form requires a custom control—such as a star rating selector or custom input—use `Form.createField(Component, options)` to bind it to `FormStore`. The factory subscribes the component to `useField(name, ...)`, passes `value` (or a custom `valuePropName`), `error`, `disabled`, `required`, `onChange`, and `onBlur`, and skips rendering when `!field.visible`.

```tsx
import { Form } from "@/engine/form";

interface ScorePickerProps {
  value?: number;
  error?: string;
  disabled?: boolean;
  onChange?: (nextVal: number) => void;
}

function ScorePicker({
  value = 0,
  error,
  disabled,
  onChange,
}: ScorePickerProps) {
  return (
    <div>
      <button
        disabled={disabled}
        onClick={() => onChange?.(5)}
        type="button"
      >
        5 Stars
      </button>
      <span>{value}</span>
      {error && <span>{error}</span>}
    </div>
  );
}

const FormScorePicker = Form.createField(ScorePicker, {
  defaultValue: 0,
  valueExtractor: (val) => Number(val),
});

const scoreInitialValues = {
  score: 1,
};

export function RatingJsxForm() {
  const handleSubmit = (
    context: { submittedValues?: unknown },
    values: Record<string, unknown>
  ) => {
    console.log("Submitted score:", values.score);
    console.log("Submitted values:", context.submittedValues);
  };

  return (
    <Form initialValues="{scoreInitialValues}" onSubmit="{handleSubmit}">
      <FormScorePicker name="score"/>
    </Form>
  );
}
```

### Edge Case: `Form.Checkbox` Required Validation and `Form.Select` Modes

* Passing `required` to `Form.Checkbox` adds a rule requiring the boolean value to equal `true` with message `"This field is required."`
* `Form.Select` supports both single selection (`string`) and multi-selection (`multi: true`, `string[]`)

---

## Validation, Visibility, and Submission in JSX

* **Validation**: Fields validate according to `required`, `rules`, `validationSchema`, and `validationMode` (`"onChange" | "onBlur" | "onSubmit"`), running `store.validateForm()` before submission proceeds.
* **Visibility and `Collapse`**: Using `Collapse` or `CollapseGroup` from `@/engine/components` inside `<Form>` folds UI panels without clearing field values, whereas logical visibility and `SectionProvider` / `clearOnHide` govern whether hidden field values are cleared on visibility transitions.
* **Submission**: When valid, `executeSubmitPipeline` runs `beforeSubmit(context, values)` (if provided), serializes the payload, dispatches to `submitService` or `onSubmit(context, values)`, and invokes `onSubmitSuccess(context, result)` or `onSubmitError(context, error)`. Returning `false` or `null` from `beforeSubmit` cancels submission cleanly without invoking `onSubmitError`.

---

## Related Pages

* [Form Engine Overview](./overview.md)
* [Architecture & Design Decisions](./architecture.md)
* [Core Concepts & Store Mechanics](./concepts.md)
* [Schema Specification](./schema.md)
* [Nested Layouts & Responsive Grid Composition](./layout.md)
* [Form Engine Validation](./validation.md)
* [Reactive Dependencies & Conditional Logic](./dependencies.md)
* [Component & Service Registries](./registries.md)
* [Submission Pipeline, Action Bar & Serialization](./submission.md)
* [API Reference](./api.md)
* [Practical Examples](./examples.md)