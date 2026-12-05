# Schema Specification

A `Schema` (`FormSchema`) defines a form's layout grid, child nodes, validation rules, dependency conditions, and submission settings as structured data. In the public `@/engine/form` entry point, the schema type is exported as `Schema` (aliased from `FormSchema`).

Use schemas when form structure is driven by configuration, metadata, or dynamic form builders. For direct JSX authoring with compound `Form.*` controls, see [Direct JSX Form Guide](./jsx.md).

---

## Root `Schema` (`FormSchema`)

The root schema object configures the top-level grid container, form-level submission and serialization defaults, and the tree of `children` nodes:

```typescript
export interface Schema {
  id?: string;
  title?: string;
  description?: string;
  submitService?: string;
  submitParam?: Record<string, unknown>;
  serializationMode?: "auto" | "json" | "formData";
  clearOnHide?: boolean;
  layout?: LayoutContainerConfig;
  children: SchemaNode[];
}
```

### Root Properties Explained

The root `Schema` properties control top-level metadata, layout defaults, and form execution behavior:

* **`id`, `title`, `description`**: Optional form identifier (`id` is used as the resolved form ID when present) and optional heading/description rendered above the schema body
* **`layout`**: Configures the root grid (`columns`, `gap`, `bordered`, `className`, `style`), defaulting to 12 columns
* **`children`**: Array of `FieldSchemaNode`, `LayoutSchemaNode`, and `SectionSchemaNode` items rendered in order
* **`submitService`, `submitParam`, `serializationMode`, `clearOnHide`**: Schema-level submission and visibility defaults that `<Form>` uses when explicit `<Form>` props are not provided

[Open Schema View in Playground](/playground/form-engine?focusId=demo-json-mode&innerFocusId=schema-view-form)

---

## Schema Node Types

Every node in a `Schema` can include `id`, `colSpan`, `rowSpan`, and `condition` (`BaseSchemaNode`), and is discriminated by `type`.

### 1. `FieldSchemaNode` (`type: "field"`)

Binds a named field to a component resolved from `FormComponentRegistry`:

```typescript
export interface FieldSchemaNode {
  type: "field";
  name: string;
  component: string;
  label?: string;
  helperText?: string;
  tooltip?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: unknown;
  rules?: ValidationRule[];
  fullWidth?: boolean;
  clearOnHide?: boolean;
  className?: string;
  props?: Record<string, unknown>;
}
```

Field nodes configure individual controls bound to `FormStore`:

* **`name` and `component`**: `name` identifies the field in `FormStore`; `component` looks up the registered adapter (such as `"input"`, `"input-type"`, `"textarea"`, `"select"`, `"checkbox"`, `"switch"`, `"radio"`, `"group-input"`, or a custom component key)
* **`defaultValue`, `rules`, `required`, `disabled`, `clearOnHide`**: Configure initial fallback, validation rules, required state, disabled state, and per-field `clearOnHide` behavior
* **`props`**: Passes component-specific props (such as `options` on a select or `type` on `input-type`) to the rendered control

### 2. `LayoutSchemaNode` (`type: "layout"`)

Creates a nested grid container inside a schema with its own `layout` (`columns`, `gap`, `bordered`, `className`, `style`), `clearOnHide`, and `children`.

### 3. `SectionSchemaNode` (`type: "section"`)

Groups child nodes under an optional `title` and `description`, with optional `collapsible` drawer rendering (`defaultOpen`), `clearOnHide`, and `children`.

---

## Complete Realistic Schema Example

This example models a multi-region engineering onboarding form using a declarative `Schema`. It combines a root 12-column grid with `clearOnHide` and `submitParam`, a nested 2-column sub-grid (`layout` node) for contact details, a cascading `select` (`filterOptions` tied to `country`), and a collapsible `section` node (`collapsible: true`, `defaultOpen: true`) for optional workspace preferences.

```tsx
import {
  Form,
  type Schema,
} from "@/engine/form";

const regionHubOptions: Record<
  string,
  Array<{ value: string; label: string }>
> = {
  de: [
    {
      value: "hamburg-platform",
      label: "Hamburg - Platform Engineering",
    },
    {
      value: "berlin-core",
      label: "Berlin - Core Architecture",
    },
  ],
  us: [
    {
      value: "nyc-enterprise",
      label: "New York - Enterprise Solutions",
    },
    {
      value: "sf-runtime",
      label: "San Francisco - Runtime Systems",
    },
  ],
};

const onboardingSchema: Schema = {
  id: "engineering-onboarding-schema",
  title: "Engineering Workspace Onboarding",
  description:
    "Configure identity, regional hub routing with cascading options, and collapsible workspace preferences.",
  clearOnHide: true,
  serializationMode: "auto",
  submitParam: {
    onboardingFlow: "engineering-self-serve",
  },
  layout: {
    columns: 12,
    gap: "md",
  },
  children: [
    {
      type: "layout",
      id: "identity-grid",
      colSpan: {
        base: 12,
        lg: 6,
      },
      layout: {
        columns: 2,
        gap: "sm",
        bordered: true,
      },
      children: [
        {
          type: "field",
          name: "fullName",
          component: "input",
          label: "Full Name",
          placeholder: "Enter full name",
          required: true,
          colSpan: 1,
          rules: [
            {
              type: "minLength",
              value: 3,
              message: "Full name must be at least 3 characters.",
            },
          ],
        },
        {
          type: "field",
          name: "workEmail",
          component: "input-type",
          label: "Work Email",
          placeholder: "name@company.de",
          required: true,
          colSpan: 1,
          rules: [
            {
              type: "email",
              message: "Enter a valid work email address.",
            },
          ],
          props: {
            type: "email",
          },
        },
        {
          type: "field",
          name: "country",
          component: "select",
          label: "Country",
          required: true,
          defaultValue: "de",
          colSpan: 1,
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
        {
          type: "field",
          name: "hub",
          component: "select",
          label: "Regional Hub",
          required: true,
          colSpan: 1,
          props: {
            options: regionHubOptions.de,
            placeholder: "Select hub...",
          },
          condition: [
            {
              type: "filterOptions",
              parentField: "country",
              optionsMap: regionHubOptions,
              resetOnChange: true,
            },
          ],
        },
      ],
    },
    {
      type: "section",
      id: "workspace-preferences-section",
      title: "Workspace Preferences",
      description:
        "Collapsing this drawer keeps entered preference values intact.",
      collapsible: true,
      defaultOpen: true,
      colSpan: {
        base: 12,
        lg: 6,
      },
      children: [
        {
          type: "field",
          name: "hybridEnabled",
          component: "switch",
          label: "Enable Hybrid Work Schedule",
          defaultValue: true,
          colSpan: 12,
        },
        {
          type: "field",
          name: "confirmPolicy",
          component: "checkbox",
          label: "Confirm internal security and code review guidelines",
          required: true,
          colSpan: 12,
        },
      ],
    },
  ],
};

const schemaInitialValues = {
  fullName: "Elahe Shoja",
  country: "de",
  hub: "hamburg-platform",
  hybridEnabled: true,
  confirmPolicy: false,
};

export function EngineeringOnboardingSchemaForm() {
  const handleSubmit = (
    context: {
      formId: string;
      submitParam?: Record<string, unknown>;
      submittedValues?: unknown;
    },
    values: Record<string, unknown>
  ) => {
    console.log("Form ID:", context.formId);
    console.log("Submit param:", context.submitParam);
    console.log("Submitted payload:", values);
  };

  return (
    <Form initialValues="{schemaInitialValues}" onSubmit="{handleSubmit}" schema="{onboardingSchema}" validationMode="onBlur"/>
  );
}
```

[Open Schema View in Playground](/playground/form-engine?focusId=demo-json-mode&innerFocusId=schema-view-form)

---

## Schema Normalization, Rendering & Edge Cases

`normalizeSchema` prepares a `Schema` for rendering by assigning automatic node IDs when `id` is omitted, resolving `defaultValue` on `field` nodes from the registry adapter's `defaultValue` (or `""` when omitted) when `fieldNode.defaultValue` is `undefined`, and recursively traversing nested `layout` and `section` nodes. `SchemaNodeRenderer` then wraps nodes that declare `condition` in `FormCondition`, binds `field` nodes with `fullWidth` defaulting to `true`, cascades `SectionProvider` visibility and `clearOnHide` context across containers, and wraps nodes in `Layout.Item` when `colSpan` or `rowSpan` is defined.

Important edge cases to keep in mind when authoring schemas include:

* **Unregistered `component` Keys**: If `component` is not registered in the active `FormComponentRegistry` (or passed via `<Form components={...} />`), the field node cannot render a control
* **Fallback Defaults During Normalization**: `normalizeSchema` fills `defaultValue` from the registry adapter's `defaultValue`—or `""` when omitted—if `fieldNode.defaultValue` is `undefined`

---

## Related Pages

* [Form Engine Overview](./overview.md)
* [Architecture & Design Decisions](./architecture.md)
* [Core Concepts & Store Mechanics](./concepts.md)
* [Direct JSX Form Guide](./jsx.md)
* [Nested Layouts & Responsive Grid Composition](./layout.md)
* [Form Engine Validation](./validation.md)
* [Reactive Dependencies & Conditional Logic](./dependencies.md)
* [Component & Service Registries](./registries.md)
* [Submission Pipeline, Action Bar & Serialization](./submission.md)
* [API Reference](./api.md)
* [Practical Examples](./examples.md)