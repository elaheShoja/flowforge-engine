# Nested Layouts & Responsive Grid Composition

Layout containers organize form controls and sub-groups into multi-column grids without embedding layout logic inside individual inputs. In the Form Engine, `<Form>` exposes `Form.Layout` for grid containers, while `Layout` and `Layout.Item` from `@/engine/components` provide grid container and item controls.

---

## Grid Containers and Nested Sub-Grids

`<Form.Layout>` accepts `columns` (1–12 or a responsive breakpoint map), `gap` (`"xs" | "sm" | "md" | "lg" | "xl"` or a pixel number), and `bordered`.

Nesting a `<Form.Layout>` inside a `Layout.Item` lets you build composite forms where a column contains a structured sub-grid (such as a 2-column contact block) alongside another column or full-width row:

```tsx
import { Layout } from "@/engine/components";
import { Form } from "@/engine/form";

const initialGridValues = {
  firstName: "Elahe",
  lastName: "Shoja",
  hubRegion: "de",
  remoteEnabled: true,
};

const halfSpan = {
  base: 12,
  lg: 6,
};

const regionOptions = [
  {
    value: "de",
    label: "Germany (DE)",
  },
  {
    value: "us",
    label: "United States (US)",
  },
];

export function NestedGridForm() {
  return (
    <Form initialValues="{initialGridValues}">
      <Form.Layout columns="{12}" gap="md">
        <Layout.Item colSpan="{halfSpan}">
          <Form.Layout bordered columns="{2}" gap="sm">
            <Layout.Item colSpan="{1}">
              <Form.Input label="First Name" name="firstName" required/>
            </Layout.Item>
            <Layout.Item colSpan="{1}">
              <Form.Input label="Last Name" name="lastName" required/>
            </Layout.Item>
            <Layout.Item colSpan="{2}">
              <Form.InputType label="Work Email" name="workEmail" type="email"/>
            </Layout.Item>
          </Form.Layout>
        </Layout.Item>
        <Layout.Item colSpan="{halfSpan}">
          <Form.Layout bordered columns="{2}" gap="sm">
            <Layout.Item colSpan="{1}">
              <Form.Select label="Target Region" name="hubRegion" options="{regionOptions}"/>
            </Layout.Item>
            <Layout.Item colSpan="{1}">
              <Form.Input label="Office Hub" name="hubLocation"/>
            </Layout.Item>
            <Layout.Item colSpan="{2}">
              <Form.Switch label="Hybrid / Remote Eligible" name="remoteEnabled"/>
            </Layout.Item>
          </Form.Layout>
        </Layout.Item>
      </Form.Layout>
    </Form>
  );
}
```

[Open Nested Layout Composition in Playground](/playground/form-engine?focusId=demo-nested-layout&innerFocusId=nested-layout-grid-form)

---

## Responsive Spans and Edge Cases

Responsive maps (`{ base, sm, md, lg }`) allow a container's `columns` or an item's `colSpan` and `rowSpan` to adapt across screen sizes. Connected controls default to `fullWidth: true` (`fullWidth ?? true` in schema field rendering) so they fill their allocated grid cell.

### Edge Case: Column Spans vs. Container Columns

Ensure `colSpan` values fit within the enclosing grid's `columns` count at each breakpoint (for example, `colSpan={2}` inside a `columns={2}` sub-grid rather than exceeding the available tracks) so items wrap predictably across viewports.

---

## Related Pages

* [Form Engine Overview](./overview.md)
* [Architecture & Design Decisions](./architecture.md)
* [Core Concepts & Store Mechanics](./concepts.md)
* [Direct JSX Form Guide](./jsx.md)
* [Schema Specification](./schema.md)
* [Form Engine Validation](./validation.md)
* [Reactive Dependencies & Conditional Logic](./dependencies.md)
* [Component & Service Registries](./registries.md)
* [Submission Pipeline, Action Bar & Serialization](./submission.md)
* [API Reference](./api.md)
* [Practical Examples](./examples.md)