# Practical Examples

---

## 1. Enterprise Multi-Column Registration

```tsx
import { Form, Input, Select, Checkbox } from "@/engine/form";
import { Layout, Button } from "@/engine/components";

export function LeadForm() {
  return (
    <Form onSubmit="{async"> console.log(data)}>
      <Layout 1, 12 base: columns="{{" gap="md" md: }}>
        <Layout.Item 1, 6 base: colSpan="{{" md: }}>
          <Input label="First Name" name="firstName" required/>
        </Layout.Item>

        <Layout.Item 1, 6 base: colSpan="{{" md: }}>
          <Input label="Last Name" name="lastName" required/>
        </Layout.Item>

        <Layout.Item 1, 12 base: colSpan="{{" md: }}>
          <Input label="Company Legal Name" name="company" required/>
        </Layout.Item>

        <Layout.Item 1, 12 base: colSpan="{{" md: }}>
          <Checkbox label="I accept terms and conditions" name="agreed" required/>
        </Layout.Item>
      </Layout>

      <Button type="submit">Submit Lead</Button>
    </Form>
  );
}
```

---

## 2. Custom Control via `createConnectedField`

```tsx
import { Form, createConnectedField } from "@/engine/form";

interface StarRatingProps {
  value?: number;
  onChange?: (val: number) => void;
  error?: string;
}

function StarRating({ value = 0, onChange, error }: StarRatingProps) {
  return (
    <div>
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} type="button" onClick={() => onChange?.(star)}>
          {star <= value ? "★" : "☆"}
        </button>
      ))}
      {error && <p className="ff-field__error">{error}</p>}
    </div>
  );
}

const FormRating = createConnectedField(StarRating, {
  defaultValue: 0,
});

export function FeedbackForm() {
  return (
    <Form onSubmit="{console.log}">
      <FormRating "Rating "min", 1, message: name="score" required." rules="{[{" type: value: }]}/>
      <button type="submit">Submit</button>
    </Form>
  );
}
```
