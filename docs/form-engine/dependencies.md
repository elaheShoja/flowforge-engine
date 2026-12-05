# Reactive Dependencies & Conditional Logic

The Form Engine supports reactive condition evaluation, visibility and disabled actions, cascading select options (`filterOptions`), and hierarchical `clearOnHide` value purging. These mechanisms let fields, sections, and containers adapt dynamically to form values while keeping spatial UI drawers decoupled from logical data clearing.

---

## Collapsible Sections vs. Logical Visibility

A collapsible section (`Collapse` or `CollapseGroup` in `@/engine/components`, or a collapsible `section` node in a schema) is a visual disclosure drawer. Collapsing or expanding a drawer changes whether content is visually revealed without mutating or clearing field values—even when `clearOnHide` is enabled.

By contrast, logical visibility conditions evaluate reactive predicates against form values. When a field or section becomes logically hidden (`effectiveVisible` transitions from `true` to `false`), the Form Engine updates effective visibility and applies `clearOnHide` rules to purge or preserve field values as configured.

Use a collapsible section when organizing multi-part forms visually so folding a panel does not discard user input; use logical conditions when a field's applicability or state depends on form values.

[Open Reactive Dependencies in Playground](/playground/form-engine?focusId=demo-dependencies)

---

## Predicates, Operators & Emptiness Rules

Condition predicates (`DependencyPredicate`) can be atomic `FieldCondition` objects or composite `ComplexCondition` trees using logical `and` and `or` arrays:

* Equality & Presence Operators: `equals`, `notEquals`, `isEmpty`, `isNotEmpty`
* Collection & Substring Operators: `contains`, `notContains`, `in`, `notIn`
* Numeric Comparison Operators: `greaterThan`, `lessThan`, `greaterThanOrEqual`, `lessThanOrEqual`
* Logical Combinators: `and` and `or` arrays of field or complex conditions (empty `and` or `or` arrays evaluate to `true`)

### `isEmptyValue` and Numeric Operator Edge Cases

`isEmptyValue` treats `undefined`, `null`, blank or whitespace-only strings (`val.trim().length === 0`), empty arrays, and empty plain objects (`{}`) as empty, while `0` and `false` are treated as non-empty. Numeric operators (`greaterThan`, `lessThan`, `greaterThanOrEqual`, `lessThanOrEqual`) evaluate to `true` only when both the field value and target value have `typeof === "number"` and satisfy the comparison.

---

## Hierarchical Visibility & `clearOnHide` Cascade

`FormStore` and `SectionProvider` (`src/engine/form/context`) coordinate ancestor visibility and `clearOnHide` settings across nested containers:

* Effective Visibility: A field's `effectiveVisible` state is `selfVisible && parentVisible`, where `SectionProvider` computes `parentVisible` as `parent.parentVisible && visible` across ancestor containers
* `clearOnHide` Precedence: Whether a hidden field's value is cleared resolves from most specific to least specific: **field** (`selfClearOnHide`) -> **section/container** (`inheritedClearOnHide` via `SectionProvider`) -> **form/store** (`clearOnHide`, which defaults to `true`)
* Falling-Edge Purging: When a field transitions from visible to hidden (`wasEffectiveVisible && !nextEffectiveVisible`) and effective `clearOnHide` is `true`, `FormStore` resets `value` to `defaultValue` and clears `error`, `errors`, `touched`, and `dirty`; `computeValues()` also excludes hidden fields whose effective `clearOnHide` is `true`

### Edge Cases

* **Field-Level Override (`clearOnHide: false`)**: Setting `clearOnHide={false}` on a field preserves its value even when an ancestor section or the form sets `clearOnHide={true}`.
* **Parent Restored While Child Remains Hidden**: When an ancestor section becomes visible again (`parentVisible` becomes `true`), a child field whose own `selfVisible` is `false` remains hidden (`effectiveVisible === false`).

---

## Cascading Option Filtering (`filterOptions`) & `DependencyGraph`

`DependencyGraph` subscribes to `FormStore` updates, guards against reentrancy via an `isEvaluating` flag and `previousValues` tracking, and supports three `DependencyAction` types (`visible`, `disabled`, and `filterOptions`).

When a `filterOptions` action is registered on a target field, it supplies matching options from `optionsMap[parentVal] ?? []` via `onDynamicOptionsChange`. When `resetOnChange !== false` and `previousParentVal !== undefined && parentVal !== previousParentVal`, it resets the target field to `targetState.defaultValue` (with `shouldValidate = false`) if its value differs from `defaultValue`.

---

## Conditional Rendering in JSX with `FormCondition` and `useCondition`

In the Form Engine source (`src/engine/form/dependencies/FormCondition.tsx` and `src/engine/form/dependencies/useCondition.ts`), the conditional JSX wrapper component is named **`FormCondition`** (exported from `@/engine/form/dependencies`; note that `@/engine/form` itself exports `Form` and `type Schema`).

### What `FormCondition` Is, How It Works, and Why It Is Used

* **What It Is**: `FormCondition` is a JSX wrapper component that accepts `when` (`DependencyPredicate`), `children` (`ReactNode` or `(isMet: boolean) => ReactNode`), and an optional `fallback` (`ReactNode`, defaulting to `null`).
* **How It Works**: Internally, `FormCondition` calls `useCondition(when)`, which subscribes to `FormStore` updates via `store.subscribeForm` and evaluates `evaluateCondition(condition, formState.values)`. When `children` is a function, it invokes `children(isMet)`; otherwise it renders `children` when `isMet` is `true` and `fallback` (or `null`) when `isMet` is `false`.
* **Why It Is Used in the Equivalent JSX Form**: In Direct JSX composition, child controls are authored as React elements rather than schema nodes. Using `FormCondition` lets a dependent control (such as the `printHeaderLabel` input) reactively mount or unmount when a parent field (`enablePrintSummary`) matches a predicate—without writing manual `useForm` or `useEffect` subscription code.

---

## Equivalent Schema and JSX Examples (Same Form, Same Behavior)

Both examples below define the exact same form:

* **Fields & Initial Values**: `country` (`"de"`, required), `hub` (`"hamburg-hq"`, required), `enablePrintSummary` (`false`), and `printHeaderLabel` (`""`)
* **Cascading Select Options**: `hub` dynamically filters its options from `country` (`de` -> Hamburg/Berlin hubs; `us` -> New York/San Francisco hubs) and resets `hub` to its default (`""`) when `country` changes (`resetOnChange: true`)
* **Conditional Field Visibility & `clearOnHide`**: `printHeaderLabel` is visible only when `enablePrintSummary` is `true`, and its value is cleared when `enablePrintSummary` toggles back to `false` (`clearOnHide: true`)

### Declarative Schema Example

```tsx
import {
  Form,
  type Schema,
} from "@/engine/form";

const hubOptionsByCountry: Record<
  string,
  Array<{ value: string; label: string }>
> = {
  de: [
    {
      value: "hamburg-hq",
      label: "Hamburg - Northern Hub",
    },
    {
      value: "berlin-ops",
      label: "Berlin - Operations Hub",
    },
  ],
  us: [
    {
      value: "nyc-east",
      label: "New York - East Hub",
    },
    {
      value: "sf-west",
      label: "San Francisco - West Hub",
    },
  ],
};

const regionalPrintSchema: Schema = {
  id: "regional-print-config",
  clearOnHide: true,
  layout: {
    columns: 12,
    gap: "md",
  },
  children: [
    {
      type: "field",
      name: "country",
      component: "select",
      label: "Country",
      required: true,
      colSpan: {
        base: 12,
        md: 6,
      },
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
      colSpan: {
        base: 12,
        md: 6,
      },
      props: {
        options: hubOptionsByCountry.de,
        placeholder: "Select hub...",
      },
      condition: [
        {
          type: "filterOptions",
          parentField: "country",
          optionsMap: hubOptionsByCountry,
          resetOnChange: true,
        },
      ],
    },
    {
      type: "field",
      name: "enablePrintSummary",
      component: "switch",
      label: "Include Print Summary",
      colSpan: 12,
    },
    {
      type: "field",
      name: "printHeaderLabel",
      component: "input",
      label: "Print Header Label",
      placeholder: "Enter title for printed sheet",
      colSpan: 12,
      condition: [
        {
          type: "visible",
          when: {
            field: "enablePrintSummary",
            operator: "equals",
            value: true,
          },
        },
      ],
    },
  ],
};

const initialPrintValues = {
  country: "de",
  hub: "hamburg-hq",
  enablePrintSummary: false,
  printHeaderLabel: "",
};

export function RegionalPrintSchemaForm() {
  const handleSubmit = (
    _context: unknown,
    values: Record<string, unknown>
  ) => {
    console.log("Submitted values:", values);
  };

  return (
    <Form clearOnHide="{true}" initialValues="{initialPrintValues}" onSubmit="{handleSubmit}" schema="{regionalPrintSchema}"/>
  );
}
```

### Equivalent Direct JSX Example

```tsx
import {
  useEffect,
  useRef,
  useState,
} from "react";
import { Layout } from "@/engine/components";
import { Form } from "@/engine/form";
import {
  useForm,
  useFormStatus,
} from "@/engine/form/core";
import { FormCondition } from "@/engine/form/dependencies";

const hubOptionsByCountry: Record<
  string,
  Array<{ value: string; label: string }>
> = {
  de: [
    {
      value: "hamburg-hq",
      label: "Hamburg - Northern Hub",
    },
    {
      value: "berlin-ops",
      label: "Berlin - Operations Hub",
    },
  ],
  us: [
    {
      value: "nyc-east",
      label: "New York - East Hub",
    },
    {
      value: "sf-west",
      label: "San Francisco - West Hub",
    },
  ],
};

const countryOptions = [
  {
    value: "de",
    label: "Germany",
  },
  {
    value: "us",
    label: "United States",
  },
];

const initialPrintValues = {
  country: "de",
  hub: "hamburg-hq",
  enablePrintSummary: false,
  printHeaderLabel: "",
};

const halfSpan = {
  base: 12,
  md: 6,
};

const showPrintHeaderCondition = {
  field: "enablePrintSummary",
  operator: "equals" as const,
  value: true,
};

function CascadingHubSelect() {
  const { setFieldValue, state } = useForm<typeof initialPrintValues>();
  const currentCountry = String(state.values.country ?? "de");
  const currentHub = String(state.values.hub ?? "");
  const previousCountryRef = useRef<string | undefined>(undefined);
  const [hubOptions, setHubOptions] = useState(
    hubOptionsByCountry[currentCountry] ?? []
  );

  useEffect(() => {
    const nextOptions = hubOptionsByCountry[currentCountry] ?? [];
    setHubOptions(nextOptions);

    if (
      previousCountryRef.current !== undefined &&
      previousCountryRef.current !== currentCountry &&
      currentHub !== ""
    ) {
      setFieldValue("hub", "", false);
    }

    previousCountryRef.current = currentCountry;
  }, [currentCountry, currentHub, setFieldValue]);

  return (
    <Form.Select label="Regional Hub" name="hub" options="{hubOptions}" placeholder="Select hub..." required="{true}"/>
  );
}

function PrintHeaderClearWatcher() {
  const { setFieldValue, state } = useForm<typeof initialPrintValues>();
  const { submitCount } = useFormStatus();
  const isPrintSummaryEnabled = Boolean(state.values.enablePrintSummary);
  const wasVisibleRef = useRef<boolean>(isPrintSummaryEnabled);
  const prevSubmitCountRef = useRef<number>(submitCount);

  useEffect(() => {
    if (submitCount !== prevSubmitCountRef.current) {
      prevSubmitCountRef.current = submitCount;
      wasVisibleRef.current = isPrintSummaryEnabled;
      return;
    }

    if (wasVisibleRef.current && !isPrintSummaryEnabled) {
      setFieldValue("printHeaderLabel", "", false);
    }

    wasVisibleRef.current = isPrintSummaryEnabled;
  }, [isPrintSummaryEnabled, setFieldValue, submitCount]);

  return null;
}

export function RegionalPrintJsxForm() {
  const handleSubmit = (
    _context: unknown,
    values: Record<string, unknown>
  ) => {
    const normalizedValues = { ...values };

    if (!normalizedValues.enablePrintSummary) {
      delete normalizedValues.printHeaderLabel;
    }

    console.log("Submitted values:", normalizedValues);
  };

  return (
    <Form clearOnHide="{true}" initialValues="{initialPrintValues}" onSubmit="{handleSubmit}">
      <PrintHeaderClearWatcher/>
      <Form.Layout columns="{12}" gap="md">
        <Layout.Item colSpan="{halfSpan}">
          <Form.Select label="Country" name="country" options="{countryOptions}" required="{true}"/>
        </Layout.Item>
        <Layout.Item colSpan="{halfSpan}">
          <CascadingHubSelect/>
        </Layout.Item>
        <Layout.Item colSpan="{12}">
          <Form.Switch label="Include Print Summary" name="enablePrintSummary"/>
        </Layout.Item>
        <FormCondition when="{showPrintHeaderCondition}">
          <Layout.Item colSpan="{12}">
            <Form.Input label="Print Header Label" name="printHeaderLabel" placeholder="Enter title for printed sheet"/>
          </Layout.Item>
        </FormCondition>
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
* [Component & Service Registries](./registries.md)
* [Submission Pipeline, Action Bar & Serialization](./submission.md)
* [API Reference](./api.md)
* [Practical Examples](./examples.md)