# Form Engine Overview

The FlowForge Form Engine provides a unified form architecture for React and TypeScript applications where field state, validation, conditional visibility, and submission flow are coordinated by a central `FormStore`. Instead of scattering field state and submission logic across ad hoc `useState` hooks, `<Form>` centralizes field registration, validation rules, visibility and clearing cascades, and payload serialization consistently.

---

## Why Use the Form Engine

Forms in enterprise and business applications often require multi-column responsive layouts, nested containers, collapsible sections, dependent fields, cascading select options, custom controls, validation rules, and controlled submission payloads. When each form wires its own state and submission handling independently, behavior drifts across screens and unnecessary re-renders become harder to control.

The Form Engine manages field state inside `FormStore` and delegates validation to `@/engine/validation`, while keeping UI controls and transport services decoupled. Its public entry point (`@/engine/form`) exports `Form` (with compound sub-components and `Form.createField`) and the `Schema` type.

[Open Form Engine Demo in Playground](/playground/form-engine)

---

## Dual Authoring Model: Direct JSX vs. Schema

The Form Engine supports two ways to define a form using the same underlying `FormStore`, validation system, `clearOnHide` cascade, and submission pipeline:

* **Direct JSX Composition (`jsx.md`)**: Compose `<Form>` with compound controls (`Form.Input`, `Form.InputType`, `Form.Textarea`, `Form.Select`, `Form.Checkbox`, `Form.Radio`, `Form.Switch`, `Form.GroupInput`), `<Form.Layout>`, and `Form.createField` directly inside React components. This approach is ideal when form layout, custom widgets, or conditional rendering benefit from TypeScript JSX authoring.
* **Declarative Schema Configuration (`schema.md`)**: Pass a `Schema` object to `<Form schema={...} />` (or use `FormRenderer` from `@/engine/form/schema`) to render fields, nested layouts, and sections from structured metadata. This approach fits configuration-driven, persisted, or dynamically generated forms.

[Open Schema View in Playground](/playground/form-engine?focusId=demo-json-mode&innerFocusId=schema-view-form)

[Open JSX View in Playground](/playground/form-engine?focusId=demo-jsx-mode&innerFocusId=jsx-composition-form)

---

## Ecosystem Alignment

The Form Engine aligns with the rest of FlowForge rather than duplicating existing engine layers:

* **Shared Validation Engine (`@/engine/validation`)**: Field rules (`required`, `rules`), form-level `validationSchema`, and `validationMode` (`"onChange" | "onBlur" | "onSubmit"`) delegate rule evaluation to `@/engine/validation` and `validationRegistry`. See [Validation Overview](/docs/validation) and [Form Engine Validation](./validation.md) for full details.
* **Field Wrapper & Control Integration**: Connected controls render through FlowForge's underlying form controls and field wrappers so labels, helper text, required indicators, and validation messages work consistently.
* **Grid & Layout Containers**: Layouts use FlowForge's grid system (`Form.Layout` on `Form`, and `Layout` / `Layout.Item` in `@/engine/components`), allowing controls to fill their allocated grid tracks cleanly.
* **Component & Service Registries**: Schema component resolution and named service dispatch are managed through `FormComponentRegistry` and `FormServiceRegistry`.

---

## Quick Start Examples

### Direct JSX Form

Use Direct JSX when building a form directly with `<Form>` and compound `Form.*` controls:

```tsx
import { Form } from "@/engine/form";

const initialValues = {
  fullName: "Elahe Shoja",
  country: "de",
  agreed: false,
};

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

export function QuickJsxForm() {
  const handleSubmit = (
    context: { action: string },
    values: Record<string, unknown>
  ) => {
    console.log("Submitted values:", values);
    console.log("Action:", context.action);
  };

  return (
    <Form initialValues="{initialValues}" onSubmit="{handleSubmit}">
      <Form.Layout columns="{12}" gap="md">
        <Form.Input label="Full Name" name="fullName" required/>
        <Form.Select label="Country" name="country" options="{countryOptions}"/>
        <Form.Checkbox label="I accept the terms" name="agreed" required/>
      </Form.Layout>
    </Form>
  );
}
```

### Declarative Schema Form

Use a `Schema` when defining form layout, field rules, and conditions declaratively:

```tsx
import {
  Form,
  type Schema,
} from "@/engine/form";

const quickSchema: Schema = {
  layout: {
    columns: 12,
    gap: "md",
  },
  children: [
    {
      type: "field",
      name: "fullName",
      component: "input",
      label: "Full Name",
      required: true,
      colSpan: {
        base: 12,
        md: 6,
      },
    },
    {
      type: "field",
      name: "country",
      component: "select",
      label: "Country",
      colSpan: {
        base: 12,
        md: 6,
      },
      props: {
        options: [
          {
            value: "de",
            label: "Germany",
          },
          {
            value: "us",
            label: "United States",
          },
        ],
      },
    },
  ],
};

const schemaInitialValues = {
  country: "de",
};

export function QuickSchemaForm() {
  const handleSubmit = (
    context: { submittedValues?: unknown },
    values: Record<string, unknown>
  ) => {
    console.log("Submitted schema values:", values);
    console.log("Submitted values in context:", context.submittedValues);
  };

  return (
    <Form initialValues="{schemaInitialValues}" onSubmit="{handleSubmit}" schema="{quickSchema}"/>
  );
}
```

---

## Related Pages

* [Architecture & Design Decisions](./architecture.md)
* [Core Concepts & Store Mechanics](./concepts.md)
* [Direct JSX Form Guide](./jsx.md)
* [Schema Specification](./schema.md)
* [Nested Layouts & Responsive Grid Composition](./layout.md)
* [Form Engine Validation](./validation.md)
* [Reactive Dependencies & Conditional Logic](./dependencies.md)
* [Component & Service Registries](./registries.md)
* [Submission Pipeline, Action Bar & Serialization](./submission.md)
* [API Reference](./api.md)
* [Practical Examples](./examples.md)
* [Validation Overview](/docs/validation)