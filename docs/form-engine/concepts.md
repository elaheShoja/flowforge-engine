# Core Concepts & Store Mechanics

The Form Engine manages form data, field metadata, validation state, visibility state, and submission status inside `FormStore`. Understanding how `FormStore` resolves initial values, notifies subscribers, evaluates validity, and tracks lifecycle states helps you avoid unnecessary re-renders and handle edge cases predictably.

---

## `FormStore` and Targeted Subscriptions

In large forms, storing all field values in a single React component state causes every keystroke in one field to re-render unrelated sibling fields and surrounding layout containers. `FormStore` avoids broad re-renders by storing field state in a `Map<string, FieldState>` and maintaining separate subscription channels:

* **Field-Level Subscriptions (`subscribeField`)**: Connected controls and `useField` hooks subscribe to updates for their specific field `name`, so changing one field notifies subscribers for that field rather than forcing every sibling field to re-render. When a subscriber attaches, it immediately receives a shallow copy of the current `FieldState` if registered.
* **Form-Level Subscriptions (`subscribeForm`)**: Form-level consumers—such as `FormActionBar`, `useForm`, `useFormStatus`, `useCondition`, and `DependencyGraph`—subscribe to aggregate `FormState` changes. When a subscriber attaches, it immediately receives the current `getState()` snapshot.
* **Store Mutations & Validation APIs**: `FormStore` exposes methods for field registration (`registerField`), value and touch updates (`setFieldValue`, `setFieldTouched`, `setFieldError`), visibility and disabled state (`setFieldVisibility`, `setFieldParentVisibility`, `setFieldDisabled`), bulk updates and resets (`setValues`, `reset`), and validation (`validateField`, `validateForm`).

Use `FormStore` whenever a form has multiple fields, interactive controls, or conditional behavior where isolated updates improve responsiveness and maintainability.

[Open Interactive Form Playground in Playground](/playground/form-engine?focusId=demo-playground&innerFocusId=playground-live-preview)

---

## Initial Values Resolution Order

When a field registers with `FormStore`, its initial value is resolved using a clear priority order so user edits are protected while root initial values and field defaults remain predictable:

1. **Store `initialValues`**: If `initialValues` passed to `<Form>` (or `createFormStore`) contains an own property for `name` whose value is not `undefined`, that value is used as the field's initial value.
2. **Field `defaultValue`**: When `initialValues` does not supply a defined value for `name`, the field's `defaultValue` (or schema-normalized registry default) is used.
3. **Empty String Fallback**: If neither `initialValues` nor `defaultValue` is provided, `FormStore` defaults unregistered or unspecified initial field values to `""`.
4. **Active User Edits (`dirty`) During Reinitialization**: Once a field is modified by the user (`dirty === true`), `FormProvider` with `enableReinitialize` skips dirty fields when applying updated `initialValues` via `store.setValues(...)`, protecting active user input from being overwritten.

### Edge Case: `initialValues` vs. `defaultValue`

When `<Form initialValues={{ role: "admin" }}>` and a field with `defaultValue="guest"` both exist, `initialValues` takes precedence and the field starts with `"admin"`. When `initialValues={{}}` omits `role`, the field falls back to `"guest"`. Note also that when a field is logically hidden on mount with `clearOnHide` resolving to `true`, `FormStore` initializes its stored `value` to `fallbackDefault` and omits it from `computeValues()`.

---

## Field and Form Lifecycle States

Each registered field tracks its own `FieldState` (`value`, `defaultValue`, `error`, `errors`, `touched`, `dirty`, `validating`, `disabled`, `visible`, `selfVisible`, `parentVisible`, `effectiveVisible`, `selfClearOnHide`, `inheritedClearOnHide`), and `FormStore.getState()` aggregates them into `FormState`:

* **`dirty`**: True when a field's current value differs from its `defaultValue` (and form `dirty` is true when any registered field is dirty).
* **`touched`**: True once a field has been marked touched (such as on blur, via `touchOnChange`, or when `validateForm()` runs during submission), controlling when validation errors are surfaced.
* **`validating`**: True while field or form validation is running (`isValidating` on `FormState` is true when any field is validating).
* **`isValid`**: Computed synchronously via `checkFormValidity` across all `effectiveVisible` fields (checking `field.error`, field `rules`, and `validationSchema`), governing whether commit buttons in `FormActionBar` are enabled.
* **`isSubmitting`**: True while `executeSubmitPipeline` is running after form validation succeeds.
* **`isSubmitSuccessful`**: Set to `true` after a submission completes without throwing or returning a cancellation value (`false` or `null`), or `false` if an error occurs during submission.
* **`submitCount`**: Incremented each time the form enters the submission execution stage after passing validation (and reset to `0` on `store.reset()`).

---

## Related Pages

* [Form Engine Overview](./overview.md)
* [Architecture & Design Decisions](./architecture.md)
* [Direct JSX Form Guide](./jsx.md)
* [Schema Specification](./schema.md)
* [Form Engine Validation](./validation.md)
* [Reactive Dependencies & Conditional Logic](./dependencies.md)
* [Component & Service Registries](./registries.md)
* [Submission Pipeline, Action Bar & Serialization](./submission.md)
* [API Reference](./api.md)
* [Practical Examples](./examples.md)