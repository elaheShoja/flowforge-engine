import type { Schema } from "@/engine/form";

export const DEPARTMENT_OPTIONS: Record<
  string,
  Array<{ value: string; label: string }>
> = {
  de: [
    { value: "berlin-eng", label: "Berlin — Engineering HQ" },
    { value: "munich-ops", label: "Munich — Cloud Operations" },
    { value: "frankfurt-fin", label: "Frankfurt — Fintech Services" },
  ],
  us: [
    { value: "sf-core", label: "San Francisco — Core Platform" },
    { value: "ny-enterprise", label: "New York — Enterprise Sales" },
    { value: "austin-infra", label: "Austin — Infrastructure" },
  ],
  uk: [
    { value: "london-fin", label: "London — Global FinTech" },
    { value: "cambridge-ai", label: "Cambridge — AI Research" },
  ],
};

export const SUPPORTED_VALIDATORS: Array<{
  type: string;
  requiresValue: boolean;
  description: string;
}> = [
  { type: "required", requiresValue: false, description: "Requires a non-empty value or checked boolean." },
  { type: "trimmed", requiresValue: false, description: "Rejects strings containing only leading/trailing whitespace." },
  { type: "email", requiresValue: false, description: "Validates standard email addresses with >= 2-letter TLD." },
  { type: "url", requiresValue: false, description: "Validates HTTP/HTTPS URLs." },
  { type: "numeric", requiresValue: false, description: "Requires valid numeric input." },
  { type: "integer", requiresValue: false, description: "Requires a whole integer value." },
  { type: "alpha", requiresValue: false, description: "Allows alphabetic characters only." },
  { type: "alphaNumeric", requiresValue: false, description: "Allows letters and digits only." },
  { type: "minLength", requiresValue: true, description: "Enforces minimum character or array length." },
  { type: "maxLength", requiresValue: true, description: "Enforces maximum character or array length." },
  { type: "min", requiresValue: true, description: "Enforces minimum numeric value." },
  { type: "max", requiresValue: true, description: "Enforces maximum numeric value." },
  { type: "between", requiresValue: true, description: "Enforces numeric range [min, max]." },
  { type: "pattern", requiresValue: true, description: "Validates against a regular expression." },
  { type: "matches", requiresValue: true, description: "Requires value to match another field." },
];

export const INITIAL_PLAYGROUND_FIELDS: Schema["children"] = [
  {
    type: "field",
    name: "fullName",
    component: "input",
    label: "Full Name",
    placeholder: "Enter full name",
    required: true,
    rules: [{ type: "minLength", value: 3 }],
    colSpan: 6,
  },
  {
    type: "field",
    name: "email",
    component: "input-type",
    label: "Email Address",
    placeholder: "name@domain.com",
    required: true,
    rules: [{ type: "email" }],
    props: { type: "email" },
    colSpan: 6,
  },
  {
    type: "field",
    name: "role",
    component: "select",
    label: "Engineering Role",
    required: true,
    colSpan: 12,
    props: {
      options: [
        { value: "architect", label: "Frontend Architect" },
        { value: "senior-fe", label: "Senior Frontend Engineer" },
        { value: "fullstack", label: "Full-Stack Developer" },
      ],
    },
  },
  {
    type: "field",
    name: "agreeTerms",
    component: "checkbox",
    label: "Accept engineering governance terms",
    required: true,
    colSpan: 12,
  },
];

export const JSON_MODE_SCHEMA: Schema = {
  id: "json-mode-onboarding",
  title: "Organization Onboarding (JSON Schema)",
  description:
    "Compiled directly by <Form schema={...} /> into FlowForge 12-column Layout grids and connected controls.",
  layout: { columns: 12, gap: "md" },
  children: [
    {
      type: "field",
      name: "organizationName",
      component: "input",
      label: "Organization Legal Name",
      placeholder: "Acme Technologies GmbH",
      required: true,
      rules: [{ type: "minLength", value: 3 }],
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "contactEmail",
      component: "input-type",
      label: "Primary Contact Email",
      placeholder: "ops@acme.de",
      required: true,
      rules: [{ type: "email" }],
      props: { type: "email" },
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "country",
      component: "select",
      label: "Operating Country",
      required: true,
      colSpan: { base: 12, md: 6 },
      props: {
        options: [
          { value: "de", label: "Germany (DE)" },
          { value: "us", label: "United States (US)" },
          { value: "uk", label: "United Kingdom (UK)" },
        ],
      },
    },
    {
      type: "field",
      name: "department",
      component: "select",
      label: "Regional Hub",
      colSpan: { base: 12, md: 6 },
      props: {
        options: DEPARTMENT_OPTIONS.de,
        placeholder: "Select regional hub...",
      },
      condition: [
        {
          type: "filterOptions",
          parentField: "country",
          optionsMap: DEPARTMENT_OPTIONS,
          resetOnChange: true,
        },
      ],
    },
    {
      type: "field",
      name: "acceptPolicy",
      component: "checkbox",
      label: "I confirm that the organizational metadata is accurate.",
      required: true,
      colSpan: 12,
    },
  ],
};

export const PROFILE_SCHEMA: Schema = {
  id: "user-profile-schema",
  layout: { columns: 12, gap: "md" },
  children: [
    {
      type: "field",
      name: "fullName",
      component: "input",
      label: "Full Name",
      placeholder: "Enter full name",
      required: true,
      rules: [{ type: "minLength", value: 3 }],
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "email",
      component: "input-type",
      label: "Work Email",
      placeholder: "alex@company.com",
      required: true,
      rules: [{ type: "email" }],
      props: { type: "email" },
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "country",
      component: "select",
      label: "Country",
      required: true,
      colSpan: { base: 12, md: 6 },
      props: {
        options: [
          { value: "de", label: "Germany" },
          { value: "us", label: "United States" },
        ],
      },
    },
    {
      type: "field",
      name: "notifyTeam",
      component: "switch",
      label: "Notify Team on Save",
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "notes",
      component: "textarea",
      label: "Notes",
      placeholder: "Optional notes...",
      props: { rows: 2 },
      colSpan: 12,
    },
  ],
};

export const VALIDATION_SCHEMA: Schema = {
  id: "validation-essential-showcase",
  title: "Essential Validation Rules",
  description:
    "All rules execute internally inside Form. Blur any field or edit its value to see live feedback.",
  layout: { columns: 12, gap: "md" },
  children: [
    {
      type: "field",
      name: "requiredField",
      component: "input",
      label: "Required & Non-Empty Text",
      placeholder: "Cannot be empty or whitespace only",
      helperText: "Uses { type: 'required' } + { type: 'trimmed' }",
      required: true,
      rules: [{ type: "trimmed" }],
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "emailField",
      component: "input-type",
      label: "Strict Email Validation",
      placeholder: "Try elahe@gmail.c vs elahe@gmail.com",
      helperText: "Requires valid local-part and >= 2-letter TLD",
      required: true,
      rules: [{ type: "email" }],
      props: { type: "email" },
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "numericScore",
      component: "input",
      label: "Numeric & Range (10 – 100)",
      placeholder: "Enter digits between 10 and 100",
      helperText: "Combines numeric, integer, and between: [10, 100]",
      required: true,
      rules: [
        { type: "numeric" },
        { type: "integer" },
        { type: "between", value: [10, 100] },
      ],
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "accountPassword",
      component: "input-type",
      label: "Password Policy (Min 8 chars + Pattern)",
      placeholder: "At least 8 chars with 1 uppercase & 1 number",
      helperText: "Uses minLength: 8 and regex pattern",
      required: true,
      rules: [
        { type: "minLength", value: 8 },
        {
          type: "pattern",
          value: "^(?=.*[A-Z])(?=.*\\d).+$",
          message: "Must contain at least one uppercase letter and one digit.",
        },
      ],
      props: { type: "password" },
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "confirmTerms",
      component: "checkbox",
      label: "Required Boolean Agreement (Must be checked)",
      required: true,
      colSpan: 12,
    },
  ],
};

export const LIFECYCLE_SCHEMA: Schema = {
  id: "lifecycle-service-schema",
  layout: { columns: 12, gap: "md" },
  children: [
    {
      type: "field",
      name: "workspaceName",
      component: "input",
      label: "Workspace Name (Auto-trimmed in beforeSubmit)",
      required: true,
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "planTier",
      component: "select",
      label: "Subscription Tier",
      colSpan: { base: 12, md: 6 },
      props: {
        options: [
          { value: "starter", label: "Starter" },
          { value: "enterprise", label: "Enterprise" },
        ],
      },
    },
    {
      type: "field",
      name: "internalPreviewNote",
      component: "input",
      label: "UI-Only Note (Stripped in beforeSubmit)",
      placeholder: "Removed before payload reaches service",
      colSpan: 12,
    },
  ],
};

export const DEPENDENCIES_SCHEMA: Schema = {
  id: "dependencies-cascading-schema",
  layout: { columns: 12, gap: "md" },
  children: [
    {
      type: "field",
      name: "country",
      component: "select",
      label: "Country (Cascading Parent)",
      colSpan: { base: 12, md: 6 },
      props: {
        options: [
          { value: "de", label: "Germany (DE)" },
          { value: "us", label: "United States (US)" },
          { value: "uk", label: "United Kingdom (UK)" },
        ],
      },
    },
    {
      type: "field",
      name: "office",
      component: "select",
      label: "Filtered Office (Dependent)",
      colSpan: { base: 12, md: 6 },
      props: {
        options: DEPARTMENT_OPTIONS.de,
      },
      condition: [
        {
          type: "filterOptions",
          parentField: "country",
          optionsMap: DEPARTMENT_OPTIONS,
          resetOnChange: true,
        },
      ],
    },
    {
      type: "field",
      name: "includeBilling",
      component: "switch",
      label: "Show Conditional Billing Section",
      colSpan: 12,
    },
    {
      type: "field",
      name: "vatNumber",
      component: "input",
      label: "VAT Registration ID (Logically Hidden When Off)",
      placeholder: "DE123456789",
      colSpan: 12,
      condition: [
        {
          type: "visible",
          when: {
            field: "includeBilling",
            operator: "equals",
            value: true,
          },
        },
      ],
    },
    {
      type: "section",
      id: "dep-collapse-drawer",
      title: "Spatial Accordion Drawer (Never Triggers clearOnHide)",
      collapsible: true,
      defaultOpen: true,
      colSpan: 12,
      children: [
        {
          type: "field",
          name: "internalMemo",
          component: "input",
          label: "Internal Memo",
          helperText: "Fold this drawer and submit—this value remains intact.",
          colSpan: 12,
        },
      ],
    },
  ],
};

export const BUTTONS_ORDER_SCHEMA: Schema = {
  id: "action-buttons-order-schema",
  layout: { columns: 12, gap: "md" },
  children: [
    {
      type: "field",
      name: "customerName",
      component: "input",
      label: "Customer Name",
      placeholder: "Required to unlock Submit",
      required: true,
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "poNumber",
      component: "input",
      label: "Purchase Order #",
      placeholder: "PO-2026-01",
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "billingEmail",
      component: "input-type",
      label: "Billing Contact Email",
      placeholder: "billing@company.com",
      props: { type: "email" },
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "shippingCountry",
      component: "select",
      label: "Shipping Country",
      colSpan: { base: 12, md: 6 },
      props: {
        options: [
          { value: "de", label: "Germany" },
          { value: "nl", label: "Netherlands" },
          { value: "at", label: "Austria" },
        ],
      },
    },
    {
      type: "field",
      name: "shippingCity",
      component: "input",
      label: "Shipping City",
      placeholder: "Hamburg",
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "postalCode",
      component: "input",
      label: "Postal Code",
      placeholder: "20095",
      colSpan: { base: 12, md: 6 },
    },
    {
      type: "field",
      name: "deliveryNotes",
      component: "textarea",
      label: "Delivery Instructions",
      placeholder: "Dock hours, gate code, or handling notes...",
      props: { rows: 2 },
      colSpan: 12,
    },
    {
      type: "field",
      name: "expressShipping",
      component: "switch",
      label: "Priority Express Dispatch",
      colSpan: 12,
    },
  ],
};

export function buildGallerySchema(noBorder: boolean): Schema {
  return {
    id: "component-gallery-schema",
    layout: { columns: 12, gap: "md" },
    children: [
      {
        type: "field",
        name: "textInput",
        component: "input",
        label: "Input (Clearable)",
        props: { clearable: true, noBorder },
        colSpan: { base: 12, md: 6 },
      },
      {
        type: "field",
        name: "searchInput",
        component: "input-type",
        label: "InputType (Search)",
        props: { type: "search", noBorder },
        colSpan: { base: 12, md: 6 },
      },
      {
        type: "field",
        name: "selectInput",
        component: "select",
        label: "Select (Searchable)",
        props: {
          searchable: true,
          noBorder,
          options: [
            { value: "ts", label: "TypeScript 5" },
            { value: "react", label: "React 19" },
            { value: "vite", label: "Vite" },
          ],
        },
        colSpan: { base: 12, md: 6 },
      },
      {
        type: "field",
        name: "ratingScore",
        component: "starRating",
        label: "Custom Component (Form components prop)",
        colSpan: { base: 12, md: 6 },
      },
      {
        type: "field",
        name: "textareaInput",
        component: "textarea",
        label: "Textarea (Auto-Resize)",
        placeholder: "Grows automatically as you type...",
        props: { autoResize: true, rows: 2, noBorder },
        colSpan: 12,
      },
      {
        type: "field",
        name: "checkboxInput",
        component: "checkbox",
        label: "Checkbox Control",
        props: { description: "With helper description" },
        colSpan: { base: 12, md: 4 },
      },
      {
        type: "field",
        name: "switchInput",
        component: "switch",
        label: "Switch Control",
        props: { description: "Boolean toggle" },
        colSpan: { base: 12, md: 4 },
      },
      {
        type: "field",
        name: "radioInput",
        component: "radio",
        label: "Radio Control",
        props: { description: "Single option" },
        colSpan: { base: 12, md: 4 },
      },
      {
        type: "field",
        name: "groupData",
        component: "group-input",
        label: "GroupInput (Composite Object)",
        props: {
          items: [
            { name: "city", componentName: "Input", label: "City", placeholder: "Hamburg" },
            { name: "postalCode", componentName: "Input", label: "Postal Code", placeholder: "20095" },
          ],
        },
        colSpan: 12,
      },
    ],
  };
}

export const NESTED_LAYOUT_SCHEMA: Schema = {
  id: "nested-layout-showcase",
  title: "Nested Layout Composition",
  description:
    "Outer 12-column grid containing nested sub-layouts for contact details and workspace routing.",
  layout: { columns: 12, gap: "md" },
  children: [
    {
      type: "layout",
      colSpan: { base: 12, lg: 6 },
      layout: { columns: 2, gap: "sm", bordered: true },
      children: [
        {
          type: "field",
          name: "firstName",
          component: "input",
          label: "First Name",
          placeholder: "Enter first name",
          required: true,
          colSpan: 1,
        },
        {
          type: "field",
          name: "lastName",
          component: "input",
          label: "Last Name",
          placeholder: "Enter last name",
          required: true,
          colSpan: 1,
        },
        {
          type: "field",
          name: "workEmail",
          component: "input-type",
          label: "Work Email",
          placeholder: "name@company.com",
          rules: [{ type: "email" }],
          props: { type: "email" },
          colSpan: 2,
        },
      ],
    },
    {
      type: "layout",
      colSpan: { base: 12, lg: 6 },
      layout: { columns: 2, gap: "sm", bordered: true },
      children: [
        {
          type: "field",
          name: "hubRegion",
          component: "select",
          label: "Target Region",
          colSpan: 1,
          props: {
            options: [
              { value: "de", label: "Germany (DE)" },
              { value: "us", label: "United States (US)" },
              { value: "uk", label: "United Kingdom (UK)" },
            ],
          },
        },
        {
          type: "field",
          name: "hubLocation",
          component: "input",
          label: "Office Hub",
          placeholder: "Berlin HQ",
          colSpan: 1,
        },
        {
          type: "field",
          name: "remoteEnabled",
          component: "switch",
          label: "Hybrid / Remote Eligible",
          colSpan: 2,
        },
      ],
    },
  ],
};