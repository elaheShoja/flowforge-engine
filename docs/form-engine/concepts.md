# Core Concepts & Store Mechanics

The FlowForge Form Engine is architected around targeted pub/sub state subscriptions to deliver consistent 60 FPS performance on complex enterprise forms[cite: 1].

---

## Targeted Pub/Sub Performance

In standard monolithic form libraries, typing in a single input updates the top-level form state, causing the entire form, all sibling fields, and surrounding layout containers to re-render.

```
Monolithic Form State (Antipattern):
Keystroke in Field A -> Form Root Re-renders -> Grid Re-renders -> Field B, C, D Re-render

FlowForge Targeted Pub/Sub:
Keystroke in Field A -> FormStore.setFieldValue('A') -> Subscriber for Field A Re-renders
                                                     (Sibling fields & grid remain idle)
```

The `FormStore` maintains independent subscriptions per registered field name (`subscribeField`) alongside form-level status listeners (`subscribeForm`)[cite: 1].

---

## Initial Values Resolution Hierarchy

When a field mounts, its state and initial value resolve according to a deterministic four-tier hierarchy[cite: 1]:

$$\text{User Dirty Edits} > \text{Root initialValues} > \text{Field defaultValue} > \text{System Default}$$

1. **User Dirty Edits**: Once a user types or toggles a control (`dirty === true`), background prop changes will not erase active user edits[cite: 1].
2. **Root `initialValues`**: Data supplied at the `<Form initialValues={...}>` or `<FormRenderer initialValues={...}>` root[cite: 1].
3. **Field `defaultValue`**: Default fallback configured on the control or schema node (`defaultValue=""` or `defaultValue=false`)[cite: 1].
4. **System Default**: Empty strings for text inputs, `false` for checkboxes, and empty arrays for multi-selects[cite: 1].

---

## Form Lifecycle & States

Every field and form progresses through well-defined lifecycle states[cite: 1]:
* **Pristine (`dirty: false`)**: Initial mounted state matching initial values[cite: 1].
* **Dirty (`dirty: true`)**: Value diverges from the initial baseline[cite: 1].
* **Touched (`touched: true`)**: Field has received and lost focus (`onBlur`), unlocking validation error display[cite: 1].
* **Validating (`validating: true`)**: Asynchronous or synchronous rule execution via `@/engine/validation`[cite: 1].
* **Submitting (`isSubmitting: true`)**: Submit pipeline active[cite: 1].
* **Submitted (`isSubmitSuccessful: true`)**: Dispatch returned successfully[cite: 1].