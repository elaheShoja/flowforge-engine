# Component & Service Registries

The Form Engine decouples schema field components and named submission services from hardcoded implementation imports by routing lookups through `FormComponentRegistry` and `FormServiceRegistry`. This lets forms share defaults while allowing scoped overrides, custom widgets, and isolated testing setups.

---

## Public Surface vs. Internal Encapsulation

Understanding what is exposed at the root package versus what lives in internal sub-modules helps keep imports clear and boundaries intact:

* **Root Public Entry Point (`@/engine/form`)**: Exports `Form` (with compound sub-components such as `Form.Input`, `Form.Select`, `Form.Checkbox`, `Form.Radio`, `Form.Switch`, `Form.Textarea`, `Form.InputType`, `Form.GroupInput`, `Form.Layout`, and `Form.createField`) and the `Schema` type. Through `<Form components={...} />`, `services`, and `serviceRegistry` props, developers configure custom components and service handlers without manually wiring registry internals.
* **Sub-Module / Internal Implementation (`@/engine/form/registries` and `@/engine/form/submission`)**: `FormComponentRegistry`, `registerDefaultComponents`, `FormServiceRegistry`, and `executeSubmitPipeline` reside in the `registries` and `submission` sub-modules rather than the root `@/engine/form` barrel. They encapsulate key normalization, default adapter registration, and pipeline dispatch mechanics used by `<Form>` and `FormRenderer`.

---

## Component Registry (`FormComponentRegistry`)

`FormComponentRegistry` maps normalized string keys to `FormComponentAdapter` entries (`component`, `defaultValue`, `defaultProps`).

### Key Normalization and Validation Rules

* Keys are normalized via `name.toLowerCase().trim()`.
* Registering or looking up an empty or non-string `name` throws an `Error`, and passing a non-function `component` to `register` throws an `Error`.

### Example Built-In Components & Custom Registration (`registerDefaultComponents`)

When `registerDefaultComponents` seeds a registry (with `registerDefault: true` by default), it registers built-in FlowForge controls as a starting set—not a closed or exhaustive list:

* Examples of pre-registered controls include `input`, `input-type` / `inputtype`, `textarea`, `select`, `checkbox`, `radio`, `switch`, and `groupinput` / `group-input`, alongside other supported form components in the library.
* Developers can register additional custom components or override keys in a scoped registry via `<Form components={...} />`, where `<Form>` creates a registry seeded with default components and wraps each provided component via `createConnectedField(Component, { defaultValue: "", touchOnChange: true })`.

```tsx
import {
  Form,
  type Schema,
} from "@/engine/form";

interface TagBadgeInputProps {
  value?: string;
  onChange?: (val: string) => void;
  disabled?: boolean;
}

function TagBadgeInput({
  value = "",
  onChange,
  disabled,
}: TagBadgeInputProps) {
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    onChange?.(e.target.value);
  };

  return (
    <input
      disabled={disabled}
      onChange={handleInputChange}
      placeholder="e.g. architecture, erp"
      type="text"
      value={value}
    />
  );
}

const customComponentMap = {
  "tag-badge": TagBadgeInput,
};

const tagSchema: Schema = {
  id: "custom-registry-schema",
  layout: {
    columns: 12,
    gap: "md",
  },
  children: [
    {
      type: "field",
      name: "tags",
      component: "tag-badge",
      label: "System Tags",
      colSpan: 12,
    },
  ],
};

export function CustomComponentForm() {
  return (
    <Form components="{customComponentMap}" schema="{tagSchema}"/>
  );
}
```

---

## Service Registry (`FormServiceRegistry`)

`FormServiceRegistry` stores named submission handlers (`ServiceHandler`) keyed by normalized service names (`name.toLowerCase().trim()`). It provides `register(name, handler)`, `get(name)`, `has(name)`, `unregister(name)`, `getNames()`, and `clear()`.

* Registering an empty/non-string `name` or a non-function `handler` throws an `Error`.
* When `executeSubmitPipeline` runs with a `submitService` key, `<Form>` checks `services?.[submitService]` first and falls back to `serviceRegistry?.get(submitService)`. Note that `services[submitService]` is called as `(dispatchContext, serializedPayload)`, whereas a `FormServiceRegistry` handler is called as `(serializedPayload, dispatchContext)`.

For full details on payload serialization, `beforeSubmit`, `submitParam`, and `FormActionBar`, see [Submission Pipeline, Action Bar & Serialization](./submission.md).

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
* [Submission Pipeline, Action Bar & Serialization](./submission.md)
* [API Reference](./api.md)
* [Practical Examples](./examples.md)