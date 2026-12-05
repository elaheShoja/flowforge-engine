import { useMemo, useState, type ComponentProps } from "react";

import {
  Button,
  Checkbox,
  Collapse,
  CollapseGroup,
  Input,
  Layout,
  Select,
  Switch,
} from "@/engine/components";
import { LiveCodeEditor } from "@/shared/components";

import "../Playground.css";

interface LiveCodeEditorDemoProps {
  focusId?: string;
  innerFocusId?: string;
}

type OptionalString = string | undefined;
type OptionalNumber = number | undefined;
type OptionalBoolean = boolean | undefined;

type ButtonPreset = ComponentProps<typeof Button>["preset"];
type ButtonVariant = ComponentProps<typeof Button>["variant"];
type ButtonSize = ComponentProps<typeof Button>["size"];
type LayoutCols = ComponentProps<typeof Layout>["columns"];
type LayoutGap = ComponentProps<typeof Layout>["gap"];

function extractStringProp(code: string, propName: string): OptionalString {
  const match = code.match(new RegExp(`\\b${propName}=["']([^"']*)["']`)); return match ? match[1] : undefined; }  function extractNumberProp(code: string, propName: string): OptionalNumber { const match = code.match( new RegExp(`\\b${propName}=\\{\\s*(-?\\d+(?:\\.\\d+)?)\\s*\\}`)
  );
  return match ? Number(match[1]) : undefined;
}

function extractBooleanProp(code: string, propName: string): OptionalBoolean {
  const explicitMatch = code.match(
    new RegExp(`\\b${propName}=\\{\\s*(true\vert{}false)\\s*\\}`) ); if (explicitMatch) { return explicitMatch[1] === "true"; }  const shorthandMatch = code.match( new RegExp(`(?:^\vert{}\\s)${propName}(?=\\s|/?>)`, "m")
  );
  if (shorthandMatch) {
    return true;
  }

  return undefined;
}

function validateBasicJsxStructure(code: string, requiredTag: string): void {
  const trimmed = code.trim();
  if (!trimmed) {
    throw new Error("Code cannot be empty.");
  }

  const openBraces = (trimmed.match(/\{/g) || []).length;
  const closeBraces = (trimmed.match(/\}/g) || []).length;
  if (openBraces !== closeBraces) {
    throw new Error("Unbalanced curly braces '{' and '}' in TSX source.");
  }

  if (!trimmed.includes(`<${requiredTag}`)) { throw new Error(`Expected <${requiredTag}> component in TSX source.`);
  }
}

const SAMPLE_MULTI_TABS = [
  {
    id: "button-tsx",
    label: "ButtonExample.tsx",
    language: "TSX",
    initialCode: `import { Button } from "@/engine/components";

export function ButtonExample() {
  return (
    <Button
      preset="save"
      label="Save Changes"
      variant="primary"
      size="md"
      loading={false}
      disabled={true}
    />
  );
}`,
    renderPreview: (code: string) => {
      validateBasicJsxStructure(code, "Button");

      const preset = extractStringProp(code, "preset") as ButtonPreset;
      const label = extractStringProp(code, "label") ?? "Save Changes";
      const variant = (extractStringProp(code, "variant") ??
        "primary") as ButtonVariant;
      const size = (extractStringProp(code, "size") ?? "md") as ButtonSize;
      const loading = extractBooleanProp(code, "loading") ?? false;
      const disabled = extractBooleanProp(code, "disabled") ?? false;

      return (
        <Button
          preset={preset}
          label={label}
          variant={variant}
          size={size}
          loading={loading}
          disabled={disabled}
        />
      );
    },
  },
  {
    id: "layout-tsx",
    label: "LayoutExample.tsx",
    language: "TSX",
    initialCode: `import {
  Input,
  Layout,
} from "@/engine/components";

export function LayoutExample() {
  return (
    <Layout
      columns={2}
      gap="md"
      bordered={true}
    >
      <Input
        label="First Name"
        placeholder="Ada"
      />

      <Input
        label="Last Name"
        placeholder="Lovelace"
      />
    </Layout>
  );
}`,
    renderPreview: (code: string) => {
      validateBasicJsxStructure(code, "Layout");

      const rawColumns = extractNumberProp(code, "columns") ?? 2;
      if (rawColumns < 1 || rawColumns > 12) {
        throw new Error('"columns" must be a number between 1 and 12.');
      }

      const columns = rawColumns as LayoutCols;
      const gap = (extractStringProp(code, "gap") ?? "md") as LayoutGap;
      const bordered = extractBooleanProp(code, "bordered") ?? false;

      const inputMatches = [...code.matchAll(/<Input[\s\S]*?\/>/g)];
      const firstInputBlock = inputMatches[0]?.[0] ?? "";
      const secondInputBlock = inputMatches[1]?.[0] ?? "";

      const firstLabel =
        extractStringProp(firstInputBlock, "label") ?? "First Name";
      const firstPlaceholder =
        extractStringProp(firstInputBlock, "placeholder") ?? "Ada";

      const secondLabel =
        extractStringProp(secondInputBlock, "label") ?? "Last Name";
      const secondPlaceholder =
        extractStringProp(secondInputBlock, "placeholder") ?? "Lovelace";

      return (
        <Layout
          columns={columns}
          gap={gap}
          bordered={bordered}
        >
          <Input
            label={firstLabel}
            placeholder={firstPlaceholder}
          />

          <Input
            label={secondLabel}
            placeholder={secondPlaceholder}
          />
        </Layout>
      );
    },
  },
];

const BASIC_SINGLE_TAB = [
  {
    id: "basic-button-tsx",
    label: "DeployButton.tsx",
    language: "TSX",
    initialCode: `import { Button } from "@/engine/components";

export function DeployButton() {
  return (
    <Button
      preset="send"
      label="Deploy Release"
      variant="primary"
      size="md"
      fullWidth={false}
    />
  );
}`,
    renderPreview: (code: string) => {
      validateBasicJsxStructure(code, "Button");

      const preset = (extractStringProp(code, "preset") ??
        "send") as ButtonPreset;
      const label = extractStringProp(code, "label") ?? "Deploy Release";
      const variant = (extractStringProp(code, "variant") ??
        "primary") as ButtonVariant;
      const size = (extractStringProp(code, "size") ?? "md") as ButtonSize;
      const fullWidth = extractBooleanProp(code, "fullWidth") ?? false;

      return (
        <Button
          preset={preset}
          label={label}
          variant={variant}
          size={size}
          fullWidth={fullWidth}
        />
      );
    },
  },
];

const ERROR_DIAGNOSTIC_TABS = [
  {
    id: "broken-tsx",
    label: "WorkspaceLayout.tsx",
    language: "TSX",
    initialCode: `import {
  Input,
  Layout,
} from "@/engine/components";

export function WorkspaceLayout() {
  return (
    <Layout
      columns={0}
      bordered={true}
    >
      <Input
        label="Workspace"
        placeholder="Enter value..."
      />
    </Layout>
  );
}`,
    renderPreview: (code: string) => {
      validateBasicJsxStructure(code, "Layout");

      const rawColumns = extractNumberProp(code, "columns");
      if (
        typeof rawColumns !== "number" ||
        rawColumns < 1 ||
        rawColumns > 12
      ) {
        throw new Error('"columns" must be a number between 1 and 12.');
      }

      const columns = rawColumns as LayoutCols;
      const bordered = extractBooleanProp(code, "bordered") ?? false;
      const inputMatch = code.match(/<Input[\s\S]*?\/>/)?.[0] ?? "";
      const label = extractStringProp(inputMatch, "label") ?? "Workspace";
      const placeholder =
        extractStringProp(inputMatch, "placeholder") ?? "Enter value...";

      return (
        <Layout
          columns={columns}
          bordered={bordered}
        >
          <Input
            label={label}
            placeholder={placeholder}
          />
        </Layout>
      );
    },
  },
];

export default function LiveCodeEditorDemo({
  focusId,
  innerFocusId,
}: LiveCodeEditorDemoProps) {
  /* ==================================================
     Section IDs
  ================================================== */

  const sectionIds = [
    "live-code-editor-interactive",
    "live-code-editor-basic-usage",
    "live-code-editor-multi-tab",
    "live-code-editor-error-handling",
  ];

  const [sectionActiveIds, setSectionActiveIds] = useState<string[]>([
    focusId && sectionIds.includes(focusId)
      ? focusId
      : "live-code-editor-interactive",
  ]);

  /* ==================================================
     Interactive Playground State
  ================================================== */

  const [editorTitle, setEditorTitle] = useState("FlowForge Live Code Editor");
  const [showSubtitle, setShowSubtitle] = useState(true);
  const [multiTabEnabled, setMultiTabEnabled] = useState(true);
  const [defaultTabId, setDefaultTabId] = useState("button-tsx");
  const [interactiveOpen, setInteractiveOpen] = useState(false);

  /* ==================================================
     Dedicated Section Modal States
  ================================================== */

  const [basicOpen, setBasicOpen] = useState(
    innerFocusId === "live-code-editor-basic-open"
  );
  const [multiTabOpen, setMultiTabOpen] = useState(
    innerFocusId === "live-code-editor-multi-tab-open"
  );
  const [errorOpen, setErrorOpen] = useState(
    innerFocusId === "live-code-editor-error-open"
  );

  const interactiveTabs = useMemo(
    () => (multiTabEnabled ? SAMPLE_MULTI_TABS : [SAMPLE_MULTI_TABS[0]]),
    [multiTabEnabled]
  );

  return (
    <div className="playground-stack">
      <CollapseGroup
        activeIds={sectionActiveIds}
        multiple
        onChange={setSectionActiveIds}
        focusId={
          focusId && sectionIds.includes(focusId) ? focusId : undefined
        }
      >
        {/* ==================================================
            Interactive Playground
        ================================================== */}

        <Collapse
          id="live-code-editor-interactive"
          title="Interactive Playground"
        >
          <div className="playground-section">
            <div className="playground-controls">
              <div className="playground-control">
                <Input
                  label="Editor Title"
                  value={editorTitle}
                  onChange={(e) => setEditorTitle(e.target.value)}
                />
              </div>

              <div className="playground-control">
                <Select
                  label="Default Active Tab"
                  value={defaultTabId}
                  disabled={!multiTabEnabled}
                  onChange={setDefaultTabId}
                  options={[
                    { value: "button-tsx", label: "ButtonExample.tsx" },
                    { value: "layout-tsx", label: "LayoutExample.tsx" },
                  ]}
                />
              </div>

              <Checkbox
                label="Show Subtitle"
                checked={showSubtitle}
                onChange={setShowSubtitle}
                alignWithField
              />

              <Switch
                label="Enable Multiple Tabs"
                checked={multiTabEnabled}
                onChange={setMultiTabEnabled}
              />
            </div>

            <div className="playground-actions">
              <Button
                variant="primary"
                onClick={() => setInteractiveOpen(true)}
              >
                Launch Configured Editor
              </Button>
            </div>

            <LiveCodeEditor
              open={interactiveOpen}
              title={editorTitle || "FlowForge Live Code Editor"}
              subtitle={
                showSubtitle
                  ? "Edit the TSX source code on the left and observe the live preview on the right."
                  : undefined
              }
              tabs={interactiveTabs}
              defaultTabId={defaultTabId}
              onClose={() => setInteractiveOpen(false)}
            />
          </div>
        </Collapse>

        {/* ==================================================
            Basic Usage
        ================================================== */}

        <Collapse
          id="live-code-editor-basic-usage"
          title="Basic Usage"
        >
          <div className="playground-section">
            <div className="playground-section__header">
              <h2>Basic Usage</h2>
              <p>
                Open a single-tab live editor where edits in the TSX source pane immediately re-render the live preview.
              </p>
            </div>

            <div className="playground-actions">
              <Button
                variant="outline"
                onClick={() => setBasicOpen(true)}
              >
                Open Basic Live Editor
              </Button>
            </div>

            <LiveCodeEditor
              open={basicOpen}
              title="Basic Button Component"
              subtitle="Modify preset, label, variant, size, or fullWidth in the TSX source."
              tabs={BASIC_SINGLE_TAB}
              onClose={() => setBasicOpen(false)}
            />
          </div>
        </Collapse>

        {/* ==================================================
            Multi-Tab Mode
        ================================================== */}

        <Collapse
          id="live-code-editor-multi-tab"
          title="Multi-Tab Mode"
        >
          <div className="playground-section">
            <div className="playground-section__header">
              <h2>Multi-Tab Mode</h2>
              <p>
                Provide multiple LiveCodeTab entries to switch between component examples while preserving per-tab edits and reset state.
              </p>
            </div>

            <div className="playground-actions">
              <Button
                variant="outline"
                onClick={() => setMultiTabOpen(true)}
              >
                Open Multi-Tab Editor
              </Button>
            </div>

            <LiveCodeEditor
              open={multiTabOpen}
              title="Multi-Tab Component Sandbox"
              subtitle="Switch between ButtonExample.tsx and LayoutExample.tsx."
              tabs={SAMPLE_MULTI_TABS}
              defaultTabId="layout-tsx"
              onClose={() => setMultiTabOpen(false)}
            />
          </div>
        </Collapse>

        {/* ==================================================
            Error Diagnostics
        ================================================== */}

        <Collapse
          id="live-code-editor-error-handling"
          title="Error Diagnostics"
        >
          <div className="playground-section">
            <div className="playground-section__header">
              <h2>Error Diagnostics</h2>
              <p>
                When renderPreview throws a syntax or validation error, LiveCodeEditor catches it and renders a diagnostic banner below the code pane.
              </p>
            </div>

            <div className="playground-actions">
              <Button
                variant="outline"
                onClick={() => setErrorOpen(true)}
              >
                Open Error Diagnostic Example
              </Button>
            </div>

            <LiveCodeEditor
              open={errorOpen}
              title="Validation Error Handling"
              subtitle="Change columns={0} to a valid value between 1 and 12 to clear the diagnostic banner."
              tabs={ERROR_DIAGNOSTIC_TABS}
              onClose={() => setErrorOpen(false)}
            />
          </div>
        </Collapse>
      </CollapseGroup>
    </div>
  );
}