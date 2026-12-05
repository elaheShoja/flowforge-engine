# Submission Pipeline, Action Bar & Serialization

The submission layer coordinates pre-submit validation, value hooks, payload serialization, service or callback dispatch, lifecycle status updates, and action-bar button states.

---

## `executeSubmitPipeline` Execution Flow

When a form is submitted, `executeSubmitPipeline` runs through a deterministic sequence:

1. **Pre-Submit Validation (`store.validateForm()`)**: Marks visible fields as `touched` and validates field rules plus `validationSchema`. If validation fails, execution stops before `isSubmitting` is set to `true` or submission hooks run.
2. **Submission State & Counter**: Sets `isSubmitting` to `true` and increments `submitCount` via `store.incrementSubmitCount()`.
3. **Defensive Cloning & `beforeSubmit`**: Clones store values (`cloneValues`, preserving binary objects such as `File` and `Blob`) and, if `beforeSubmit(context, values)` is provided, passes the cloned values.
   * Returning `false` or `null` cancels submission cleanly without invoking `onSubmitError` or setting `isSubmitSuccessful: true`.
   * Returning a non-plain-object value throws a `TypeError` and routes to error handling.
   * Returning a plain object replaces the working values with the returned object.
4. **Payload Serialization (`serializePayload`)**: Merges `submitParam` with the values according to `serializationMode` (`"auto"`, `"json"`, or `"formData"`).
5. **Dispatch & Lifecycle Callbacks**: Resolves `submitService` (checking `services?.[submitService]` first, then `serviceRegistry?.get(submitService)`) or calls `onSubmit(context, values)`, then calls `onSubmitSuccess(context, result)` on completion or `onSubmitError(context, error)` on failure.

---

## Payload Serialization (`serializePayload`)

`serializePayload` supports three modes (`"auto" | "json" | "formData"`):

* **`"json"`**: Returns a shallow merged plain object (`{ ...submitParam, ...values }`).
* **`"formData"`**: Builds a `FormData` instance where `null` and `undefined` entries are omitted, `File` / `Blob` values are appended directly, arrays are serialized as indexed entries (`key[0]`, `key[1]`, ...), and nested plain objects are serialized as dotted keys (`parent.child`) or JSON when containing binary data.
* **`"auto"` (default)**: Inspects the merged values with `containsBinary`; if binary objects (`File`, `Blob`, or typed arrays / `ArrayBuffer`) are present, it produces `FormData`; otherwise it returns the merged plain object.

---

## `FormActionBar` and Action Buttons

`FormActionBar` renders form actions (`buttons`, `customButtons`, and `stickyButtons`), supports preset action ordering (such as `reset`, `cancel`, `save`, `submit`, `send`), disables primary commit actions when `!formState.isValid` or `isSubmitting`, and shows loading state during submission.

```tsx
import { Form } from "@/engine/form";

const initialAccountValues = {
  workspaceName: "Platform Core",
  summary: "",
};

const actionButtons = [
  "reset",
  "submit",
];

export function PipelineSubmissionExample() {
  const handleBeforeSubmit = (
    _context: unknown,
    values: Record<string, unknown>
  ) => {
    const trimmedName = String(values.workspaceName ?? "").trim();

    if (!trimmedName) {
      return false;
    }

    return {
      ...values,
      workspaceName: trimmedName,
    };
  };

  const handleSubmit = (
    _context: unknown,
    values: Record<string, unknown>
  ) => {
    console.log("Final payload:", values);
    return {
      ok: true,
    };
  };

  const handleSubmitSuccess = (
    _context: unknown,
    result: unknown
  ) => {
    console.log("Submission succeeded:", result);
  };

  const handleSubmitError = (
    _context: unknown,
    error: unknown
  ) => {
    console.error("Submission failed:", error);
  };

  return (
    <Form beforeSubmit="{handleBeforeSubmit}" buttons="{actionButtons}" initialValues="{initialAccountValues}" onSubmit="{handleSubmit}" onSubmitError="{handleSubmitError}" onSubmitSuccess="{handleSubmitSuccess}" serializationMode="auto">
      <Form.Layout columns="{12}" gap="md">
        <Form.Input label="Workspace Name" name="workspaceName" required="{true}"/>
        <Form.Textarea label="Summary" name="summary" rows="{3}"/>
      </Form.Layout>
    </Form>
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
* [Form Engine Validation](./validation.md)
* [Reactive Dependencies & Conditional Logic](./dependencies.md)
* [Component & Service Registries](./registries.md)
* [API Reference](./api.md)
* [Practical Examples](./examples.md)