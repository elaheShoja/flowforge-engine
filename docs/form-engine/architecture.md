# Architecture & Design Decisions

The FlowForge Form Engine is structured as a layered, event-driven state and rendering architecture inside `src/engine/form`[cite: 19]. Rather than acting as a thin wrapper around uncontrolled HTML inputs or a monolithic schema-only renderer, it separates state management, control adaptation, hierarchical visibility, reactive dependency resolution, validation delegation, and payload serialization into focused modules that cooperate through well-defined contracts[cite: 19].

---

## Subsystem Topology

The engine is organized into seven internal modules beneath a narrow public entry point (`src/engine/form/index.ts`)[cite: 19]:

```text
Public Entry Point (@/engine/form)
 ├── Form (compound API: Form.Input, Form.Select, ..., Form.Layout, Form.createField)
 └── Schema (FormSchema type)
        │
        ▼
┌───────────────────────────────────────────────────────────────────┐
│                         Core Layer (core/)                        │
│  Form.tsx ─► FormProvider ─► FormStore ─► FormActionBar           │
│              useForm / useField / useFormStatus                   │
└───────┬──────────────────────────┬───────────────────────┬────────┘
        │                          │                       │
        ▼                          ▼                       ▼
┌───────────────────┐   ┌────────────────────┐   ┌──────────────────┐
│  Components &     │   │  Schema &          │   │  Submission &    │
│  Adapters         │   │  Dependencies      │   │  Registries      │
│  createConnected- │   │  normalizeSchema   │   │  executeSubmit-  │
│  Field, Input,    │   │  SchemaNodeRenderer│   │  Pipeline,       │
│  Select, etc.     │   │  DependencyGraph   │   │  serializePayload, │
│                   │   │  SectionContext    │   │  Component/Service │
└───────────────────┘   └────────────────────┘   └──────────────────┘
        │                          │                       │
        └──────────────────────────┼───────────────────────┘
                                   ▼
                External Engine & UI Foundations
         @/engine/validation  •  @/engine/components
```

* **`core/`**: Owns `Form`, `FormStore`, `FormProvider`, `FormActionBar`, and the subscription hooks (`useField`, `useForm`, `useFormStatus`)[cite: 19].
* **`components/`**: Implements `createConnectedField` and the eight connected FlowForge form controls (`Input`, `InputType`, `Textarea`, `Select`, `Checkbox`, `Radio`, `Switch`, `GroupInput`)[cite: 19].
* **`context/`**: Provides `SectionProvider` and `useSectionContext` to cascade logical visibility and `clearOnHide` settings down nested container trees[cite: 19].
* **`dependencies/`**: Implements `evaluateCondition`, `DependencyGraph`, `useCondition`, and `FormCondition` for reactive visibility, disabled state, and cascading `filterOptions` rules[cite: 19].
* **`schema/`**: Implements `FormRenderer`, `normalizeSchema`, `SchemaNodeRenderer`, and schema TypeScript definitions (`FormSchema`, `FieldSchemaNode`, `LayoutSchemaNode`, `SectionSchemaNode`)[cite: 19].
* **`registries/`**: Provides `FormComponentRegistry` (with pre-registered FlowForge controls) and `FormServiceRegistry` for decoupled component and service lookup[cite: 19].
* **`submission/`**: Implements `executeSubmitPipeline` and `serializePayload` (`auto`, `json`, and `formData` modes)[cite: 19].

[Open Form Engine Demo in Playground](/playground/form-engine)

---

## End-to-End Data & Execution Flow

### 1. Mount and Registration Flow
1. `<Form>` creates a `FormStore` instance via `createFormStore` (seeded with `initialValues`, `validationSchema`, `validationMode`, `clearOnHide`, and `enableReinitialize`) and exposes it via `FormProvider`[cite: 19].
2. In **Schema mode**, `normalizeSchema` assigns deterministic node IDs (`node-1`, `node-2`, ...) and resolves missing `defaultValue` entries from `FormComponentRegistry` before `SchemaTreeBridge` mounts `DependencyGraph` and `SchemaNodeRenderer`[cite: 19].
3. In **Direct JSX mode**, `<Form>` renders `children` directly inside `<fieldset disabled={disabled}>` alongside `FormActionBar`[cite: 19].
4. Each connected control calls `useField(name, options)`, which registers the field with `FormStore.registerField` and subscribes exclusively to that field's state slice via `store.subscribeField(name, ...)`[cite: 19].

### 2. User Interaction & Validation Flow
1. When a user types or toggles a control, `createConnectedField` extracts the normalized value (`defaultExtractor`, `booleanExtractor`, or custom `valueExtractor`) and calls `field.setValue(nextValue, true)`[cite: 19].
2. `FormStore.setFieldValue` updates `field.value` and `field.dirty`, notifies only that field's subscribers (`notifyField(name)`), and notifies form-level observers (`notifyForm()`)[cite: 19].
3. If `validationMode === "onChange"` (or `validationMode === "onBlur"` and the field is already `touched`), `store.validateField(name)` runs asynchronously against `@/engine/validation`[cite: 19].
4. When a control blurs, `onBlur` calls `field.setTouched(true, true)`, triggering validation when `validationMode === "onBlur"`[cite: 19]. Controls without meaningful blur semantics (`Select`, `Checkbox`, and custom `components` widgets) set `touchOnChange: true` so validation triggers immediately on selection[cite: 19].

### 3. Submission Flow
1. Submitting the HTML `<form>` triggers `handleFormSubmit`, which calls `e.preventDefault()`, checks `disabled`, and invokes `executeSubmitPipeline`[cite: 19].
2. `store.validateForm()` marks all visible fields `touched = true` and validates field rules plus `validationSchema`[cite: 19]. If invalid, submission aborts immediately[cite: 19].
3. `store.setSubmitting(true)` and `store.incrementSubmitCount()` run, followed by defensive deep cloning (`cloneValues`) and optional `beforeSubmit(context, values)` transformation or cancellation (`false` / `null`)[cite: 19].
4. `serializePayload` merges transformed values with `submitParam` and emits either a plain object (`json`) or `FormData` (`formData` / binary `auto`), then dispatches to `submitService` or `onSubmit`[cite: 19].

---

## Key Architectural Decisions & Trade-Offs

### Narrow Public Entry Point (`@/engine/form`)
`src/engine/form/index.ts` intentionally exports only `Form` (with compound sub-components attached) and `Schema`[cite: 19].
* **Rationale**: Exposing every internal store helper, normalizer, and registry from the root barrel encourages tight coupling to internal mechanics and makes refactoring risky. Attaching `Form.Input`, `Form.Select`, `Form.Layout`, and `Form.createField` directly onto `Form` keeps consumer imports ergonomic (`import { Form, type Schema } from "@/engine/form"`) while preserving clean architectural boundaries[cite: 19].
* **Trade-Off**: Advanced extensions (such as custom registries or standalone hooks) import from explicit internal sub-modules (`@/engine/form/core`, `@/engine/form/registries`, `@/engine/form/schema`) rather than the root barrel[cite: 19].

### Targeted Per-Field Pub/Sub vs. Monolithic React State
`FormStore` stores field states in a `Map<string, FieldState>` with per-field listener sets (`fieldSubscribers`) separate from form-level listeners (`formSubscribers`)[cite: 19].
* **Rationale**: In large enterprise forms, storing values in top-level React `useState` causes every keystroke to re-render the entire form tree. Per-field subscriptions isolate re-renders to the modified field, while `useFormStatus` uses shallow property comparison so submit buttons do not re-render on every keystroke[cite: 19].
* **Trade-Off**: `getState()` still computes aggregate `values`, `errors`, `touched`, and `isValid` for form-level subscribers (`FormActionBar`, `useForm`), trading a small aggregation cost on form notifications for zero sibling field re-renders[cite: 19].

### Higher-Order Adapter (`createConnectedField`) vs. Wrapper Components
Instead of requiring developers to wrap every input in a `<FormField>` component, `createConnectedField` produces connected components (`Form.Input`, `Form.Select`, etc.) that bind directly to `useField` and pass `value` / `checked`, `error`, `disabled`, `required`, `onChange`, and `onBlur` to the underlying UI control[cite: 19].
* **Rationale**: FlowForge UI controls (`Input`, `Select`, `Checkbox`, etc.) already render their own `FieldWrapper` (labels, helper text, tooltips, error slots, and full-width layout)[cite: 16, 19]. Eliminating an outer `<FormField>` wrapper avoids duplicate DOM nodes, keeps CSS Grid placement clean inside `<Form.Layout>`, and lets custom widgets connect with a single `Form.createField` call[cite: 19].

### Synchronous Mount Validity Evaluation (`checkFormValidity`)
`FormStore.getState()` runs synchronous rule evaluation (`checkFormValidity`) across all `effectiveVisible` fields even before fields are blurred or touched[cite: 19].
* **Rationale**: `FormActionBar` disables primary commit buttons (`submit`, `save`, `send`) whenever `!formState.isValid`[cite: 19]. Evaluating validity synchronously on mount ensures submit buttons start in an accurate enabled/disabled state without prematurely displaying red error messages on untouched fields[cite: 19].

### Defensive Cloning & Reentrancy Guards
* **Immutable `beforeSubmit`**: `executeSubmitPipeline` deep-clones `store.getState().values` (`cloneValues`, preserving `File` and `Blob` instances) before passing values to `beforeSubmit`, and validates that `beforeSubmit` returns either a plain object or `false`/`null`[cite: 19]. This prevents `beforeSubmit` from accidentally mutating live store state if submission is later cancelled or fails[cite: 19].
* **`DependencyGraph` Reentrancy Guard**: `DependencyGraph` guards `handleFormValuesChange` with an `isEvaluating` flag and tracks `previousValues` per source field, preventing infinite update loops when cascading `filterOptions` resets a dependent field's value[cite: 19].

### Spatial Disclosure (`Collapse`) vs. Logical Visibility (`clearOnHide`)
`Collapse` and `CollapseGroup` control purely visual disclosure (`aria-expanded`), whereas logical conditions (`FormCondition`, `DependencyGraph`, `SectionProvider`) control `effectiveVisible` and trigger falling-edge value purging when `clearOnHide` resolves to `true`[cite: 19].
* **Rationale**: Users frequently fold accordion sections to save screen space while filling out multi-section forms; purging their inputs on fold would cause silent data loss[cite: 19]. Separating spatial disclosure from logical visibility preserves user data in collapsed drawers while reliably purging hidden conditional fields[cite: 19].

[Open Reactive Dependencies in Playground](/playground/form-engine?focusId=demo-dependencies)

---

## Related Pages

* [Form Engine Overview](./overview.md)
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