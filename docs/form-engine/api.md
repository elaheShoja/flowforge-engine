# API Reference

This reference documents the public API exposed by the Form Engine (`Form` and `Schema` from `@/engine/form`), `<Form>` configuration props, compound `Form.*` controls and `Form.createField`, and the boundary between developer-facing APIs and encapsulated internal mechanics managed automatically by the engine.

---

## Officially Supported Public API (`@/engine/form`)

Application developers interact with the Form Engine through its public entry point (`@/engine/form`). The engine handles store creation, provider wiring, schema rendering, reactive dependency evaluation, validation orchestration, payload serialization, and submission execution automatically behind this surface.

* **`Form`**: The primary form component (`<Form>`) and compound namespace exposing built-in connected controls (such as `Form.Input`, `Form.InputType`, `Form.Textarea`, `Form.Select`, `Form.Checkbox`, `Form.Radio`, `Form.Switch`, and `Form.GroupInput`), grid layout (`Form.Layout`), and custom field binding (`Form.createField`).
* **`Schema`**: The TypeScript schema type (`FormSchema`) for defining declarative form structures, layout nodes, field rules, dependency conditions, and submission settings.

```tsx
import {
  Form,
  type Schema,
} from "@/engine/form";
```

---

## `<Form>` Configuration Props

`<Form>` accepts declarative `schema` or direct JSX `children`, along with props for initial data, validation behavior, action bar controls, component/service overrides, and submission lifecycle hooks:

```tsx
import {
  Form,
  type Schema,
} from "@/engine/form";
import type { ComponentProps } from "react";

type DemoFormProps = ComponentProps<typeof Form>;

const demoSchema: Schema = {
  id: "api-reference-form",
  layout: {
    columns: 12,
    gap: "md",
  },
  children: [
    {
      type: "field",
      name: "title",
      component: "input",
      label: "Title",
      required: true,
      colSpan: 12,
    },
  ],
};

const demoInitialValues = {
  title: "Initial Record",
};

const demoSubmitParam = {
  source: "api-reference",
};

const demoButtons = [
  "reset",
  "submit",
];

export function FormPropsReferenceExample() {
  const handleBeforeSubmit: NonNullable<DemoFormProps["beforeSubmit"]> = (
    context,
    values
  ) => values;

  const handleSubmit: NonNullable<DemoFormProps["onSubmit"]> = (
    context,
    payload
  ) => {
    console.log("Submitted:", payload);
  };

  const handleSubmitSuccess: NonNullable<DemoFormProps["onSubmitSuccess"]> = (
    context,
    result
  ) => {
    console.log("Success:", result);
  };

  const handleSubmitError: NonNullable<DemoFormProps["onSubmitError"]> = (
    context,
    error
  ) => {
    console.error("Error:", error);
  };

  return (
    <Form
      beforeSubmit={handleBeforeSubmit}
      buttons={demoButtons}
      clearOnHide={true}
      disabled={false}
      enableReinitialize={false}
      formId="api-reference-form"
      initialValues={demoInitialValues}
      onSubmit={handleSubmit}
      onSubmitError={handleSubmitError}
      onSubmitSuccess={handleSubmitSuccess}
      schema={demoSchema}
      serializationMode="auto"
      submitParam={demoSubmitParam}
      validationMode="onBlur"
    />
  );
}
```

### Supported `<Form>` Props

* **Form Structure & Data**: `schema` (`Schema`), `children` (`ReactNode`), `initialValues` (`Record<string, unknown>`), `enableReinitialize` (`boolean`), `clearOnHide` (`boolean`), `formId` (`string`), `disabled` (`boolean`)
* **Validation**: `validationMode` (`"onChange" | "onBlur" | "onSubmit"`), `validationSchema` (`ValidationSchema`)
* **Submission & Payload Behavior**: `submitService` (`string`), `submitParam` (`Record<string, unknown>`), `serializationMode` (`"auto" | "json" | "formData"`), `beforeSubmit`, `onSubmit`, `onSubmitSuccess`, `onSubmitError`
* **Customizations & Actions**: `components` (map of custom field components for schema usage), `services` / `serviceRegistry` (named submission handlers), `buttons`, `customButtons`, `stickyButtons`, `actionBar`

---

## Compound Controls & `Form.createField`

When authoring forms directly in JSX, developers compose fields and layout containers from `Form`. The built-in controls listed below are examples of supported controls—not a fixed or exhaustive list—and developers can extend available controls by creating and registering custom components via `Form.createField` or `<Form components={...} />`:

* **Example Built-In Connected Form Controls**: `Form.Input`, `Form.InputType`, `Form.Textarea`, `Form.Select`, `Form.Checkbox`, `Form.Radio`, `Form.Switch`, and `Form.GroupInput` (alongside other supported controls)
* **Grid Layout Container**: `Form.Layout` (arranges child controls and layout items inside a grid container)
* **`Form.createField(Component, options)`**: Adapts a custom React component so `<Form>` manages its field value, validation error, disabled/required state, and change/blur lifecycle automatically without manual store wiring

---

## Internal & Encapsulated Mechanics (Managed by the Form Engine)

The following subsystems and mechanisms are internal implementation details of the Form Engine—not officially supported consumer APIs. They are created, coordinated, and maintained automatically by `<Form>`, and developers should not instantiate, configure, or depend on their internal import paths directly:

* **Form Store & State Tracking**: Internal field registration, per-field subscriptions, initial value resolution, validity checks, and form/field lifecycle state (`dirty`, `touched`, `validating`, `isValid`, `isSubmitting`, `isSubmitSuccessful`, `submitCount`) are managed internally by the engine's store implementation.
* **Context Providers & Action Bar**: Internal context providers and action bar orchestration propagate form context, container visibility (`clearOnHide` / `parentVisible`), and action button states automatically inside `<Form>`.
* **Schema Normalization & Node Rendering**: Schema normalization, default value resolution, grid item wrapping, and recursive node rendering run automatically when a `Schema` is supplied to `<Form>`.
* **Dependency Evaluation & Graph**: Condition predicates, visibility/disabled state updates, and cascading option filtering are evaluated internally by the engine rather than wired manually by application consumers.
* **Submission Pipeline, Serialization & Registries**: Pre-submit validation, `beforeSubmit` hooks, `json` / `formData` / `auto` payload serialization, component adapter lookup, and service handler dispatch are executed automatically by the engine's submission and registry internals.

---

## Related Pages

* [Form Engine Overview](./overview.md)
* [Architecture & Design Decisions](./architecture.md)
* [Core Concepts & Store Mechanics](./concepts.md)
* [Direct JSX Form Guide](./jsx.md)
* [Schema Specification](./schema.md)
* [Nested Layouts & Responsive Grid Composition](./layout.md)
* [Form Engine Validation](./validation.md)
* [Reactive Dependencies & Conditional Logic](./dependencies.md)
* [Component & Service Registries](./registries.md)
* [Submission Pipeline, Action Bar & Serialization](./submission.md)
* [Practical Examples](./examples.md)