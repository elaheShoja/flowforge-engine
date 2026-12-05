# Practical Examples & Recipes

These practical recipes show how to compose forms with `@/engine/form` (`Form` and `Schema`) across common patterns: a schema-driven form with layout containers, field rules, and submission hooks, and a JSX form using compound controls and `Form.createField`.

---

## Recipe 1: Schema-Driven Form with Layout, Rules & Submission Hooks

This example defines a form declaratively using `Schema`, combining a 12-column root grid, a 2-column nested layout container, built-in validation rules, and typed `ComponentProps<typeof Form>` submission callbacks.

```tsx
import type { ComponentProps } from "react";
import {
  Form,
  type Schema,
} from "@/engine/form";

type OnboardingFormProps = ComponentProps<typeof Form>;

const onboardingSchema: Schema = {
  id: "team-onboarding-form",
  title: "Team Member Onboarding",
  description:
    "Configure contact details, role assignment, and notification preferences.",
  layout: {
    columns: 12,
    gap: "md",
  },
  children: [
    {
      type: "layout",
      id: "identity-section",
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
              value: 2,
              message: "Name must be at least 2 characters.",
            },
          ],
        },
        {
          type: "field",
          name: "email",
          component: "input-type",
          label: "Work Email",
          placeholder: "name@company.de",
          required: true,
          colSpan: 1,
          rules: [
            {
              type: "email",
              message: "Enter a valid email address.",
            },
          ],
          props: {
            type: "email",
          },
        },
        {
          type: "field",
          name: "track",
          component: "select",
          label: "Engineering Track",
          required: true,
          defaultValue: "frontend",
          colSpan: 2,
          props: {
            options: [
              {
                value: "frontend",
                label: "Frontend Architecture",
              },
              {
                value: "platform",
                label: "Platform & Tooling",
              },
              {
                value: "product",
                label: "Product Engineering",
              },
            ],
          },
        },
      ],
    },
    {
      type: "section",
      id: "preferences-section",
      title: "Preferences & Confirmation",
      colSpan: {
        base: 12,
        lg: 6,
      },
      children: [
        {
          type: "field",
          name: "sendWelcomeEmail",
          component: "switch",
          label: "Send Welcome Kit",
          defaultValue: true,
          colSpan: 12,
        },
        {
          type: "field",
          name: "acceptGuidelines",
          component: "checkbox",
          label: "Confirm engineering handbook guidelines",
          required: true,
          colSpan: 12,
        },
      ],
    },
  ],
};

const initialOnboardingValues = {
  fullName: "",
  email: "",
  track: "frontend",
  sendWelcomeEmail: true,
  acceptGuidelines: false,
};

const submitMeta = {
  channel: "docs-recipe",
};

const formButtons = [
  "reset",
  "submit",
];

export function TeamOnboardingSchemaRecipe() {
  const handleBeforeSubmit: NonNullable<
    OnboardingFormProps["beforeSubmit"]
  > = (_context, values) => {
    const fullName = String(values.fullName ?? "").trim();

    if (!fullName) {
      return false;
    }

    return {
      ...values,
      fullName,
    };
  };

  const handleSubmit: NonNullable<OnboardingFormProps["onSubmit"]> = (
    _context,
    payload
  ) => {
    console.log("Onboarding payload:", payload);
  };

  const handleSubmitSuccess: NonNullable<
    OnboardingFormProps["onSubmitSuccess"]
  > = (_context, result) => {
    console.log("Onboarding saved:", result);
  };

  return (
    <Form beforeSubmit="{handleBeforeSubmit}" buttons="{formButtons}" clearOnHide="{true}" initialValues="{initialOnboardingValues}" onSubmit="{handleSubmit}" onSubmitSuccess="{handleSubmitSuccess}" schema="{onboardingSchema}" serializationMode="auto" submitParam="{submitMeta}" validationMode="onBlur"/>
  );
}
```

[Open Schema View in Playground](/playground/form-engine?focusId=demo-json-mode&innerFocusId=schema-view-form)

---

## Recipe 2: Direct JSX Form with Compound Controls & `Form.createField`

This recipe composes a form directly in JSX using compound controls from `Form` (such as `Form.Input`, `Form.Select`, `Form.Checkbox`, and `Form.Layout`—representing examples of built-in controls alongside other supported controls) and adapts a custom component with `Form.createField`.

```tsx
import type { ComponentProps } from "react";
import { Form } from "@/engine/form";

type FeedbackFormProps = ComponentProps<typeof Form>;

interface PrioritySelectorProps {
  value?: number;
  error?: string;
  disabled?: boolean;
  onChange?: (nextValue: number) => void;
}

function PrioritySelector({
  value = 1,
  error,
  disabled,
  onChange,
}: PrioritySelectorProps) {
  const levels = [1, 2, 3, 4, 5];

  return (
    <div>
      {levels.map((level) => (
        <button
          key={level}
          disabled={disabled}
          onClick={() => onChange?.(level)}
          type="button"
        >
          P{level}
        </button>
      ))}
      <span>Selected: P{value}</span>
      {error && <span>{error}</span>}
    </div>
  );
}

const FormPrioritySelector = Form.createField(PrioritySelector, {
  defaultValue: 3,
  valueExtractor: (nextVal) => Number(nextVal),
});

const categoryOptions = [
  {
    value: "dx",
    label: "Developer Experience",
  },
  {
    value: "performance",
    label: "Runtime Performance",
  },
];

const summaryRules = [
  {
    type: "minLength" as const,
    value: 5,
    message: "Summary must be at least 5 characters.",
  },
];

const initialFeedbackValues = {
  summary: "",
  category: "dx",
  priority: 3,
  followUp: false,
};

export function EngineeringFeedbackJsxRecipe() {
  const handleSubmit: NonNullable<FeedbackFormProps["onSubmit"]> = (
    _context,
    payload
  ) => {
    console.log("Feedback submitted:", payload);
  };

  return (
    <Form initialValues="{initialFeedbackValues}" onSubmit="{handleSubmit}" validationMode="onBlur">
      <Form.Layout columns="{12}" gap="md">
        <Form.Input label="Summary" name="summary" placeholder="Describe the request" required="{true}" rules="{summaryRules}"/>
        <Form.Select label="Category" name="category" options="{categoryOptions}" required="{true}"/>
        <FormPrioritySelector name="priority"/>
        <Form.Checkbox label="Request follow-up review" name="followUp"/>
      </Form.Layout>
    </Form>
  );
}
```

[Open Interactive Form Playground in Playground](/playground/form-engine?focusId=demo-playground&innerFocusId=playground-live-preview)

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
* [Submission Pipeline, Action Bar & Serialization](./submission.md)
* [API Reference](./api.md)