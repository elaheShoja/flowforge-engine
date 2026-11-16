import { useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import {
  Button,
  Collapse,
  CollapseGroup,
  Layout,
  Typography,
} from "@/engine/components";
import {
  Form,
  Input,
  InputType,
  Textarea,
  Select,
  Checkbox,
  Switch,
  Radio,
  GroupInput,
  createConnectedField,
  FormServiceRegistry,
  type FormSchema,
  type FieldSchemaNode,
  type CustomButtonConfig,
  type FormButtonsConfig,
  type SerializationMode,
} from "@/engine/form";
import {
  validationRegistry,
  type ValidationRule,
  type ValidationRuleType,
} from "@/engine/validation";
import {
  LiveCodeEditor,
  type LiveCodeTab,
} from "@/shared/components/LiveCodeEditor";
import "../Playground.css";

interface FormGeneratorDemoProps {
  focusId?: string;
  innerFocusId?: string;
}

/* ============================================================================
   Shared Constants & Sample Data
============================================================================ */

const DEPARTMENT_OPTIONS: Record<string, Array<{ value: string; label: string }>> = {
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

const JSON_MODE_SCHEMA: FormSchema = {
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

const JSX_MODE_SOURCE = `<Form
  initialValues={{ fullName: "Alex Mercer", country: "de", notifyTeam: true }}
  submitParam={{ source: "jsx-showcase" }}
  buttons={{
    submit: { label: "Save Profile" },
    cancel: true,
  }}
  onCancel={() => console.log("Cancelled")}
  onSubmit={(payload) => console.log("Submitted:", payload)}
>
  <Layout columns={12} gap="md">
    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <Input
        name="fullName"
        label="Full Name"
        placeholder="Enter full name"
        required
        rules={[{ type: "minLength", value: 3 }]}
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <InputType
        type="email"
        name="email"
        label="Work Email"
        placeholder="alex@company.com"
        required
        rules={[{ type: "email" }]}
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <Select
        name="country"
        label="Country"
        required
        options={[
          { value: "de", label: "Germany" },
          { value: "us", label: "United States" },
        ]}
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <Switch name="notifyTeam" label="Notify Team on Save" />
    </Layout.Item>

    <Layout.Item colSpan={12}>
      <Textarea name="notes" label="Notes" rows={2} placeholder="Optional notes..." />
    </Layout.Item>
  </Layout>
</Form>`;

const VALIDATION_SCHEMA: FormSchema = {
  id: "validation-essential-showcase",
  title: "Essential Validation Rules",
  description:
    "All rules execute through @/engine/validation and validationRegistry. Blur any field or edit its value to see live feedback.",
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

/* ============================================================================
   Custom Connected Component Example (createConnectedField)
============================================================================ */

interface StarRatingProps {
  name?: string;
  label?: string;
  value?: number;
  error?: string;
  disabled?: boolean;
  onChange?: (val: number) => void;
}

function StarRatingControl({
  label = "Service Rating",
  value = 0,
  error,
  disabled,
  onChange,
}: StarRatingProps) {
  return (
    <div className="ff-fg-rating">
      <span className="ff-fg-rating__label">{label}</span>
      <div className="ff-fg-rating__stars" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={disabled}
            aria-label={`${star} Stars`}
            className={clsx(
              "ff-fg-rating__star-btn",
              star <= value && "ff-fg-rating__star-btn--active"
            )}
            onClick={() => onChange?.(star)}
          >
            ★
          </button>
        ))}
      </div>
      {error && <p className="ff-fg-error-text">{error}</p>}
    </div>
  );
}

const ConnectedStarRating = createConnectedField<StarRatingProps, number>(
  StarRatingControl,
  {
    defaultValue: 0,
    valueExtractor: (val) => Number(val),
    touchOnChange: true,
  }
);

/* ============================================================================
   Helper: Build JSX String from Dynamic Playground Config
============================================================================ */

function generateJsxFromConfig(
  formConfig: {
    validationMode: "onBlur" | "onChange" | "onSubmit";
    clearOnHide: boolean;
    enableReinitialize: boolean;
    disabled: boolean;
    serializationMode: SerializationMode;
    stickyButtons: boolean | "mobile";
    submitService: string;
  },
  initialValuesJson: string,
  submitParamJson: string,
  fields: FieldSchemaNode[],
  buttonsConfig: FormButtonsConfig,
  customButtons: CustomButtonConfig[]
): string {
  const fieldLines = fields
    .map((f) => {
      const span = typeof f.colSpan === "number" ? f.colSpan : 12;
      const reqAttr = f.required ? " required" : "";
      const placeholderAttr = f.placeholder
        ? ` placeholder="${f.placeholder}"`
        : "";
      const rulesAttr =
        f.rules && f.rules.length > 0
          ? ` rules={${JSON.stringify(f.rules)}}`
          : "";

      let tag = "Input";
      let extraProps = "";
      if (f.component === "input-type") {
        tag = "InputType";
        extraProps = ` type="${(f.props?.type as string) || "email"}"`;
      } else if (f.component === "textarea") {
        tag = "Textarea";
        extraProps = " rows={3}";
      } else if (f.component === "select") {
        tag = "Select";
        extraProps = ` options={${JSON.stringify(
          f.props?.options ?? [
            { value: "opt1", label: "Option 1" },
            { value: "opt2", label: "Option 2" },
          ]
        )}}`;
      } else if (f.component === "checkbox") {
        tag = "Checkbox";
      } else if (f.component === "switch") {
        tag = "Switch";
      }

      return `    <Layout.Item colSpan={${span}}>
      <${tag} name="${f.name}" label="${f.label ?? f.name}"${extraProps}${placeholderAttr}${reqAttr}${rulesAttr} />
    </Layout.Item>`;
    })
    .join("\n");

  return `<Form
  initialValues={${initialValuesJson}}
  validationMode="${formConfig.validationMode}"
  clearOnHide={${formConfig.clearOnHide}}
  enableReinitialize={${formConfig.enableReinitialize}}
  disabled={${formConfig.disabled}}
  serializationMode="${formConfig.serializationMode}"
  stickyButtons={${JSON.stringify(formConfig.stickyButtons)}}${
    formConfig.submitService ? `\n  submitService="${formConfig.submitService}"` : ""
  }
  submitParam={${submitParamJson}}
  buttons={${JSON.stringify(buttonsConfig)}}
  customButtons={${JSON.stringify(customButtons)}}
  onCancel={() => console.log("Cancelled")}
  onSubmit={(payload) => console.log("Submitted:", payload)}
>
  <Layout columns={12} gap="md">
${fieldLines}
  </Layout>
</Form>`;
}

/* ============================================================================
   Main Component: FormGeneratorDemo
============================================================================ */

export default function FormGeneratorDemo({
  focusId,
  innerFocusId,
}: FormGeneratorDemoProps) {
  const allSectionIds = [
    "demo-playground",
    "demo-json-mode",
    "demo-jsx-mode",
    "demo-validation",
    "demo-lifecycle",
    "demo-dependencies",
    "demo-buttons",
    "demo-components",
  ];

  const [activeSections, setActiveSections] = useState<string[]>(() =>
    focusId && allSectionIds.includes(focusId)
      ? [focusId]
      : ["demo-playground", "demo-json-mode", "demo-jsx-mode", "demo-validation"]
  );

  // Scroll to innerFocusId anchor if provided via deep link
  useEffect(() => {
    if (!innerFocusId) return;
    const el = document.getElementById(innerFocusId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [innerFocusId]);

  /* --------------------------------------------------------------------------
     Live Code Editor Modal State (Reusable W3Schools-Style Window)
  -------------------------------------------------------------------------- */
  const [editorState, setEditorState] = useState<{
    open: boolean;
    title: string;
    subtitle?: string;
    tabs: LiveCodeTab[];
    defaultTabId?: string;
  }>({
    open: false,
    title: "Live Form Code Editor",
    tabs: [],
  });

  const openEditor = (
    title: string,
    subtitle: string,
    tabs: LiveCodeTab[],
    defaultTabId?: string
  ) => {
    setEditorState({
      open: true,
      title,
      subtitle,
      tabs,
      defaultTabId,
    });
  };

  /* --------------------------------------------------------------------------
     Section 1: Interactive Form Playground & Configurator State
  -------------------------------------------------------------------------- */
  const [builderTab, setBuilderTab] = useState<
    "form-props" | "initial-values" | "fields" | "buttons"
  >("fields");

  const [pgFormProps, setPgFormProps] = useState<{
    validationMode: "onBlur" | "onChange" | "onSubmit";
    clearOnHide: boolean;
    enableReinitialize: boolean;
    disabled: boolean;
    serializationMode: SerializationMode;
    stickyButtons: boolean | "mobile";
    submitService: string;
  }>({
    validationMode: "onBlur",
    clearOnHide: true,
    enableReinitialize: true,
    disabled: false,
    serializationMode: "auto",
    stickyButtons: "mobile",
    submitService: "",
  });

  const [pgInitialValuesText, setPgInitialValuesText] = useState<string>(
    JSON.stringify(
      {
        fullName: "Elahe Shoja",
        email: "elahe@flowforge.dev",
        role: "architect",
        agreeTerms: true,
      },
      null,
      2
    )
  );

  const [pgSubmitParamText, setPgSubmitParamText] = useState<string>(
    JSON.stringify({ tenantId: "tenant-100", workspace: "core" }, null, 2)
  );

  const [pgFields, setPgFields] = useState<FieldSchemaNode[]>([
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
  ]);

  const [pgShowSubmit, setPgShowSubmit] = useState(true);
  const [pgSubmitLabel, setPgSubmitLabel] = useState("Save Configuration");
  const [pgShowCancel, setPgShowCancel] = useState(true);
  const [pgCancelLabel, setPgCancelLabel] = useState("Reset / Cancel");
  const [pgCustomButtons, setPgCustomButtons] = useState<CustomButtonConfig[]>([
    {
      id: "pg-draft",
      label: "Save Draft",
      handler: "saveDraft",
      icon: "info",
      variant: "secondary",
    },
  ]);

  const [pgInspectorOutput, setPgInspectorOutput] = useState<unknown>(null);

  const parsedPgInitialValues = useMemo(() => {
    try {
      const parsed = JSON.parse(pgInitialValuesText);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return null;
    }
  }, [pgInitialValuesText]);

  const parsedPgSubmitParam = useMemo(() => {
    try {
      const parsed = JSON.parse(pgSubmitParamText);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return null;
    }
  }, [pgSubmitParamText]);

  const pgButtonsConfig: FormButtonsConfig = useMemo(
    () => ({
      submit: pgShowSubmit ? { label: pgSubmitLabel || "Submit" } : false,
      cancel: pgShowCancel ? { label: pgCancelLabel || "Cancel" } : false,
    }),
    [pgShowSubmit, pgSubmitLabel, pgShowCancel, pgCancelLabel]
  );

  const pgSchema: FormSchema = useMemo(
    () => ({
      id: "interactive-playground-schema",
      layout: { columns: 12, gap: "md" },
      children: pgFields,
    }),
    [pgFields]
  );

  // Add new field helper
  const [newFieldType, setNewFieldType] = useState<string>("input");
  const [newFieldName, setNewFieldName] = useState<string>("");
  const [newFieldLabel, setNewFieldLabel] = useState<string>("");

  const handleAddPlaygroundField = () => {
    const cleanName =
      newFieldName.trim() || `customField_${pgFields.length + 1}`;
    const cleanLabel =
      newFieldLabel.trim() || `Custom Field ${pgFields.length + 1}`;

    const baseNode: FieldSchemaNode = {
      type: "field",
      name: cleanName,
      component: newFieldType,
      label: cleanLabel,
      placeholder: `Enter ${cleanLabel.toLowerCase()}...`,
      colSpan: 6,
      ...(newFieldType === "select"
        ? {
            props: {
              options: [
                { value: "option-a", label: "Option A" },
                { value: "option-b", label: "Option B" },
              ],
            },
          }
        : {}),
      ...(newFieldType === "input-type" ? { props: { type: "email" } } : {}),
    };

    setPgFields((prev) => [...prev, baseNode]);
    setNewFieldName("");
    setNewFieldLabel("");
  };

  /* --------------------------------------------------------------------------
     Section 2 & 3: JSON & JSX Mode Inspector States
  -------------------------------------------------------------------------- */
  const [jsonModeOutput, setJsonModeOutput] = useState<unknown>(null);
  const [jsxModeOutput, setJsxModeOutput] = useState<unknown>(null);
  const [validationOutput, setValidationOutput] = useState<unknown>(null);

  /* --------------------------------------------------------------------------
     Section 5: Lifecycle Actions & Service Integration State
  -------------------------------------------------------------------------- */
  const [lifecycleLogs, setLifecycleLogs] = useState<
    Array<{ step: string; detail: string; time: string }>
  >([]);
  const [lifecycleResponse, setLifecycleResponse] = useState<unknown>(null);

  const appendLifecycleLog = (step: string, detail: string) => {
    setLifecycleLogs((prev) => [
      ...prev,
      {
        step,
        detail,
        time: new Date().toISOString().split("T")[1].replace("Z", ""),
      },
    ]);
  };

  const lifecycleServiceRegistry = useMemo(() => {
    const registry = new FormServiceRegistry();
    registry.register("organization.create", async (payload) => {
      appendLifecycleLog(
        "4. FormServiceRegistry ('organization.create')",
        `Dispatched merged payload: ${JSON.stringify(payload)}`
      );
      await new Promise((resolve) => setTimeout(resolve, 500));
      return {
        status: 201,
        organizationId: "ORG-2026-884",
        received: payload,
      };
    });
    registry.register("draft.archive", async (payload) => {
      appendLifecycleLog(
        "Custom Service Button ('draft.archive')",
        `Archived draft values: ${JSON.stringify(payload)}`
      );
      return { archived: true };
    });
    return registry;
  }, []);

  /* --------------------------------------------------------------------------
     Section 6: Reactive Dependencies, Cascading & clearOnHide State
  -------------------------------------------------------------------------- */
  const [depClearOnHide, setDepClearOnHide] = useState<boolean>(true);
  const [depCountry, setDepCountry] = useState<string>("de");
  const [depShowBilling, setDepShowBilling] = useState<boolean>(false);
  const [depOutput, setDepOutput] = useState<unknown>(null);

  /* --------------------------------------------------------------------------
     Section 7: Buttons & Responsive Viewport Preview State
  -------------------------------------------------------------------------- */
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [buttonsOutput, setButtonsOutput] = useState<unknown>(null);

  /* --------------------------------------------------------------------------
     Section 8: Component & Custom Extensibility Showcase State
  -------------------------------------------------------------------------- */
  const [galleryDisabled, setGalleryDisabled] = useState(false);
  const [galleryNoBorder, setGalleryNoBorder] = useState(false);
  const [galleryOutput, setGalleryOutput] = useState<unknown>(null);

  /* --------------------------------------------------------------------------
     All 24 Validators from validationRegistry
  -------------------------------------------------------------------------- */
  const registeredValidators = useMemo(
    () => validationRegistry.getAll(),
    []
  );

  /* --------------------------------------------------------------------------
     Editor Launchers
  -------------------------------------------------------------------------- */
  const handleOpenPlaygroundEditor = () => {
    const jsonBundle = JSON.stringify(
      {
        formProps: pgFormProps,
        initialValues: parsedPgInitialValues ?? {},
        submitParam: parsedPgSubmitParam ?? {},
        buttons: pgButtonsConfig,
        customButtons: pgCustomButtons,
        schema: pgSchema,
      },
      null,
      2
    );

    const jsxCode = generateJsxFromConfig(
      pgFormProps,
      JSON.stringify(parsedPgInitialValues ?? {}),
      JSON.stringify(parsedPgSubmitParam ?? {}),
      pgFields,
      pgButtonsConfig,
      pgCustomButtons
    );

    openEditor(
      "Interactive Playground — Live Code Editor",
      "Modify formProps, initialValues, buttons, or schema JSON on the left to update the live form on the right.",
      [
        {
          id: "json",
          label: "JSON Configuration & Schema",
          language: "JSON",
          initialCode: jsonBundle,
          renderPreview: (code) => {
            const parsed = JSON.parse(code);
            return (
              <Form
                {...(parsed.formProps ?? {})}
                initialValues={parsed.initialValues ?? {}}
                submitParam={parsed.submitParam ?? {}}
                buttons={parsed.buttons}
                customButtons={parsed.customButtons}
                schema={parsed.schema}
                onCancel={() => setPgInspectorOutput({ action: "cancel" })}
                onSubmit={(payload) =>
                  setPgInspectorOutput({ action: "submit", payload })
                }
              />
            );
          },
        },
        {
          id: "jsx",
          label: "Generated JSX Reference",
          language: "TSX",
          initialCode: jsxCode,
          renderPreview: () => (
            <Form
              {...pgFormProps}
              initialValues={parsedPgInitialValues ?? {}}
              submitParam={parsedPgSubmitParam ?? {}}
              buttons={pgButtonsConfig}
              customButtons={pgCustomButtons}
              schema={pgSchema}
              onCancel={() => setPgInspectorOutput({ action: "cancel" })}
              onSubmit={(payload) =>
                setPgInspectorOutput({ action: "submit", payload })
              }
            />
          ),
        },
      ],
      "json"
    );
  };

  const handleOpenJsonModeEditor = () => {
    const initialJson = JSON.stringify(
      {
        initialValues: {
          organizationName: "FlowForge GmbH",
          country: "de",
        },
        schema: JSON_MODE_SCHEMA,
      },
      null,
      2
    );

    openEditor(
      "JSON Schema Mode — Live Code Editor",
      "Edit initialValues, layout spans, validation rules, or conditional logic in real time.",
      [
        {
          id: "json-schema",
          label: "schema.json",
          language: "JSON",
          initialCode: initialJson,
          renderPreview: (code) => {
            const parsed = JSON.parse(code);
            if (!parsed.schema || !Array.isArray(parsed.schema.children)) {
              throw new Error(
                'Root JSON must contain a "schema" object with a "children" array.'
              );
            }
            return (
              <Form
                initialValues={parsed.initialValues ?? {}}
                schema={parsed.schema}
                onSubmit={(payload) => setJsonModeOutput(payload)}
              />
            );
          },
        },
      ]
    );
  };

  const handleOpenJsxModeEditor = () => {
    const initialJsxConfig = JSON.stringify(
      {
        initialValues: {
          fullName: "Alex Mercer",
          email: "alex@company.com",
          country: "de",
          notifyTeam: true,
        },
        fields: {
          fullNameLabel: "Full Name",
          fullNameMinLength: 3,
          emailLabel: "Work Email",
          notesRows: 2,
          submitLabel: "Save Profile",
          showCancel: true,
        },
      },
      null,
      2
    );

    openEditor(
      "Code-First JSX Mode — Live Code Editor",
      "Inspect the JSX composition and customize live props & initialValues.",
      [
        {
          id: "jsx-source",
          label: "FormComponent.tsx",
          language: "TSX",
          initialCode: JSX_MODE_SOURCE,
          renderPreview: () => (
            <Form
              initialValues={{
                fullName: "Alex Mercer",
                country: "de",
                notifyTeam: true,
              }}
              submitParam={{ source: "jsx-showcase" }}
              buttons={{
                submit: { label: "Save Profile" },
                cancel: true,
              }}
              onCancel={() => setJsxModeOutput({ action: "cancel" })}
              onSubmit={(payload) => setJsxModeOutput(payload)}
            >
              <Layout columns={12} gap="md">
                <Layout.Item colSpan={{ base: 12, md: 6 }}>
                  <Input
                    name="fullName"
                    label="Full Name"
                    placeholder="Enter full name"
                    required
                    rules={[{ type: "minLength", value: 3 }]}
                  />
                </Layout.Item>
                <Layout.Item colSpan={{ base: 12, md: 6 }}>
                  <InputType
                    type="email"
                    name="email"
                    label="Work Email"
                    placeholder="alex@company.com"
                    required
                    rules={[{ type: "email" }]}
                  />
                </Layout.Item>
                <Layout.Item colSpan={{ base: 12, md: 6 }}>
                  <Select
                    name="country"
                    label="Country"
                    required
                    options={[
                      { value: "de", label: "Germany" },
                      { value: "us", label: "United States" },
                    ]}
                  />
                </Layout.Item>
                <Layout.Item colSpan={{ base: 12, md: 6 }}>
                  <Switch name="notifyTeam" label="Notify Team on Save" />
                </Layout.Item>
                <Layout.Item colSpan={12}>
                  <Textarea
                    name="notes"
                    label="Notes"
                    rows={2}
                    placeholder="Optional notes..."
                  />
                </Layout.Item>
              </Layout>
            </Form>
          ),
        },
        {
          id: "jsx-props",
          label: "Live Props & InitialValues",
          language: "JSON",
          initialCode: initialJsxConfig,
          renderPreview: (code) => {
            const parsed = JSON.parse(code);
            const f = parsed.fields ?? {};
            return (
              <Form
                initialValues={parsed.initialValues ?? {}}
                buttons={{
                  submit: { label: f.submitLabel ?? "Save Profile" },
                  cancel: Boolean(f.showCancel),
                }}
                onCancel={() => setJsxModeOutput({ action: "cancel" })}
                onSubmit={(payload) => setJsxModeOutput(payload)}
              >
                <Layout columns={12} gap="md">
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Input
                      name="fullName"
                      label={f.fullNameLabel ?? "Full Name"}
                      required
                      rules={[
                        {
                          type: "minLength",
                          value: Number(f.fullNameMinLength ?? 3),
                        },
                      ]}
                    />
                  </Layout.Item>
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <InputType
                      type="email"
                      name="email"
                      label={f.emailLabel ?? "Work Email"}
                      required
                      rules={[{ type: "email" }]}
                    />
                  </Layout.Item>
                  <Layout.Item colSpan={12}>
                    <Textarea
                      name="notes"
                      label="Notes"
                      rows={Number(f.notesRows ?? 2)}
                    />
                  </Layout.Item>
                </Layout>
              </Form>
            );
          },
        },
      ],
      "jsx-source"
    );
  };

  const handleOpenValidationEditor = () => {
    const initialValidationJson = JSON.stringify(
      {
        validationMode: "onChange",
        schema: VALIDATION_SCHEMA,
      },
      null,
      2
    );

    openEditor(
      "Validation Rules Sandbox — Live Code Editor",
      "Configure any of the 24 validators from validationRegistry (e.g., alpha, numeric, between, pattern, startsWith, multipleOf) and test immediately.",
      [
        {
          id: "validation-json",
          label: "validation-schema.json",
          language: "JSON",
          initialCode: initialValidationJson,
          renderPreview: (code) => {
            const parsed = JSON.parse(code);
            return (
              <Form
                validationMode={parsed.validationMode ?? "onChange"}
                schema={parsed.schema}
                onSubmit={(payload) => setValidationOutput(payload)}
              />
            );
          },
        },
      ]
    );
  };

  return (
    <div className="ff-playground-demo">
      <div className="ff-playground-demo__header">
        <Typography variant="h2">Form Engine & Generator</Typography>
        <Typography variant="body" className="ff-playground-demo__lead">
          Unified <code>&lt;Form /&gt;</code> architecture supporting both metadata
          schemas and code-first JSX, centralized{" "}
          <code>@/engine/validation</code> rules, reactive dependency graphs,
          and engine-managed action buttons.
        </Typography>
      </div>

      <CollapseGroup
        activeIds={activeSections}
        onChange={setActiveSections}
        multiple
      >
        {/* ====================================================================
            1. INTERACTIVE FORM PLAYGROUND & CONFIGURATOR
        ==================================================================== */}
        <Collapse
          id="demo-playground"
          title="1. Interactive Form Playground & Configurator"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Configure all <code>FormProps</code>, define{" "}
              <code>initialValues</code>, add or customize fields, and manage
              action buttons in real time.
            </p>
            <div className="ff-fg-row-actions">
              <span className="ff-fg-anchor-tag">#demo-playground</span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenPlaygroundEditor}
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div className="ff-fg-builder-split">
            {/* Left Configurator Panel */}
            <div className="ff-fg-panel">
              <div className="ff-fg-subtabs" role="tablist">
                <Button
                  size="xs"
                  variant={builderTab === "fields" ? "primary" : "ghost"}
                  onClick={() => setBuilderTab("fields")}
                >
                  Fields ({pgFields.length})
                </Button>
                <Button
                  size="xs"
                  variant={builderTab === "form-props" ? "primary" : "ghost"}
                  onClick={() => setBuilderTab("form-props")}
                >
                  Form Props
                </Button>
                <Button
                  size="xs"
                  variant={
                    builderTab === "initial-values" ? "primary" : "ghost"
                  }
                  onClick={() => setBuilderTab("initial-values")}
                >
                  Initial Values
                </Button>
                <Button
                  size="xs"
                  variant={builderTab === "buttons" ? "primary" : "ghost"}
                  onClick={() => setBuilderTab("buttons")}
                >
                  Buttons
                </Button>
              </div>

              {/* Tab 1: Dynamic Field Builder */}
              {builderTab === "fields" && (
                <div id="playground-fields-config" className="ff-fg-field-list">
                  <div className="ff-fg-field-item">
                    <span className="ff-fg-control-label">
                      Add New Form Field
                    </span>
                    <div className="ff-fg-control-grid">
                      <div className="ff-fg-control-item">
                        <label className="ff-fg-control-label">Component</label>
                        <select
                          className="ff-fg-select"
                          value={newFieldType}
                          onChange={(e) => setNewFieldType(e.target.value)}
                        >
                          <option value="input">input</option>
                          <option value="input-type">input-type (email)</option>
                          <option value="select">select</option>
                          <option value="textarea">textarea</option>
                          <option value="checkbox">checkbox</option>
                          <option value="switch">switch</option>
                        </select>
                      </div>
                      <div className="ff-fg-control-item">
                        <label className="ff-fg-control-label">Field Name</label>
                        <input
                          className="ff-fg-input"
                          placeholder="e.g. department"
                          value={newFieldName}
                          onChange={(e) => setNewFieldName(e.target.value)}
                        />
                      </div>
                      <div className="ff-fg-control-item">
                        <label className="ff-fg-control-label">Label</label>
                        <input
                          className="ff-fg-input"
                          placeholder="e.g. Department"
                          value={newFieldLabel}
                          onChange={(e) => setNewFieldLabel(e.target.value)}
                        />
                      </div>
                      <div className="ff-fg-control-item">
                        <label className="ff-fg-control-label">Action</label>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={handleAddPlaygroundField}
                        >
                          + Add Field
                        </Button>
                      </div>
                    </div>
                  </div>

                  {pgFields.map((field, idx) => (
                    <div key={field.name} className="ff-fg-field-item">
                      <div className="ff-fg-field-item__header">
                        <div className="ff-fg-field-item__meta">
                          <span className="ff-fg-pill">{field.component}</span>
                          <span className="ff-fg-pill ff-fg-pill--neutral">
                            name: {field.name}
                          </span>
                        </div>
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() =>
                            setPgFields((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                        >
                          Remove
                        </Button>
                      </div>

                      <div className="ff-fg-control-grid">
                        <div className="ff-fg-control-item">
                          <label className="ff-fg-control-label">Label</label>
                          <input
                            className="ff-fg-input"
                            value={field.label ?? ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPgFields((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, label: val } : item
                                )
                              );
                            }}
                          />
                        </div>

                        <div className="ff-fg-control-item">
                          <label className="ff-fg-control-label">
                            Grid ColSpan (1–12)
                          </label>
                          <select
                            className="ff-fg-select"
                            value={
                              typeof field.colSpan === "number"
                                ? field.colSpan
                                : 12
                            }
                            onChange={(e) => {
                              const span = Number(e.target.value) as 4 | 6 | 8 | 12;
                              setPgFields((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, colSpan: span } : item
                                )
                              );
                            }}
                          >
                            <option value={4}>4 Columns (1/3)</option>
                            <option value={6}>6 Columns (1/2)</option>
                            <option value={8}>8 Columns (2/3)</option>
                            <option value={12}>12 Columns (Full)</option>
                          </select>
                        </div>

                        <div className="ff-fg-control-item">
                          <label className="ff-fg-control-label">
                            Quick Validation Rule
                          </label>
                          <select
                            className="ff-fg-select"
                            value={field.rules?.[0]?.type ?? ""}
                            onChange={(e) => {
                              const ruleType = e.target.value as
                                | ValidationRuleType
                                | "";
                              const nextRules: ValidationRule[] = ruleType
                                ? [
                                    {
                                      type: ruleType,
                                      ...(ruleType === "minLength"
                                        ? { value: 3 }
                                        : {}),
                                    },
                                  ]
                                : [];
                              setPgFields((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, rules: nextRules }
                                    : item
                                )
                              );
                            }}
                          >
                            <option value="">None</option>
                            <option value="email">email</option>
                            <option value="minLength">minLength (3)</option>
                            <option value="numeric">numeric</option>
                            <option value="alpha">alpha</option>
                            <option value="alphaNumeric">alphaNumeric</option>
                          </select>
                        </div>

                        <div className="ff-fg-control-item">
                          <label className="ff-fg-control-label">
                            Constraints
                          </label>
                          <label className="ff-fg-checkbox-row">
                            <input
                              type="checkbox"
                              checked={Boolean(field.required)}
                              onChange={(e) => {
                                const req = e.target.checked;
                                setPgFields((prev) =>
                                  prev.map((item, i) =>
                                    i === idx
                                      ? { ...item, required: req }
                                      : item
                                  )
                                );
                              }}
                            />
                            Required field
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 2: Form-Level TypeScript API Properties */}
              {builderTab === "form-props" && (
                <div id="playground-form-props" className="ff-fg-field-list">
                  <div className="ff-fg-control-grid">
                    <div className="ff-fg-control-item">
                      <label className="ff-fg-control-label">
                        validationMode
                      </label>
                      <select
                        className="ff-fg-select"
                        value={pgFormProps.validationMode}
                        onChange={(e) =>
                          setPgFormProps((p) => ({
                            ...p,
                            validationMode: e.target.value as
                              | "onBlur"
                              | "onChange"
                              | "onSubmit",
                          }))
                        }
                      >
                        <option value="onBlur">onBlur (default)</option>
                        <option value="onChange">onChange</option>
                        <option value="onSubmit">onSubmit</option>
                      </select>
                    </div>

                    <div className="ff-fg-control-item">
                      <label className="ff-fg-control-label">
                        serializationMode
                      </label>
                      <select
                        className="ff-fg-select"
                        value={pgFormProps.serializationMode}
                        onChange={(e) =>
                          setPgFormProps((p) => ({
                            ...p,
                            serializationMode: e.target
                              .value as SerializationMode,
                          }))
                        }
                      >
                        <option value="auto">auto (JSON / FormData)</option>
                        <option value="json">json</option>
                        <option value="formData">formData</option>
                      </select>
                    </div>

                    <div className="ff-fg-control-item">
                      <label className="ff-fg-control-label">
                        stickyButtons
                      </label>
                      <select
                        className="ff-fg-select"
                        value={String(pgFormProps.stickyButtons)}
                        onChange={(e) => {
                          const v = e.target.value;
                          setPgFormProps((p) => ({
                            ...p,
                            stickyButtons:
                              v === "true"
                                ? true
                                : v === "false"
                                ? false
                                : "mobile",
                          }));
                        }}
                      >
                        <option value="mobile">&quot;mobile&quot; (default)</option>
                        <option value="true">true (always fixed)</option>
                        <option value="false">false (inline flow)</option>
                      </select>
                    </div>

                    <div className="ff-fg-control-item">
                      <label className="ff-fg-control-label">
                        submitService
                      </label>
                      <input
                        className="ff-fg-input"
                        placeholder="Optional service key"
                        value={pgFormProps.submitService}
                        onChange={(e) =>
                          setPgFormProps((p) => ({
                            ...p,
                            submitService: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>

                  <label className="ff-fg-checkbox-row">
                    <input
                      type="checkbox"
                      checked={pgFormProps.clearOnHide}
                      onChange={(e) =>
                        setPgFormProps((p) => ({
                          ...p,
                          clearOnHide: e.target.checked,
                        }))
                      }
                    />
                    clearOnHide (Purge hidden field values on falling edge)
                  </label>

                  <label className="ff-fg-checkbox-row">
                    <input
                      type="checkbox"
                      checked={pgFormProps.enableReinitialize}
                      onChange={(e) =>
                        setPgFormProps((p) => ({
                          ...p,
                          enableReinitialize: e.target.checked,
                        }))
                      }
                    />
                    enableReinitialize (Reset form when initialValues changes)
                  </label>

                  <label className="ff-fg-checkbox-row">
                    <input
                      type="checkbox"
                      checked={pgFormProps.disabled}
                      onChange={(e) =>
                        setPgFormProps((p) => ({
                          ...p,
                          disabled: e.target.checked,
                        }))
                      }
                    />
                    disabled (Disable entire fieldset and action bar)
                  </label>

                  <div className="ff-fg-control-item">
                    <label className="ff-fg-control-label">
                      submitParam (External Context Overrides JSON)
                    </label>
                    <textarea
                      className="ff-fg-textarea ff-fg-textarea--mono"
                      value={pgSubmitParamText}
                      onChange={(e) => setPgSubmitParamText(e.target.value)}
                    />
                    {parsedPgSubmitParam === null && (
                      <p className="ff-fg-error-text">
                        Invalid JSON in submitParam
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 3: Dedicated Initial Values Editor */}
              {builderTab === "initial-values" && (
                <div
                  id="playground-initial-values"
                  className="ff-fg-field-list"
                >
                  <p className="ff-fg-panel__subtext">
                    Define <code>initialValues</code> passed to{" "}
                    <code>&lt;Form initialValues=&#123;...&#125; /&gt;</code>.
                    When <code>enableReinitialize</code> is enabled, changes
                    here immediately re-seed the store.
                  </p>
                  <textarea
                    className="ff-fg-textarea ff-fg-textarea--mono"
                    value={pgInitialValuesText}
                    onChange={(e) => setPgInitialValuesText(e.target.value)}
                  />
                  {parsedPgInitialValues === null && (
                    <p className="ff-fg-error-text">
                      Invalid JSON object in initialValues
                    </p>
                  )}
                </div>
              )}

              {/* Tab 4: Action Buttons Configurator */}
              {builderTab === "buttons" && (
                <div id="playground-buttons-config" className="ff-fg-field-list">
                  <div className="ff-fg-field-item">
                    <label className="ff-fg-checkbox-row">
                      <input
                        type="checkbox"
                        checked={pgShowSubmit}
                        onChange={(e) => setPgShowSubmit(e.target.checked)}
                      />
                      Include Public Submit Button
                    </label>
                    {pgShowSubmit && (
                      <div className="ff-fg-control-item">
                        <label className="ff-fg-control-label">
                          Submit Button Label
                        </label>
                        <input
                          className="ff-fg-input"
                          value={pgSubmitLabel}
                          onChange={(e) => setPgSubmitLabel(e.target.value)}
                        />
                      </div>
                    )}
                  </div>

                  <div className="ff-fg-field-item">
                    <label className="ff-fg-checkbox-row">
                      <input
                        type="checkbox"
                        checked={pgShowCancel}
                        onChange={(e) => setPgShowCancel(e.target.checked)}
                      />
                      Include Public Cancel Button
                    </label>
                    {pgShowCancel && (
                      <div className="ff-fg-control-item">
                        <label className="ff-fg-control-label">
                          Cancel Button Label
                        </label>
                        <input
                          className="ff-fg-input"
                          value={pgCancelLabel}
                          onChange={(e) => setPgCancelLabel(e.target.value)}
                        />
                      </div>
                    )}
                  </div>

                  <div className="ff-fg-field-item">
                    <div className="ff-fg-field-item__header">
                      <span className="ff-fg-control-label">
                        Custom Buttons ({pgCustomButtons.length})
                      </span>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() =>
                          setPgCustomButtons((prev) => [
                            ...prev,
                            {
                              id: `custom-${Date.now()}`,
                              label: `Action ${prev.length + 1}`,
                              handler: "saveDraft",
                              icon: "check",
                              variant: "ghost",
                            },
                          ])
                        }
                      >
                        + Add Custom Button
                      </Button>
                    </div>

                    {pgCustomButtons.map((btn, idx) => (
                      <div key={btn.id ?? idx} className="ff-fg-control-grid">
                        <input
                          className="ff-fg-input"
                          value={btn.label}
                          placeholder="Button Label"
                          onChange={(e) => {
                            const val = e.target.value;
                            setPgCustomButtons((prev) =>
                              prev.map((b, i) =>
                                i === idx ? { ...b, label: val } : b
                              )
                            );
                          }}
                        />
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() =>
                            setPgCustomButtons((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Live Rendered Preview & Payload Inspector */}
            <div className="ff-fg-field-list">
              <div className="ff-fg-card">
                <Form
                  schema={pgSchema}
                  initialValues={parsedPgInitialValues ?? {}}
                  validationMode={pgFormProps.validationMode}
                  clearOnHide={pgFormProps.clearOnHide}
                  enableReinitialize={pgFormProps.enableReinitialize}
                  disabled={pgFormProps.disabled}
                  serializationMode={pgFormProps.serializationMode}
                  stickyButtons={pgFormProps.stickyButtons}
                  submitService={pgFormProps.submitService || undefined}
                  submitParam={parsedPgSubmitParam ?? undefined}
                  buttons={pgButtonsConfig}
                  customButtons={pgCustomButtons}
                  buttonHandlers={{
                    saveDraft: (values) =>
                      setPgInspectorOutput({
                        event: "customButton:saveDraft",
                        values,
                      }),
                  }}
                  onCancel={() =>
                    setPgInspectorOutput({
                      event: "publicButton:cancel",
                      timestamp: new Date().toISOString(),
                    })
                  }
                  onSubmit={async (payload) => {
                    await new Promise((r) => setTimeout(r, 400));
                    setPgInspectorOutput({
                      event: "onSubmit",
                      timestamp: new Date().toISOString(),
                      payload,
                    });
                  }}
                />
              </div>

              <div className="ff-fg-panel">
                <h4 className="ff-fg-panel__title">
                  Playground Action & Payload Output
                </h4>
                {pgInspectorOutput ? (
                  <pre className="ff-fg-code-output">
                    {JSON.stringify(pgInspectorOutput, null, 2)}
                  </pre>
                ) : (
                  <div className="ff-fg-empty-box">
                    Interact with the form above and click Submit, Cancel, or a
                    custom button to inspect the serialized output.
                  </div>
                )}
              </div>
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            2. METADATA SCHEMA (JSON) MODE
        ==================================================================== */}
        <Collapse id="demo-json-mode" title="2. Metadata Schema (JSON) Mode">
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Pass a declarative <code>FormSchema</code> object to{" "}
              <code>&lt;Form schema=&#123;...&#125; /&gt;</code>. The engine
              compiles container layouts, sections, cascading option rules, and
              connected controls automatically.
            </p>
            <div className="ff-fg-row-actions">
              <span className="ff-fg-anchor-tag">#demo-json-mode</span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenJsonModeEditor}
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                schema={JSON_MODE_SCHEMA}
                initialValues={{
                  organizationName: "FlowForge GmbH",
                  country: "de",
                }}
                buttons={{
                  submit: { label: "Register Organization" },
                  cancel: true,
                }}
                onCancel={() => setJsonModeOutput({ action: "cancelled" })}
                onSubmit={async (payload) => {
                  await new Promise((r) => setTimeout(r, 400));
                  setJsonModeOutput(payload);
                }}
              />
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">JSON Schema Output</h4>
              <p className="ff-fg-panel__subtext">
                Click <strong>View Code in Editor</strong> to modify the JSON
                schema structure, grid spans, or rules live.
              </p>
              {jsonModeOutput ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(jsonModeOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Complete required fields and submit to inspect the JSON
                  payload.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            3. CODE-FIRST JSX MODE
        ==================================================================== */}
        <Collapse id="demo-jsx-mode" title="3. Code-First JSX Mode">
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Compose connected FlowForge controls (<code>&lt;Input /&gt;</code>,{" "}
              <code>&lt;Select /&gt;</code>, <code>&lt;Switch /&gt;</code>,{" "}
              <code>&lt;Textarea /&gt;</code>) directly inside{" "}
              <code>&lt;Form&gt;</code> and <code>&lt;Layout&gt;</code> without
              intermediate field wrappers.
            </p>
            <div className="ff-fg-row-actions">
              <span className="ff-fg-anchor-tag">#demo-jsx-mode</span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenJsxModeEditor}
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                initialValues={{
                  fullName: "Alex Mercer",
                  country: "de",
                  notifyTeam: true,
                }}
                submitParam={{ source: "jsx-showcase" }}
                buttons={{
                  submit: { label: "Save Profile" },
                  cancel: true,
                }}
                onCancel={() => setJsxModeOutput({ action: "cancelled" })}
                onSubmit={async (payload) => {
                  await new Promise((r) => setTimeout(r, 400));
                  setJsxModeOutput(payload);
                }}
              >
                <Layout columns={12} gap="md">
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Input
                      name="fullName"
                      label="Full Name"
                      placeholder="Enter full name"
                      required
                      rules={[{ type: "minLength", value: 3 }]}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <InputType
                      type="email"
                      name="email"
                      label="Work Email"
                      placeholder="alex@company.com"
                      required
                      rules={[{ type: "email" }]}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Select
                      name="country"
                      label="Country"
                      required
                      options={[
                        { value: "de", label: "Germany" },
                        { value: "us", label: "United States" },
                      ]}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Switch name="notifyTeam" label="Notify Team on Save" />
                  </Layout.Item>

                  <Layout.Item colSpan={12}>
                    <Textarea
                      name="notes"
                      label="Notes"
                      rows={2}
                      placeholder="Optional notes..."
                    />
                  </Layout.Item>
                </Layout>
              </Form>
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Code-First JSX Output</h4>
              <p className="ff-fg-panel__subtext">
                Click <strong>View Code in Editor</strong> to inspect the JSX
                composition and edit props live.
              </p>
              {jsxModeOutput ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(jsxModeOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Enter a valid email address and submit to inspect the merged
                  payload.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            4. VALIDATION SHOWCASE & COMPLETE VALIDATOR REGISTRY
        ==================================================================== */}
        <Collapse
          id="demo-validation"
          title="4. Validation Showcase & Supported Validators"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Zero validation duplication: all rules execute through{" "}
              <code>@/engine/validation</code> and{" "}
              <code>validationRegistry</code>. Below is the complete list of{" "}
              <strong>{registeredValidators.length} registered validators</strong>{" "}
              followed by an interactive form demonstrating essential rules.
            </p>
            <div className="ff-fg-row-actions">
              <span className="ff-fg-anchor-tag">#demo-validation</span>
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenValidationEditor}
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div
            id="validation-supported-list"
            className="ff-fg-validator-catalog"
          >
            {registeredValidators.map((ruleDef) => (
              <div key={ruleDef.type} className="ff-fg-validator-card">
                <div className="ff-fg-validator-card__header">
                  <span className="ff-fg-validator-card__name">
                    {ruleDef.type}
                  </span>
                  {ruleDef.requiresValue && (
                    <span className="ff-fg-pill ff-fg-pill--neutral">
                      value
                    </span>
                  )}
                </div>
                <p className="ff-fg-validator-card__desc">
                  {ruleDef.description}
                </p>
              </div>
            ))}
          </div>

          <div id="validation-essential-form" className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                schema={VALIDATION_SCHEMA}
                validationMode="onChange"
                buttons={{ submit: { label: "Verify & Submit" } }}
                onSubmit={(payload) => setValidationOutput(payload)}
              />
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Validation Behavior</h4>
              <p className="ff-fg-panel__subtext">
                The Submit button remains disabled until every required, email,
                numeric range, and password rule passes. Open{" "}
                <strong>View Code in Editor</strong> to test any of the{" "}
                {registeredValidators.length} validators above.
              </p>
              {validationOutput ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(validationOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  All rules must pass before submission unlocks.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            5. FORM ACTIONS, LIFECYCLE HOOKS & SERVICE INTEGRATION
        ==================================================================== */}
        <Collapse
          id="demo-lifecycle"
          title="5. Form Actions, Lifecycle Hooks & Service Integration"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Demonstrates the deterministic execution order:{" "}
              <code>1. validateForm</code> &rarr; <code>2. beforeSubmit</code>{" "}
              &rarr; <code>3. serializePayload + submitParam</code> &rarr;{" "}
              <code>4. FormServiceRegistry / onSubmit</code> &rarr;{" "}
              <code>5. onSubmitSuccess / onSubmitError</code>.
            </p>
            <div className="ff-fg-row-actions">
              <span className="ff-fg-anchor-tag">#demo-lifecycle</span>
              <Button
                size="xs"
                variant="ghost"
                onClick={() => {
                  setLifecycleLogs([]);
                  setLifecycleResponse(null);
                }}
              >
                Clear Log
              </Button>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                initialValues={{
                  workspaceName: "  flowforge-enterprise  ",
                  planTier: "enterprise",
                }}
                submitService="organization.create"
                submitParam={{ region: "eu-central-1", apiVersion: "v2" }}
                serviceRegistry={lifecycleServiceRegistry}
                buttons={{
                  submit: { label: "Dispatch to Service" },
                  cancel: true,
                }}
                customButtons={[
                  {
                    id: "archive-draft",
                    label: "Archive Draft (Service)",
                    handler: "draft.archive",
                    icon: "info",
                    variant: "secondary",
                  },
                ]}
                beforeSubmit={async (values) => {
                  const trimmed = String(values.workspaceName ?? "").trim();
                  const transformed = {
                    ...values,
                    workspaceName: trimmed,
                    normalizedSlug: trimmed.toLowerCase().replace(/\s+/g, "-"),
                  };
                  appendLifecycleLog(
                    "2. beforeSubmit Hook",
                    `Transformed raw values -> ${JSON.stringify(transformed)}`
                  );
                  return transformed;
                }}
                onSubmitSuccess={(response) => {
                  appendLifecycleLog(
                    "5. onSubmitSuccess Callback",
                    "Service resolved with HTTP 201."
                  );
                  setLifecycleResponse(response);
                }}
                onSubmitError={(err) => {
                  appendLifecycleLog(
                    "5. onSubmitError Callback",
                    String(err)
                  );
                }}
                onCancel={() => {
                  appendLifecycleLog(
                    "Cancel Action",
                    "User triggered onCancel handler."
                  );
                }}
              >
                <Layout columns={12} gap="md">
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Input
                      name="workspaceName"
                      label="Workspace Name (Auto-trimmed in beforeSubmit)"
                      required
                    />
                  </Layout.Item>
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Select
                      name="planTier"
                      label="Subscription Tier"
                      options={[
                        { value: "starter", label: "Starter" },
                        { value: "enterprise", label: "Enterprise" },
                      ]}
                    />
                  </Layout.Item>
                </Layout>
              </Form>
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Execution Order Timeline</h4>
              {lifecycleLogs.length > 0 ? (
                <div className="ff-fg-timeline">
                  {lifecycleLogs.map((entry, idx) => (
                    <div key={idx} className="ff-fg-timeline__step">
                      <div className="ff-fg-timeline__step-head">
                        <span>{entry.step}</span>
                        <span className="ff-fg-timeline__step-time">
                          {entry.time}
                        </span>
                      </div>
                      <p className="ff-fg-panel__subtext">{entry.detail}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="ff-fg-empty-box">
                  Click <strong>Dispatch to Service</strong> or{" "}
                  <strong>Archive Draft</strong> to trace each lifecycle hook in
                  real time.
                </div>
              )}

              {lifecycleResponse && (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(lifecycleResponse, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            6. REACTIVE DEPENDENCIES, CASCADING & CLEAR-ON-HIDE
        ==================================================================== */}
        <Collapse
          id="demo-dependencies"
          title="6. Reactive Dependencies, Cascading & clearOnHide"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Compare logical visibility purging (<code>clearOnHide</code>) with
              spatial <code>&lt;Collapse&gt;</code> drawers, which preserve
              field values when folded.
            </p>
            <div className="ff-fg-row-actions">
              <span className="ff-fg-anchor-tag">#demo-dependencies</span>
              <label className="ff-fg-checkbox-row">
                <input
                  type="checkbox"
                  checked={depClearOnHide}
                  onChange={(e) => setDepClearOnHide(e.target.checked)}
                />
                Form clearOnHide ({String(depClearOnHide)})
              </label>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                clearOnHide={depClearOnHide}
                initialValues={{
                  country: "de",
                  vatNumber: "DE99887766",
                  internalMemo: "Preserved even when Collapse drawer closes",
                }}
                buttons={{ submit: { label: "Inspect Active Values" } }}
                onSubmit={(payload) => setDepOutput(payload)}
              >
                <Layout columns={12} gap="md">
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Select
                      name="country"
                      label="Country (Cascading Parent)"
                      options={[
                        { value: "de", label: "Germany (DE)" },
                        { value: "us", label: "United States (US)" },
                        { value: "uk", label: "United Kingdom (UK)" },
                      ]}
                      onChange={(val) => setDepCountry(val)}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Select
                      name="office"
                      label="Filtered Office (Dependent)"
                      options={DEPARTMENT_OPTIONS[depCountry] ?? []}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={12}>
                    <Switch
                      name="includeBilling"
                      label="Show Conditional Billing Section"
                      onChange={setDepShowBilling}
                    />
                  </Layout.Item>

                  {depShowBilling && (
                    <Layout.Item colSpan={12}>
                      <Input
                        name="vatNumber"
                        label="VAT Registration ID (Logically Hidden When Off)"
                        placeholder="DE123456789"
                      />
                    </Layout.Item>
                  )}

                  <Layout.Item colSpan={12}>
                    <Collapse
                      id="dep-collapse-drawer"
                      title="Spatial Accordion Drawer (Never Triggers clearOnHide)"
                      defaultOpen
                    >
                      <Input
                        name="internalMemo"
                        label="Internal Memo"
                        helperText="Fold this drawer and submit—this value remains intact."
                      />
                    </Collapse>
                  </Layout.Item>
                </Layout>
              </Form>
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Submitted Payload State</h4>
              <p className="ff-fg-panel__subtext">
                Toggle <strong>Show Conditional Billing Section</strong> on,
                type a VAT ID, toggle it off, and submit to observe{" "}
                <code>clearOnHide={String(depClearOnHide)}</code>.
              </p>
              {depOutput ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(depOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Click <strong>Inspect Active Values</strong> to view the
                  resulting payload.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            7. BUTTONS & RESPONSIVE MOBILE VIEWPORT BEHAVIOR
        ==================================================================== */}
        <Collapse
          id="demo-buttons"
          title="7. Action Buttons & Responsive Mobile Behavior"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Managed <code>FormActionBar</code> enforces validation-blocked
              submit states, loading spinners, public button overrides, custom
              buttons, and sticky bottom positioning on mobile viewports.
            </p>
            <div className="ff-fg-row-actions">
              <span className="ff-fg-anchor-tag">#demo-buttons</span>
              <Button
                size="xs"
                variant={viewportMode === "desktop" ? "primary" : "outline"}
                onClick={() => setViewportMode("desktop")}
              >
                Desktop View
              </Button>
              <Button
                size="xs"
                variant={viewportMode === "mobile" ? "primary" : "outline"}
                onClick={() => setViewportMode("mobile")}
              >
                Mobile View (375px Sticky)
              </Button>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-viewport-stage">
              <div
                className={clsx(
                  "ff-fg-viewport-frame",
                  viewportMode === "mobile" && "ff-fg-viewport-frame--mobile"
                )}
              >
                <Form
                  stickyButtons={viewportMode === "mobile" ? true : "mobile"}
                  buttons={{
                    submit: {
                      label: "Confirm Order",
                      loadingLabel: "Submitting...",
                      icon: "check",
                    },
                    cancel: {
                      label: "Discard",
                      icon: "close",
                    },
                  }}
                  customButtons={[
                    {
                      id: "preview-quote",
                      label: "Preview Quote",
                      handler: "previewQuote",
                      icon: "info",
                      variant: "secondary",
                    },
                  ]}
                  buttonHandlers={{
                    previewQuote: (values) =>
                      setButtonsOutput({
                        action: "custom:previewQuote",
                        values,
                      }),
                  }}
                  onCancel={() =>
                    setButtonsOutput({ action: "public:cancel" })
                  }
                  onSubmit={async (payload) => {
                    await new Promise((r) => setTimeout(r, 900));
                    setButtonsOutput({ action: "public:submit", payload });
                  }}
                >
                  <Layout columns={12} gap="md">
                    <Layout.Item colSpan={{ base: 12, md: 6 }}>
                      <Input
                        name="customerName"
                        label="Customer Name"
                        placeholder="Required to unlock Submit"
                        required
                      />
                    </Layout.Item>
                    <Layout.Item colSpan={{ base: 12, md: 6 }}>
                      <Input
                        name="poNumber"
                        label="Purchase Order #"
                        placeholder="PO-2026-01"
                      />
                    </Layout.Item>
                  </Layout>
                </Form>
              </div>
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Button Event Inspector</h4>
              <p className="ff-fg-panel__subtext">
                Notice how <strong>Confirm Order</strong> stays disabled while
                Customer Name is empty, shows a spinner while submitting, and
                docks to the bottom bar in Mobile View.
              </p>
              {buttonsOutput ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(buttonsOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Click any button in the preview frame to inspect its event.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            8. COMPONENT & CUSTOM EXTENSIBILITY SHOWCASE
        ==================================================================== */}
        <Collapse
          id="demo-components"
          title="8. Component Gallery & Custom Field Extensibility"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Showcases all built-in connected controls alongside a custom{" "}
              <code>StarRating</code> widget connected via{" "}
              <code>createConnectedField</code>.
            </p>
            <div className="ff-fg-row-actions">
              <span className="ff-fg-anchor-tag">#demo-components</span>
              <label className="ff-fg-checkbox-row">
                <input
                  type="checkbox"
                  checked={galleryDisabled}
                  onChange={(e) => setGalleryDisabled(e.target.checked)}
                />
                Disabled
              </label>
              <label className="ff-fg-checkbox-row">
                <input
                  type="checkbox"
                  checked={galleryNoBorder}
                  onChange={(e) => setGalleryNoBorder(e.target.checked)}
                />
                No Border
              </label>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                disabled={galleryDisabled}
                initialValues={{
                  textInput: "Standard Input",
                  searchInput: "FlowForge",
                  selectInput: "ts",
                  switchInput: true,
                  checkboxInput: true,
                  radioInput: true,
                  ratingScore: 4,
                  groupData: { city: "Hamburg", postalCode: "20095" },
                }}
                buttons={{ submit: { label: "Inspect All Controls" } }}
                onSubmit={(payload) => setGalleryOutput(payload)}
              >
                <Layout columns={12} gap="md">
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Input
                      name="textInput"
                      label="Input (Clearable)"
                      clearable
                      noBorder={galleryNoBorder}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <InputType
                      type="search"
                      name="searchInput"
                      label="InputType (Search)"
                      noBorder={galleryNoBorder}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Select
                      name="selectInput"
                      label="Select (Searchable)"
                      searchable
                      noBorder={galleryNoBorder}
                      options={[
                        { value: "ts", label: "TypeScript 5" },
                        { value: "react", label: "React 19" },
                        { value: "vite", label: "Vite" },
                      ]}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <ConnectedStarRating
                      name="ratingScore"
                      label="Custom Component (createConnectedField)"
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={12}>
                    <Textarea
                      name="textareaInput"
                      label="Textarea (Auto-Resize)"
                      autoResize
                      rows={2}
                      noBorder={galleryNoBorder}
                      placeholder="Grows automatically as you type..."
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 4 }}>
                    <Checkbox
                      name="checkboxInput"
                      label="Checkbox Control"
                      description="With helper description"
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 4 }}>
                    <Switch
                      name="switchInput"
                      label="Switch Control"
                      description="Boolean toggle"
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 4 }}>
                    <Radio
                      name="radioInput"
                      label="Radio Control"
                      description="Single option"
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={12}>
                    <GroupInput
                      name="groupData"
                      label="GroupInput (Composite Object)"
                      items={[
                        {
                          name: "city",
                          componentName: "Input",
                          label: "City",
                          placeholder: "Hamburg",
                        },
                        {
                          name: "postalCode",
                          componentName: "Input",
                          label: "Postal Code",
                          placeholder: "20095",
                        },
                      ]}
                    />
                  </Layout.Item>
                </Layout>
              </Form>
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Component State Output</h4>
              <p className="ff-fg-panel__subtext">
                Demonstrates uniform value serialization across primitive
                inputs, booleans, composite <code>GroupInput</code> objects, and
                custom <code>createConnectedField</code> widgets.
              </p>
              {galleryOutput ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(galleryOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Click <strong>Inspect All Controls</strong> to view the
                  combined output.
                </div>
              )}
            </div>
          </div>
        </Collapse>
      </CollapseGroup>

      {/* Reusable W3Schools-Style Live Code Editor Window */}
      <LiveCodeEditor
        open={editorState.open}
        title={editorState.title}
        subtitle={editorState.subtitle}
        tabs={editorState.tabs}
        defaultTabId={editorState.defaultTabId}
        onClose={() => setEditorState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}