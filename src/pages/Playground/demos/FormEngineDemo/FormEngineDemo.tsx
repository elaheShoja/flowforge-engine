import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import clsx from "clsx";
import {
  Button,
  Checkbox,
  Collapse,
  CollapseGroup,
  Input,
  Select,
  Textarea,
  Typography,
} from "@/engine/components";
import { Form, type Schema } from "@/engine/form";
import { LiveCodeEditor } from "@/shared/components";
import {
  BUTTONS_ORDER_SCHEMA,
  DEPENDENCIES_SCHEMA,
  INITIAL_PLAYGROUND_FIELDS,
  JSON_MODE_SCHEMA,
  LIFECYCLE_SCHEMA,
  NESTED_LAYOUT_SCHEMA,
  PROFILE_SCHEMA,
  SUPPORTED_VALIDATORS,
  VALIDATION_SCHEMA,
  buildGallerySchema,
} from "./schemas/demoSchemas";
import { useFormDemoEditor } from "./editor/useFormDemoEditor";
import "../../Playground.css";
import "./FormEngineDemo.css";

interface FormEngineDemoProps {
  focusId?: string;
  innerFocusId?: string;
}

const ALL_SECTION_IDS = [
  "demo-playground",
  "demo-json-mode",
  "demo-jsx-mode",
  "demo-nested-layout",
  "demo-validation",
  "demo-lifecycle",
  "demo-dependencies",
  "demo-buttons",
  "demo-components",
] as const;

const DEFAULT_OPEN_SECTIONS = [
  "demo-playground",
  "demo-json-mode",
  "demo-jsx-mode",
  "demo-nested-layout",
];

function formatSerializedPayload(payload: unknown): unknown {
  if (typeof FormData !== "undefined" && payload instanceof FormData) {
    const entries: Record<string, unknown> = {};
    payload.forEach((value, key) => {
      let serializedVal: unknown = value;
      if (value instanceof File) {
        const mimeType = value.type ? value.type : "application/octet-stream";
        serializedVal = `File(${value.name}, ${value.size}B, ${mimeType})`;
      }
      if (key in entries) {
        const existing = entries[key];
        entries[key] = Array.isArray(existing)
          ? [...existing, serializedVal]
          : [existing, serializedVal];
      } else {
        entries[key] = serializedVal;
      }
    });
    return {
      serializationFormat: "FormData",
      entries,
    };
  }
  return payload;
}

export default function FormEngineDemo({
  focusId: propFocusId,
  innerFocusId: propInnerFocusId,
}: FormEngineDemoProps) {
  const [searchParams] = useSearchParams();

  const resolvedFocusId =
    propFocusId ?? searchParams.get("focusId") ?? undefined;
  const resolvedInnerFocusId =
    propInnerFocusId ?? searchParams.get("innerFocusId") ?? undefined;

  const targetSectionId = useMemo(() => {
    if (
      resolvedFocusId &&
      (ALL_SECTION_IDS as readonly string[]).includes(resolvedFocusId)
    ) {
      return resolvedFocusId;
    }
    return undefined;
  }, [resolvedFocusId]);

  const [activeSections, setActiveSections] = useState<string[]>(() =>
    targetSectionId ? [targetSectionId] : [...DEFAULT_OPEN_SECTIONS]
  );

  useEffect(() => {
    if (targetSectionId) {
      setActiveSections((prev) =>
        prev.includes(targetSectionId) ? prev : [...prev, targetSectionId]
      );
    }
  }, [targetSectionId]);

  useEffect(() => {
    if (!targetSectionId && !resolvedInnerFocusId) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const timer = window.setTimeout(() => {
      const targetEl =
        (resolvedInnerFocusId
          ? document.getElementById(resolvedInnerFocusId)
          : null) ??
        (targetSectionId ? document.getElementById(targetSectionId) : null);

      if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 60);

    return () => window.clearTimeout(timer);
  }, [targetSectionId, resolvedInnerFocusId]);

  const editor = useFormDemoEditor();

  /* --------------------------------------------------------------------------
     Section 1: Interactive Form Playground & Configurator State
  -------------------------------------------------------------------------- */
  const [builderTab, setBuilderTab] = useState<string>("fields");
  const [pgValidationMode, setPgValidationMode] = useState<"onBlur" | "onChange">("onBlur");
  const [pgClearOnHide, setPgClearOnHide] = useState(true);
  const [pgEnableReinitialize, setPgEnableReinitialize] = useState(true);
  const [pgDisabled, setPgDisabled] = useState(false);
  const [pgSerializationMode, setPgSerializationMode] = useState<"auto" | "json" | "formData">("auto");
  const [pgStickyButtons, setPgStickyButtons] = useState<boolean | "mobile">("mobile");
  const [pgSubmitService, setPgSubmitService] = useState("");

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

  const [pgFields, setPgFields] = useState<Schema["children"]>(
    INITIAL_PLAYGROUND_FIELDS
  );

  const [pgShowSubmit, setPgShowSubmit] = useState(true);
  const [pgSubmitLabel, setPgSubmitLabel] = useState("Save Configuration");
  const [pgShowCancel, setPgShowCancel] = useState(true);
  const [pgCancelLabel, setPgCancelLabel] = useState("Reset / Cancel");
  const [pgCustomButtons, setPgCustomButtons] = useState<
    Array<{
      id: string;
      label: string;
      handler: string;
      icon: string;
      variant: "secondary" | "ghost";
    }>
  >([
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

  const pgButtonsConfig = useMemo(
    () => ({
      submit: pgShowSubmit ? { label: pgSubmitLabel ? pgSubmitLabel : "Submit" } : false,
      cancel: pgShowCancel ? { label: pgCancelLabel ? pgCancelLabel : "Cancel" } : false,
    }),
    [pgShowSubmit, pgSubmitLabel, pgShowCancel, pgCancelLabel]
  );

  const pgSchema: Schema = useMemo(
    () => ({
      id: "interactive-playground-schema",
      layout: { columns: 12, gap: "md" },
      children: pgFields,
    }),
    [pgFields]
  );

  const [newFieldType, setNewFieldType] = useState<string>("input");
  const [newFieldName, setNewFieldName] = useState<string>("");
  const [newFieldLabel, setNewFieldLabel] = useState<string>("");

  const handleAddPlaygroundField = () => {
    const cleanName = newFieldName.trim()
      ? newFieldName.trim()
      : `customField_${pgFields.length + 1}`;
    const cleanLabel = newFieldLabel.trim()
      ? newFieldLabel.trim()
      : `Custom Field ${pgFields.length + 1}`;

    const nextField: Schema["children"][number] = {
      type: "field",
      name: cleanName,
      component: newFieldType,
      label: cleanLabel,
      placeholder: `Enter ${cleanLabel.toLowerCase()}...`,
      colSpan: 6,
    };

    if (newFieldType === "select" && nextField.type === "field") {
      nextField.props = {
        options: [
          { value: "option-a", label: "Option A" },
          { value: "option-b", label: "Option B" },
        ],
      };
    }

    if (newFieldType === "input-type" && nextField.type === "field") {
      nextField.props = { type: "email" };
    }

    setPgFields((prev) => [...prev, nextField]);
    setNewFieldName("");
    setNewFieldLabel("");
  };

  /* --------------------------------------------------------------------------
     Sections 2–9 Outputs & UI States
  -------------------------------------------------------------------------- */
  const [jsonModeOutput, setJsonModeOutput] = useState<unknown>(null);
  const [jsxModeOutput, setJsxModeOutput] = useState<unknown>(null);
  const [nestedLayoutOutput, setNestedLayoutOutput] = useState<unknown>(null);
  const [validationOutput, setValidationOutput] = useState<unknown>(null);

  const [lifecycleLogs, setLifecycleLogs] = useState<
    Array<{
      step: string;
      detail: string;
      time: string;
      status?: string;
    }>
  >([]);
  const [lifecycleResponse, setLifecycleResponse] = useState<unknown>(null);

  const appendLifecycleLog = (
    step: string,
    detail: string,
    status: string = "ok"
  ) => {
    setLifecycleLogs((prev) => [
      ...prev,
      {
        step,
        detail,
        time: new Date().toISOString().split("T")[1].replace("Z", ""),
        status,
      },
    ]);
  };

  const [depOutput, setDepOutput] = useState<unknown>(null);
  const [viewportMode, setViewportMode] = useState<string>("desktop");
  const [buttonsOutput, setButtonsOutput] = useState<unknown>(null);

  const [galleryDisabled, setGalleryDisabled] = useState(false);
  const [galleryNoBorder, setGalleryNoBorder] = useState(false);
  const [galleryOutput, setGalleryOutput] = useState<unknown>(null);

  const gallerySchema = useMemo(
    () => buildGallerySchema(galleryNoBorder),
    [galleryNoBorder]
  );

  return (
    <div id="form-engine-demo-top" className="playground-stack">
      <div className="playground-section__header">
        <Typography variant="h2">Form Engine & Generator</Typography>
        <div id="form-engine-mode-guide" className="ff-fg-panel">
          <h4 className="ff-fg-panel__title">
            Schema-Based Configuration vs. Direct JSX Composition
          </h4>
          <p className="ff-fg-panel__subtext">
            <strong>Schema-Based Configuration</strong> (<code>&lt;Form schema=&#123;...&#125; /&gt;</code>)
            defines forms as serializable metadata—ideal for dynamic form builders,
            backend-driven configurations, and data-driven rules.{" "}
            <strong>Direct JSX Composition</strong> composes{" "}
            <code>&lt;Form&gt;</code> with <code>&lt;Form.Layout&gt;</code>,{" "}
            <code>&lt;Form.Layout.Item&gt;</code>, and connected{" "}
            <code>&lt;Form.*&gt;</code> controls—ideal for bespoke static
            layouts, nested grids, and IDE-assisted refactoring. Every Live Code
            Editor modal lets you switch between <code>Schema (JSON)</code>,{" "}
            <code>Schema Form (TSX)</code>, and <code>Direct JSX (TSX)</code>{" "}
            tabs with live previews.
          </p>
        </div>
        <Typography variant="body">
          Supports both declarative <code>&lt;Form schema=&#123;...&#125; /&gt;</code>{" "}
          definitions and direct JSX composition with{" "}
          <code>&lt;Form&gt;</code>, <code>&lt;Form.Layout&gt;</code>, and{" "}
          <code>&lt;Form.*&gt;</code> fields backed by the same internal{" "}
          <code>FormStore</code>, validation engine, and{" "}
          <code>(context, values)</code> lifecycle callbacks.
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
              Configure <code>Form</code> props, define{" "}
              <code>initialValues</code>, add or customize fields, and manage
              action buttons in real time.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  editor.openEditor({
                    title: "Interactive Playground — Code & Live Preview",
                    subtitle:
                      "Switch between Schema (JSON), Schema Form (TSX), and Direct JSX (TSX) tabs.",
                    schema: pgSchema,
                    componentName: "ConfiguredPlaygroundForm",
                    initialValues: parsedPgInitialValues ?? {},
                    disabled: pgDisabled,
                    props: [
                      { name: "initialValues", value: parsedPgInitialValues ?? {}, kind: "expression" },
                      { name: "validationMode", value: pgValidationMode, kind: "string" },
                      { name: "clearOnHide", value: pgClearOnHide, kind: "expression" },
                      { name: "enableReinitialize", value: pgEnableReinitialize, kind: "expression" },
                      { name: "disabled", value: pgDisabled, kind: "expression" },
                      { name: "serializationMode", value: pgSerializationMode, kind: "string" },
                      { name: "stickyButtons", value: pgStickyButtons, kind: "expression" },
                      { name: "buttons", value: pgButtonsConfig, kind: "expression" },
                      { name: "onSubmit", value: "(context, values) => console.log(context, values)", kind: "expression" },
                    ],
                    onPreviewSubmit: (payload) =>
                      setPgInspectorOutput({
                        event: "editor:onSubmit",
                        payload: formatSerializedPayload(payload),
                      }),
                  })
                }
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div className="ff-fg-builder-split">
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
                  variant={builderTab === "initial-values" ? "primary" : "ghost"}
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

              {builderTab === "fields" && (
                <div id="playground-fields-config" className="ff-fg-fields-grid">
                  <div className="ff-fg-field-item ff-fg-field-item--full">
                    <span className="ff-fg-control-label">Add New Form Field</span>
                    <div className="ff-fg-control-grid">
                      <Select
                        label="Component"
                        value={newFieldType}
                        onChange={setNewFieldType}
                        options={[
                          { value: "input", label: "input" },
                          { value: "input-type", label: "input-type (email)" },
                          { value: "select", label: "select" },
                          { value: "textarea", label: "textarea" },
                          { value: "checkbox", label: "checkbox" },
                          { value: "switch", label: "switch" },
                        ]}
                      />
                      <Input
                        label="Field Name"
                        placeholder="e.g. department"
                        value={newFieldName}
                        onChange={(e) => setNewFieldName(e.target.value)}
                      />
                      <Input
                        label="Label"
                        placeholder="e.g. Department"
                        value={newFieldLabel}
                        onChange={(e) => setNewFieldLabel(e.target.value)}
                      />
                      <div className="ff-fg-control-item">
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

                  {pgFields.map((node, idx) => {
                    if (node.type !== "field") return null;
                    const currentColSpan =
                      typeof node.colSpan === "number" ? node.colSpan : 12;

                    return (
                      <div key={node.name} className="ff-fg-field-item">
                        <div className="ff-fg-field-item__header">
                          <div className="ff-fg-field-item__meta">
                            <span className="ff-fg-pill">{node.component}</span>
                            <span className="ff-fg-pill ff-fg-pill--neutral">
                              {node.name}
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
                          <Input
                            label="Label"
                            value={node.label ?? ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              setPgFields((prev) =>
                                prev.map((item, i) =>
                                  i === idx && item.type === "field"
                                    ? { ...item, label: val }
                                    : item
                                )
                              );
                            }}
                          />

                          <Select
                            label="ColSpan (1–12)"
                            value={String(currentColSpan)}
                            onChange={(val) => {
                              const parsed = Number(val);
                              const span = [4, 6, 8].includes(parsed)
                                ? (parsed as 4 | 6 | 8)
                                : 12;
                              setPgFields((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, colSpan: span } : item
                                )
                              );
                            }}
                            options={[
                              { value: "4", label: "4 Cols (1/3)" },
                              { value: "6", label: "6 Cols (1/2)" },
                              { value: "8", label: "8 Cols (2/3)" },
                              { value: "12", label: "12 Cols (Full)" },
                            ]}
                          />

                          <Select
                            label="Validation Rule"
                            value={node.rules?.[0]?.type ?? ""}
                            onChange={(val) => {
                              setPgFields((prev) =>
                                prev.map((item, i) => {
                                  if (i !== idx || item.type !== "field") {
                                    return item;
                                  }
                                  if (!val) {
                                    return { ...item, rules: [] };
                                  }
                                  const nextRule = {
                                    type: val,
                                    ...(val === "minLength"
                                      ? { value: 3 }
                                      : {}),
                                  } as NonNullable<typeof item.rules>[number];
                                  return { ...item, rules: [nextRule] };
                                })
                              );
                            }}
                            options={[
                              { value: "", label: "None" },
                              { value: "email", label: "email" },
                              { value: "minLength", label: "minLength (3)" },
                              { value: "numeric", label: "numeric" },
                              { value: "alpha", label: "alpha" },
                              { value: "alphaNumeric", label: "alphaNumeric" },
                            ]}
                          />

                          <div className="ff-fg-control-item ff-fg-control-item--center">
                            <Checkbox
                              label="Required"
                              checked={Boolean(node.required)}
                              onChange={(checked) => {
                                setPgFields((prev) =>
                                  prev.map((item, i) =>
                                    i === idx && item.type === "field"
                                      ? { ...item, required: checked }
                                      : item
                                  )
                                );
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {builderTab === "form-props" && (
                <div id="playground-form-props" className="ff-fg-field-list">
                  <div className="ff-fg-control-grid">
                    <Select
                      label="validationMode"
                      value={pgValidationMode}
                      onChange={(val) =>
                        setPgValidationMode(
                          val === "onChange" ? "onChange" : "onBlur"
                        )
                      }
                      options={[
                        { value: "onBlur", label: "onBlur (default)" },
                        { value: "onChange", label: "onChange" },
                      ]}
                    />

                    <Select
                      label="serializationMode"
                      value={pgSerializationMode}
                      onChange={(val) =>
                        setPgSerializationMode(
                          val === "json"
                            ? "json"
                            : val === "formData"
                            ? "formData"
                            : "auto"
                        )
                      }
                      options={[
                        { value: "auto", label: "auto (JSON / FormData)" },
                        { value: "json", label: "json" },
                        { value: "formData", label: "formData" },
                      ]}
                    />

                    <Select
                      label="stickyButtons"
                      value={String(pgStickyButtons)}
                      onChange={(v) =>
                        setPgStickyButtons(
                          v === "true"
                            ? true
                            : v === "false"
                            ? false
                            : "mobile"
                        )
                      }
                      options={[
                        { value: "mobile", label: '"mobile" (default)' },
                        { value: "true", label: "true (always fixed)" },
                        { value: "false", label: "false (inline flow)" },
                      ]}
                    />

                    <Input
                      label="submitService"
                      placeholder="Optional service key"
                      value={pgSubmitService}
                      onChange={(e) => setPgSubmitService(e.target.value)}
                    />
                  </div>

                  <Checkbox
                    label="clearOnHide (Purge hidden field values on falling edge)"
                    checked={pgClearOnHide}
                    onChange={setPgClearOnHide}
                  />
                  <Checkbox
                    label="enableReinitialize (Reset form when initialValues changes)"
                    checked={pgEnableReinitialize}
                    onChange={setPgEnableReinitialize}
                  />
                  <Checkbox
                    label="disabled (Disable entire fieldset and action bar)"
                    checked={pgDisabled}
                    onChange={setPgDisabled}
                  />
                  <Textarea
                    label="submitParam (External Context Overrides JSON)"
                    rows={4}
                    value={pgSubmitParamText}
                    onChange={(e) => setPgSubmitParamText(e.target.value)}
                    error={
                      parsedPgSubmitParam === null
                        ? "Invalid JSON in submitParam"
                        : undefined
                    }
                  />
                </div>
              )}

              {builderTab === "initial-values" && (
                <div
                  id="playground-initial-values"
                  className="ff-fg-field-list"
                >
                  <p className="ff-fg-panel__subtext">
                    Define <code>initialValues</code> passed to{" "}
                    <code>&lt;Form initialValues=&#123;...&#125; /&gt;</code>.
                  </p>
                  <Textarea
                    label="initialValues JSON"
                    rows={7}
                    value={pgInitialValuesText}
                    onChange={(e) => setPgInitialValuesText(e.target.value)}
                    error={
                      parsedPgInitialValues === null
                        ? "Invalid JSON object in initialValues"
                        : undefined
                    }
                  />
                </div>
              )}

              {builderTab === "buttons" && (
                <div id="playground-buttons-config" className="ff-fg-field-list">
                  <div className="ff-fg-field-item">
                    <Checkbox
                      label="Include Public Submit Button"
                      checked={pgShowSubmit}
                      onChange={setPgShowSubmit}
                    />
                    {pgShowSubmit && (
                      <Input
                        label="Submit Button Label"
                        value={pgSubmitLabel}
                        onChange={(e) => setPgSubmitLabel(e.target.value)}
                      />
                    )}
                  </div>

                  <div className="ff-fg-field-item">
                    <Checkbox
                      label="Include Public Cancel Button"
                      checked={pgShowCancel}
                      onChange={setPgShowCancel}
                    />
                    {pgShowCancel && (
                      <Input
                        label="Cancel Button Label"
                        value={pgCancelLabel}
                        onChange={(e) => setPgCancelLabel(e.target.value)}
                      />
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
                        <Input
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

            <div id="playground-live-preview" className="ff-fg-builder-right">
              <div className="ff-fg-card">
                <Form
                  schema={pgSchema}
                  initialValues={parsedPgInitialValues ?? {}}
                  validationMode={pgValidationMode}
                  clearOnHide={pgClearOnHide}
                  enableReinitialize={pgEnableReinitialize}
                  disabled={pgDisabled}
                  serializationMode={pgSerializationMode}
                  stickyButtons={pgStickyButtons}
                  submitService={
                    pgSubmitService.trim() ? pgSubmitService.trim() : undefined
                  }
                  submitParam={parsedPgSubmitParam ?? undefined}
                  buttons={pgButtonsConfig}
                  customButtons={pgCustomButtons}
                  services={{
                    saveDraft: (context, values) =>
                      setPgInspectorOutput({
                        event: "customButton:saveDraft",
                        action: context.action,
                        values: formatSerializedPayload(values),
                      }),
                    ...(pgSubmitService.trim()
                      ? {
                          [pgSubmitService.trim()]: async (context, values) => {
                            await new Promise((r) => setTimeout(r, 400));
                            setPgInspectorOutput({
                              event: `service:${pgSubmitService.trim()}`,
                              action: context.action,
                              payload: formatSerializedPayload(values),
                            });
                            return { ok: true };
                          },
                        }
                      : {}),
                  }}
                  onCancel={(context, values) =>
                    setPgInspectorOutput({
                      event: "publicButton:cancel",
                      action: context.action,
                      values,
                    })
                  }
                  onSubmit={async (context, values) => {
                    await new Promise((r) => setTimeout(r, 400));
                    setPgInspectorOutput({
                      event: "onSubmit",
                      action: context.action,
                      payload: formatSerializedPayload(values),
                    });
                  }}
                />
              </div>

              <div className="ff-fg-panel">
                <h4 className="ff-fg-panel__title">
                  Playground Action & Payload Output
                </h4>
                {pgInspectorOutput !== null ? (
                  <pre className="ff-fg-code-output">
                    {JSON.stringify(pgInspectorOutput, null, 2)}
                  </pre>
                ) : (
                  <div className="ff-fg-empty-box">
                    Interact with the form above and click Submit, Cancel, or a
                    custom button to inspect the <code>(context, values)</code>{" "}
                    output.
                  </div>
                )}
              </div>
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            2. SCHEMA VIEW (DECLARATIVE SCHEMA)
        ==================================================================== */}
        <Collapse id="demo-json-mode" title="2. Schema View (Declarative Schema)">
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Pass a declarative <code>Schema</code> object to{" "}
              <code>&lt;Form schema=&#123;...&#125; /&gt;</code>.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  editor.openEditor({
                    title: "Schema View — Live Code Editor",
                    subtitle:
                      "Inspect or edit FORM_SCHEMA to test cascading options and validation live.",
                    schema: JSON_MODE_SCHEMA,
                    componentName: "OrganizationOnboardingForm",
                    initialValues: {
                      organizationName: "FlowForge GmbH",
                      country: "de",
                    },
                    props: [
                      {
                        name: "initialValues",
                        value: { organizationName: "FlowForge GmbH", country: "de" },
                        kind: "expression",
                      },
                      {
                        name: "buttons",
                        value: { submit: { label: "Register Organization" }, cancel: true },
                        kind: "expression",
                      },
                      {
                        name: "onSubmit",
                        value: "(context, values) => console.log(context, values)",
                        kind: "expression",
                      },
                    ],
                    onPreviewSubmit: (payload) =>
                      setJsonModeOutput(formatSerializedPayload(payload)),
                  })
                }
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div id="schema-view-form" className="ff-fg-split">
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
                onCancel={(context) =>
                  setJsonModeOutput({ action: context.action })
                }
                onSubmit={async (context, values) => {
                  await new Promise((r) => setTimeout(r, 400));
                  setJsonModeOutput({
                    formId: context.formId,
                    action: context.action,
                    values: formatSerializedPayload(values),
                  });
                }}
              />
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Schema Submission Output</h4>
              {jsonModeOutput !== null ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(jsonModeOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Complete required fields and submit to inspect the output.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            3. SEPARATE JSX VIEW (DIRECT JSX COMPOSITION)
        ==================================================================== */}
        <Collapse id="demo-jsx-mode" title="3. JSX View (Direct JSX Composition)">
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Compose <code>&lt;Form&gt;</code> directly with{" "}
              <code>&lt;Form.Layout&gt;</code>, <code>&lt;Form.Layout.Item&gt;</code>,
              and <code>&lt;Form.*&gt;</code> connected controls backed by the
              internal <code>FormStore</code>.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  editor.openEditor({
                    title: "JSX View — Live Code Editor",
                    subtitle:
                      "Compare direct JSX composition against the equivalent schema definition.",
                    schema: PROFILE_SCHEMA,
                    componentName: "UserProfileForm",
                    initialValues: {
                      fullName: "Alex Mercer",
                      country: "de",
                      notifyTeam: true,
                    },
                    props: [
                      {
                        name: "initialValues",
                        value: { fullName: "Alex Mercer", country: "de", notifyTeam: true },
                        kind: "expression",
                      },
                      {
                        name: "submitParam",
                        value: { source: "jsx-composition-demo" },
                        kind: "expression",
                      },
                      {
                        name: "buttons",
                        value: { submit: { label: "Save Profile" }, cancel: true },
                        kind: "expression",
                      },
                      {
                        name: "onSubmit",
                        value: "(context, values) => console.log(context, values)",
                        kind: "expression",
                      },
                    ],
                    onPreviewSubmit: (payload) =>
                      setJsxModeOutput(formatSerializedPayload(payload)),
                  })
                }
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div id="jsx-composition-form" className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                initialValues={{
                  fullName: "Alex Mercer",
                  country: "de",
                  notifyTeam: true,
                }}
                submitParam={{ source: "jsx-composition-demo" }}
                buttons={{
                  submit: { label: "Save Profile" },
                  cancel: true,
                }}
                onCancel={(context, values) =>
                  setJsxModeOutput({ action: context.action, values })
                }
                onSubmit={async (context, values) => {
                  await new Promise((r) => setTimeout(r, 400));
                  setJsxModeOutput({
                    mode: "direct-jsx",
                    submitParam: context.submitParam,
                    values: formatSerializedPayload(values),
                  });
                }}
              >
                <Form.Layout columns={12} gap="md">
                  <Form.Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Form.Input
                      name="fullName"
                      label="Full Name"
                      placeholder="Enter full name"
                      required
                      rules={[{ type: "minLength", value: 3 }]}
                    />
                  </Form.Layout.Item>
                  <Form.Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Form.InputType
                      name="email"
                      type="email"
                      label="Work Email"
                      placeholder="alex@company.com"
                      required
                      rules={[{ type: "email" }]}
                    />
                  </Form.Layout.Item>
                  <Form.Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Form.Select
                      name="country"
                      label="Country"
                      required
                      options={[
                        { value: "de", label: "Germany" },
                        { value: "us", label: "United States" },
                      ]}
                    />
                  </Form.Layout.Item>
                  <Form.Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <Form.Switch
                      name="notifyTeam"
                      label="Notify Team on Save"
                    />
                  </Form.Layout.Item>
                  <Form.Layout.Item colSpan={12}>
                    <Form.Textarea
                      name="notes"
                      label="Notes"
                      placeholder="Optional notes..."
                      rows={2}
                    />
                  </Form.Layout.Item>
                </Form.Layout>
              </Form>
            </div>

            <div id="jsx-composition-output" className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">JSX Composition Output</h4>
              {jsxModeOutput !== null ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(jsxModeOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Enter a valid email address and submit to inspect the JSX
                  form payload.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            4. NESTED LAYOUT COMPOSITION
        ==================================================================== */}
        <Collapse
          id="demo-nested-layout"
          title="4. Nested Layout Composition"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Nest <code>&lt;Form.Layout&gt;</code> grids inside outer{" "}
              <code>&lt;Form.Layout&gt;</code> / <code>&lt;Form.Layout.Item&gt;</code>{" "}
              containers to group related controls into structured sub-grids.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  editor.openEditor({
                    title: "Nested Layout — Live Code Editor",
                    subtitle:
                      "Inspect nested layout hierarchy across Schema and Direct JSX.",
                    schema: NESTED_LAYOUT_SCHEMA,
                    componentName: "NestedLayoutForm",
                    initialValues: {
                      firstName: "Elahe",
                      lastName: "Shoja",
                      hubRegion: "de",
                      remoteEnabled: true,
                    },
                    props: [
                      {
                        name: "initialValues",
                        value: {
                          firstName: "Elahe",
                          lastName: "Shoja",
                          hubRegion: "de",
                          remoteEnabled: true,
                        },
                        kind: "expression",
                      },
                      {
                        name: "buttons",
                        value: { submit: { label: "Save Nested Layout" }, cancel: true },
                        kind: "expression",
                      },
                      {
                        name: "onSubmit",
                        value: "(context, values) => console.log(context, values)",
                        kind: "expression",
                      },
                    ],
                    onPreviewSubmit: (payload) =>
                      setNestedLayoutOutput(formatSerializedPayload(payload)),
                  })
                }
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div id="nested-layout-grid-form" className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                initialValues={{
                  firstName: "Elahe",
                  lastName: "Shoja",
                  hubRegion: "de",
                  remoteEnabled: true,
                }}
                buttons={{
                  submit: { label: "Save Nested Layout" },
                  cancel: true,
                }}
                onCancel={(context, values) =>
                  setNestedLayoutOutput({ action: context.action, values })
                }
                onSubmit={async (context, values) => {
                  await new Promise((r) => setTimeout(r, 400));
                  setNestedLayoutOutput({
                    formId: context.formId,
                    values: formatSerializedPayload(values),
                  });
                }}
              >
                <Form.Layout columns={12} gap="md">
                  <Form.Layout.Item colSpan={{ base: 12, lg: 6 }}>
                    <Form.Layout columns={2} gap="sm" bordered>
                      <Form.Layout.Item colSpan={1}>
                        <Form.Input
                          name="firstName"
                          label="First Name"
                          placeholder="Elahe"
                          required
                        />
                      </Form.Layout.Item>
                      <Form.Layout.Item colSpan={1}>
                        <Form.Input
                          name="lastName"
                          label="Last Name"
                          placeholder="Shoja"
                          required
                        />
                      </Form.Layout.Item>
                      <Form.Layout.Item colSpan={2}>
                        <Form.InputType
                          name="workEmail"
                          type="email"
                          label="Work Email"
                          placeholder="elahe@flowforge.dev"
                          rules={[{ type: "email" }]}
                        />
                      </Form.Layout.Item>
                    </Form.Layout>
                  </Form.Layout.Item>

                  <Form.Layout.Item colSpan={{ base: 12, lg: 6 }}>
                    <Form.Layout columns={2} gap="sm" bordered>
                      <Form.Layout.Item colSpan={1}>
                        <Form.Select
                          name="hubRegion"
                          label="Target Region"
                          options={[
                            { value: "de", label: "Germany (DE)" },
                            { value: "us", label: "United States (US)" },
                            { value: "uk", label: "United Kingdom (UK)" },
                          ]}
                        />
                      </Form.Layout.Item>
                      <Form.Layout.Item colSpan={1}>
                        <Form.Input
                          name="hubLocation"
                          label="Office Hub"
                          placeholder="Berlin HQ"
                        />
                      </Form.Layout.Item>
                      <Form.Layout.Item colSpan={2}>
                        <Form.Switch
                          name="remoteEnabled"
                          label="Hybrid / Remote Eligible"
                        />
                      </Form.Layout.Item>
                    </Form.Layout>
                  </Form.Layout.Item>
                </Form.Layout>
              </Form>
            </div>

            <div id="nested-layout-output" className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Nested Layout Output</h4>
              {nestedLayoutOutput !== null ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(nestedLayoutOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Submit the nested layout form to inspect the collected values.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            5. BUILT-IN VALIDATION ENGINE & SUPPORTED RULES
        ==================================================================== */}
        <Collapse
          id="demo-validation"
          title="5. Built-In Validation Engine & Supported Rules"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Declare <code>rules</code> directly inside <code>Schema</code>.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  editor.openEditor({
                    title: "Validation Showcase — Live Code Editor",
                    subtitle: "Edit validation rules inside FORM_SCHEMA.",
                    schema: VALIDATION_SCHEMA,
                    componentName: "ValidationShowcaseForm",
                    props: [
                      { name: "validationMode", value: "onChange", kind: "string" },
                      {
                        name: "buttons",
                        value: { submit: { label: "Verify & Submit" } },
                        kind: "expression",
                      },
                      {
                        name: "onSubmit",
                        value: "(context, values) => console.log(context, values)",
                        kind: "expression",
                      },
                    ],
                    onPreviewSubmit: (payload) =>
                      setValidationOutput(formatSerializedPayload(payload)),
                  })
                }
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div id="validation-essential-form" className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                schema={VALIDATION_SCHEMA}
                validationMode="onChange"
                buttons={{ submit: { label: "Verify & Submit" } }}
                onSubmit={(context, values) =>
                  setValidationOutput({
                    formId: context.formId,
                    values: formatSerializedPayload(values),
                  })
                }
              />
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Validation Behavior</h4>
              {validationOutput !== null ? (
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

          <h4 className="ff-fg-validator-heading">
            Built-In Schema Validation Rules ({SUPPORTED_VALIDATORS.length}{" "}
            Rules)
          </h4>

          <div
            id="validation-supported-list"
            className="ff-fg-validator-catalog"
          >
            {SUPPORTED_VALIDATORS.map((ruleDef) => (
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
        </Collapse>

        {/* ====================================================================
            6. LIFECYCLE HOOKS, IMMUTABLE beforeSubmit & NAMED SERVICES
        ==================================================================== */}
        <Collapse
          id="demo-lifecycle"
          title="6. Lifecycle Hooks, Immutable beforeSubmit & Named Services"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Deterministic execution order with <code>(context, values)</code>{" "}
              callbacks and immutable <code>beforeSubmit</code> transformation.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  editor.openEditor({
                    title: "Lifecycle & Services — Live Code Editor",
                    subtitle: "Inspect declarative services and beforeSubmit.",
                    schema: LIFECYCLE_SCHEMA,
                    componentName: "LifecycleServiceForm",
                    initialValues: {
                      workspaceName: "  flowforge-enterprise  ",
                      planTier: "enterprise",
                      internalPreviewNote: "UI-only helper value",
                    },
                    props: [
                      { name: "submitService", value: "organization.create", kind: "string" },
                      {
                        name: "submitParam",
                        value: { region: "eu-central-1", apiVersion: "v2" },
                        kind: "expression",
                      },
                      {
                        name: "services",
                        value: '{ "organization.create": (context, values) => saveOrg(values) }',
                        kind: "expression",
                      },
                      {
                        name: "onSubmitSuccess",
                        value: "(context, result) => console.log(context, result)",
                        kind: "expression",
                      },
                    ],
                  })
                }
              >
                View Code in Editor
              </Button>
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
                schema={LIFECYCLE_SCHEMA}
                initialValues={{
                  workspaceName: "  flowforge-enterprise  ",
                  planTier: "enterprise",
                  internalPreviewNote: "UI-only helper value",
                }}
                submitService="organization.create"
                submitParam={{ region: "eu-central-1", apiVersion: "v2" }}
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
                services={{
                  "organization.create": async (context, values) => {
                    const proceedSubmit = window.confirm(
                      `Stage 2 — Named Service ('${context.serviceName}'):\n\nTransformed payload:\n${JSON.stringify(
                        formatSerializedPayload(values),
                        null,
                        2
                      )}\n\nClick OK to dispatch to service, or Cancel to abort.`
                    );
                    if (!proceedSubmit) {
                      appendLifecycleLog(
                        "3. Service Dispatch Aborted by User",
                        "User cancelled at the service confirmation prompt.",
                        "aborted"
                      );
                      throw new Error(
                        "Submission cancelled by user at service dispatch stage."
                      );
                    }

                    appendLifecycleLog(
                      "3. services['organization.create'](context, values)",
                      `Dispatched payload: ${JSON.stringify(
                        formatSerializedPayload(values)
                      )}`
                    );
                    await new Promise((resolve) => setTimeout(resolve, 300));
                    return {
                      status: 201,
                      organizationId: "ORG-2026-884",
                      received: formatSerializedPayload(values),
                    };
                  },
                  "draft.archive": async (context, values) => {
                    appendLifecycleLog(
                      `Custom Button Service ('${context.handlerName}')`,
                      `Archived draft values: ${JSON.stringify(
                        formatSerializedPayload(values)
                      )}`
                    );
                    setLifecycleResponse({
                      archived: true,
                      action: context.action,
                      values: formatSerializedPayload(values),
                    });
                    return { archived: true };
                  },
                }}
                beforeSubmit={async (context, values) => {
                  const { internalPreviewNote: _stripped, ...rest } = values;
                  const trimmed = String(rest.workspaceName ?? "").trim();
                  const transformed = {
                    ...rest,
                    workspaceName: trimmed,
                    normalizedSlug: trimmed.toLowerCase().replace(/\s+/g, "-"),
                  };

                  const proceedBeforeSubmit = window.confirm(
                    `Stage 1 — beforeSubmit(context, values):\n\nTransformed payload:\n${JSON.stringify(
                      transformed,
                      null,
                      2
                    )}\n\nClick OK to proceed, or Cancel (returns false) to stop submission cleanly.`
                  );

                  if (!proceedBeforeSubmit) {
                    appendLifecycleLog(
                      "2. beforeSubmit Returned false (Cancelled)",
                      "Submission halted cleanly without mutating form state.",
                      "aborted"
                    );
                    return false;
                  }

                  appendLifecycleLog(
                    `2. beforeSubmit(context, values) Confirmed [${context.formId}]`,
                    `Transformed payload -> ${JSON.stringify(transformed)}`
                  );
                  return transformed;
                }}
                onSubmitSuccess={(context, result) => {
                  appendLifecycleLog(
                    "4. onSubmitSuccess(context, result)",
                    "Service resolved with HTTP 201."
                  );
                  setLifecycleResponse({ action: context.action, result });
                }}
                onSubmitError={(context, error) => {
                  appendLifecycleLog(
                    `Submission Error (${context.action})`,
                    error instanceof Error ? error.message : String(error),
                    "aborted"
                  );
                }}
                onCancel={(context, values) => {
                  appendLifecycleLog(
                    "Cancel Action (context, values)",
                    `Cancelled with values: ${JSON.stringify(values)} [${context.action}]`
                  );
                }}
              />
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Execution Order Timeline</h4>
              {lifecycleLogs.length > 0 ? (
                <div className="ff-fg-timeline">
                  {lifecycleLogs.map((entry, idx) => (
                    <div
                      key={idx}
                      className={clsx(
                        "ff-fg-timeline__step",
                        entry.status === "aborted" &&
                          "ff-fg-timeline__step--aborted"
                      )}
                    >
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
                  Click <strong>Dispatch to Service</strong> to step through
                  each lifecycle stage.
                </div>
              )}

              {lifecycleResponse !== null && (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(lifecycleResponse, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            7. REACTIVE DEPENDENCIES, CASCADING & CLEAR-ON-HIDE
        ==================================================================== */}
        <Collapse
          id="demo-dependencies"
          title="7. Reactive Dependencies, Cascading & clearOnHide"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Compare logical visibility purging (<code>clearOnHide</code>) with
              spatial collapsible sections.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  editor.openEditor({
                    title: "Reactive Dependencies — Live Code Editor",
                    subtitle: "Inspect condition rules and clearOnHide behavior.",
                    schema: DEPENDENCIES_SCHEMA,
                    componentName: "DependenciesShowcaseForm",
                    initialValues: {
                      country: "de",
                      vatNumber: "DE99887766",
                      internalMemo: "Preserved even when Collapse drawer closes",
                    },
                    props: [
                      { name: "clearOnHide", value: true, kind: "expression" },
                      {
                        name: "buttons",
                        value: { submit: { label: "Inspect Active Values" } },
                        kind: "expression",
                      },
                      {
                        name: "onSubmit",
                        value: "(context, values) => console.log(context, values)",
                        kind: "expression",
                      },
                    ],
                    onPreviewSubmit: (payload) =>
                      setDepOutput(formatSerializedPayload(payload)),
                  })
                }
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                schema={DEPENDENCIES_SCHEMA}
                clearOnHide={true}
                initialValues={{
                  country: "de",
                  vatNumber: "DE99887766",
                  internalMemo: "Preserved even when Collapse drawer closes",
                }}
                buttons={{ submit: { label: "Inspect Active Values" } }}
                onSubmit={(context, values) =>
                  setDepOutput({
                    formId: context.formId,
                    values: formatSerializedPayload(values),
                  })
                }
              />
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Submitted Payload State</h4>
              {depOutput !== null ? (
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
            8. BUTTONS & RESPONSIVE MOBILE VIEWPORT BEHAVIOR
        ==================================================================== */}
        <Collapse
          id="demo-buttons"
          title="8. Action Buttons & Responsive Mobile Behavior"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Managed action bar with sticky mobile viewport behavior.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  editor.openEditor({
                    title: "Action Buttons & Mobile Sticky — Live Code Editor",
                    subtitle: "Inspect button configurations and custom handlers.",
                    schema: BUTTONS_ORDER_SCHEMA,
                    componentName: "ActionButtonsForm",
                    props: [
                      { name: "stickyButtons", value: "mobile", kind: "string" },
                      {
                        name: "buttons",
                        value: {
                          submit: { label: "Confirm Order", loadingLabel: "Submitting...", icon: "check" },
                          cancel: { label: "Discard", icon: "close" },
                        },
                        kind: "expression",
                      },
                      {
                        name: "onSubmit",
                        value: "(context, values) => console.log(context, values)",
                        kind: "expression",
                      },
                    ],
                    onPreviewSubmit: (payload) =>
                      setButtonsOutput({
                        action: "editor:submit",
                        payload: formatSerializedPayload(payload),
                      }),
                  })
                }
              >
                View Code in Editor
              </Button>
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
                  schema={BUTTONS_ORDER_SCHEMA}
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
                  services={{
                    previewQuote: (context, values) =>
                      setButtonsOutput({
                        action: "custom:previewQuote",
                        handler: context.handlerName,
                        values: formatSerializedPayload(values),
                      }),
                  }}
                  onCancel={(context, values) =>
                    setButtonsOutput({
                      action: `public:${context.action}`,
                      values,
                    })
                  }
                  onSubmit={async (context, values) => {
                    await new Promise((r) => setTimeout(r, 900));
                    setButtonsOutput({
                      action: `public:${context.action}`,
                      payload: formatSerializedPayload(values),
                    });
                  }}
                />
              </div>
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Button Event Inspector</h4>
              {buttonsOutput !== null ? (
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
            9. COMPONENT GALLERY & DECLARATIVE CUSTOM EXTENSIBILITY
        ==================================================================== */}
        <Collapse
          id="demo-components"
          title="9. Component Gallery & Custom Field Extensibility"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Built-in controls alongside a custom <code>starRating</code> widget
              passed via <code>&lt;Form components=&#123;...&#125; /&gt;</code>.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  editor.openEditor({
                    title: "Component Gallery — Live Code Editor",
                    subtitle: "Inspect built-in controls and custom components.",
                    schema: gallerySchema,
                    componentName: "ComponentGalleryForm",
                    disabled: galleryDisabled,
                    props: [
                      { name: "disabled", value: galleryDisabled, kind: "expression" },
                      {
                        name: "buttons",
                        value: { submit: { label: "Inspect All Controls" } },
                        kind: "expression",
                      },
                      {
                        name: "onSubmit",
                        value: "(context, values) => console.log(context, values)",
                        kind: "expression",
                      },
                    ],
                    onPreviewSubmit: (payload) =>
                      setGalleryOutput(formatSerializedPayload(payload)),
                  })
                }
              >
                View Code in Editor
              </Button>
              <Checkbox
                label="Disabled"
                checked={galleryDisabled}
                onChange={setGalleryDisabled}
              />
              <Checkbox
                label="No Border"
                checked={galleryNoBorder}
                onChange={setGalleryNoBorder}
              />
            </div>
          </div>

          <div className="ff-fg-split">
            <div
              className={clsx(
                "ff-fg-card",
                galleryDisabled && "ff-fg-card--disabled"
              )}
            >
              <Form
                schema={gallerySchema}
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
                components={{
                  starRating: ({ label, value, error, disabled, onChange }) => (
                    <div
                      className={clsx(
                        "ff-fg-rating",
                        disabled && "ff-fg-rating--disabled"
                      )}
                    >
                      <span className="ff-fg-rating__label">
                        {label ?? "Service Rating"}
                      </span>
                      <div
                        className="ff-fg-rating__stars"
                        role="radiogroup"
                        aria-label={label ?? "Service Rating"}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Button
                            key={star}
                            size="xs"
                            variant={
                              star <= Number(value ?? 0) ? "warning" : "outline"
                            }
                            disabled={disabled}
                            aria-label={`${star} Stars`}
                            onClick={() => onChange(star)}
                          >
                            ★
                          </Button>
                        ))}
                      </div>
                      {error && <p className="ff-fg-error-text">{error}</p>}
                    </div>
                  ),
                }}
                buttons={{ submit: { label: "Inspect All Controls" } }}
                onSubmit={(context, values) =>
                  setGalleryOutput({
                    formId: context.formId,
                    values: formatSerializedPayload(values),
                  })
                }
              />
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Component State Output</h4>
              {galleryOutput !== null ? (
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

      <LiveCodeEditor
        open={editor.isOpen}
        title={editor.title}
        subtitle={editor.subtitle}
        defaultTabId="schema-json"
        tabs={editor.tabs}
        onClose={editor.closeEditor}
      />
    </div>
  );
}