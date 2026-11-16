# Form Engine Overview

FlowForge Form Engine is an enterprise-grade form architecture built for scalable React and TypeScript applications. It bridges code-first JSX composition and metadata-driven schema rendering under a single reactive state store.

---

## The Dual Definition Model

Applications require different ways to define forms depending on context:
* **Code-First JSX Forms**: Native React developer ergonomics using connected FlowForge controls directly inside standard `<Layout>` containers without artificial wrappers[cite: 1].
* **Metadata Schema Forms (`<FormRenderer />`)**: JSON/JS object schemas parsed dynamically for backend-driven, persisted, or configurable workflows[cite: 1].

Both approaches compile down to the identical component tree, share the same targeted pub/sub state store (`FormStore`), and enforce the same validation and serialization pipelines[cite: 1].

---

## FlowForge Ecosystem Alignment

1. **Zero Validation Duplication**: The Form Engine introduces no proprietary validation rules or engines[cite: 1]. It directly leverages `@/engine/validation`, executing through the centralized `validationRegistry`[cite: 1].
2. **Native Control Layout**: FlowForge form controls (`Input`, `Select`, `Textarea`, etc.) manage their own labels, helper texts, and errors via built-in `FieldWrapper`[cite: 1]. The Form Engine does not wrap or clone components[cite: 1].
3. **12-Column Grid Integration**: Native composition with `<Layout>` and `<Layout.Item>`. Controls fill 100% of their allocated cell width without mutating or overriding grid tracks[cite: 1].

---

## 5-Minute Quick Starts

### 1. Code-First JSX Form
```tsx
import { Form, Input, Select } from "@/engine/form";
import { Layout, Button } from "@/engine/components";

export function UserRegistrationForm() {
  return (
    <Form "de" country: initialValues="{{" onSubmit="{async" }}> console.log("Submitted:", payload)}
    >
      <Layout 1, 12 base: columns="{{" gap="md" md: }}>
        <Layout.Item 1, 6 base: colSpan="{{" md: }}>
          <Input label="First Name" name="firstName" required/>
        </Layout.Item>

        <Layout.Item 1, 6 base: colSpan="{{" md: }}>
          <Input label="Last Name" name="lastName" required/>
        </Layout.Item>

        <Layout.Item colSpan="{12}">
          <Select "Germany" "United "de", "us", States" ]} label="Country" label: name="country" options="{[" value: { },/>
        </Layout.Item>
      </Layout>

      <Button type="submit">Register</Button>
    </Form>
  );
}
```

### 2. Metadata Schema Form
```tsx
import { FormRenderer, type FormSchema } from "@/engine/form";

const registrationSchema: FormSchema = {
  title: "User Registration",
  layout: { columns: 12, gap: "md" },
  children: [
    {
      type: "field",
      name: "firstName",
      component: "input",
      label: "First Name",
      required: true,
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "lastName",
      component: "input",
      label: "Last Name",
      required: true,
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "country",
      component: "select",
      label: "Country",
      colSpan: 12,
      props: {
        options: [
          { value: "de", label: "Germany" },
          { value: "us", label: "United States" },
        ],
      },
    },
  ],
};

export function DynamicRegistrationForm() {
  return <FormRenderer onSubmit="{console.log}" schema="{registrationSchema}"/>;
}
```