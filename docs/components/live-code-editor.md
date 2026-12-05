# Live Code Editor

The `LiveCodeEditor` component is a split-pane modal editor for inspecting, editing, and previewing live React and configuration examples in FlowForge applications.

It pairs an editable source code pane with a live rendered preview pane, allowing users to modify code, switch between multiple tabs, copy source code, reset edits, and observe live results immediately.

[Open Live Code Editor in Playground](/playground/live-code-editor)

---

## Overview

`LiveCodeEditor` is a standalone, reusable UI component that renders a two-column modal dialog (`Editable Source` and `Live Rendered Result`).

Each tab defines its own `initialCode` string and a synchronous `renderPreview(code)` function. This callback receives the current source string and is responsible for interpreting it and returning the rendered `ReactNode`.

### Key Features

- Split-pane modal layout with editable source code on the left and live preview on the right
- Single-tab and multi-tab modes with independent per-tab edit buffers
- Automatic preview evaluation on every change
- Built-in error boundary handling with inline diagnostic feedback
- Built-in **Reset Code**, **Copy Code**, and **Close** toolbar actions
- Keyboard `Escape` and backdrop click dismissal
- Accessible `role="dialog"` and `aria-modal="true"` attributes
- Responsive single-column stacking on screens narrower than `960px`

---

## Import

```tsx
import { LiveCodeEditor } from "@/shared/components";
```

---

## Basic Usage

Provide `open`, `title`, `tabs`, and `onClose` to display a single-tab live code editor. TypeScript automatically infers the `tabs` structure and `renderPreview` parameter types directly from `LiveCodeEditor`:

```tsx
import {
  useState,
  type ComponentProps,
} from "react";
import { Button } from "@/engine/components";
import { LiveCodeEditor } from "@/shared/components";

type ButtonVariant = ComponentProps<typeof Button>["variant"];
type ButtonSize = ComponentProps<typeof Button>["size"];

function extractStringProp(
  code: string,
  propName: string
): string | undefined {
  const match = code.match(new RegExp(`\\b${propName}=["']([^"']*)["']`));
  return match ? match[1] : undefined;
}

export function BasicLiveEditorExample() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick="{()" variant="outline"> setOpen(true)}
      >
        View Code in Editor
      </Button>

      <LiveCodeEditor
        open={open}
        title="Button Configuration"
        subtitle="Edit the TSX props on the left to update the preview."
        defaultTabId="deploy-button"
        tabs={[
          {
            id: "deploy-button",
            label: "DeployButton.tsx",
            language: "TSX",
            initialCode: `import { Button } from "@/engine/components";

export function DeployButton() {
  return (
    <Button label="Deploy Release" preset="send" size="md" variant="primary"/>
  );
}`,
            renderPreview: (code) => {
              const label =
                extractStringProp(code, "label") ?? "Deploy Release";
              const variant = (extractStringProp(code, "variant") ??
                "primary") as ButtonVariant;
              const size = (extractStringProp(code, "size") ??
                "md") as ButtonSize;

              return (
                <Button label="{label}" preset="send" size="{size}" variant="{variant}"/>
              );
            },
          },
        ]}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
```

[Open Basic Usage in Playground](/playground/live-code-editor?focusId=live-code-editor-basic-usage)

---

## Multi-Tab Mode

Pass multiple tab items to `tabs` to display a tab switcher in the editor header. Use `defaultTabId` to control which tab is selected initially.

```tsx
import {
  useState,
  type ComponentProps,
} from "react";
import {
  Button,
  Input,
  Layout,
} from "@/engine/components";
import { LiveCodeEditor } from "@/shared/components";

type LayoutColumns = ComponentProps<typeof Layout>["columns"];
type LayoutGap = ComponentProps<typeof Layout>["gap"];

function extractStringProp(
  code: string,
  propName: string
): string | undefined {
  const match = code.match(new RegExp(`\\b${propName}=["']([^"']*)["']`));
  return match ? match[1] : undefined;
}

function extractNumberProp(
  code: string,
  propName: string
): number | undefined {
  const match = code.match(
    new RegExp(`\\b${propName}=\\{\\s*(-?\\d+(?:\\.\\d+)?)\\s*\\}`)
  );
  return match ? Number(match[1]) : undefined;
}

export function MultiTabEditorExample() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick="{()" variant="outline"> setOpen(true)}
      >
        Open Multi-Tab Editor
      </Button>

      <LiveCodeEditor
        open={open}
        title="Multi-Tab Component Sandbox"
        subtitle="Switch between ButtonExample.tsx and LayoutExample.tsx."
        defaultTabId="button-example"
        tabs={[
          {
            id: "button-example",
            label: "ButtonExample.tsx",
            language: "TSX",
            initialCode: `import { Button } from "@/engine/components";

export function ButtonExample() {
  return (
    <Button label="Save Changes" preset="save" size="md" variant="primary"/>
  );
}`,
            renderPreview: (code) => {
              const label =
                extractStringProp(code, "label") ?? "Save Changes";

              return (
                <Button label="{label}" preset="save" size="md" variant="primary"/>
              );
            },
          },
          {
            id: "layout-example",
            label: "LayoutExample.tsx",
            language: "TSX",
            initialCode: `import {
  Input,
  Layout,
} from "@/engine/components";

export function LayoutExample() {
  return (
    <Layout bordered columns="{2}" gap="md">
      <Input label="First Name" placeholder="Ada"/>

      <Input label="Last Name" placeholder="Lovelace"/>
    </Layout>
  );
}`,
            renderPreview: (code) => {
              const rawColumns = extractNumberProp(code, "columns") ?? 2;
              const columns = (
                rawColumns >= 1 && rawColumns <= 12 ? rawColumns : 2
              ) as LayoutColumns;
              const gap = (extractStringProp(code, "gap") ??
                "md") as LayoutGap;

              return (
                <Layout bordered columns="{columns}" gap="{gap}">
                  <Input label="First Name" placeholder="Ada"/>

                  <Input label="Last Name" placeholder="Lovelace"/>
                </Layout>
              );
            },
          },
        ]}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
```

### Per-Tab State & Reset Behavior

- Each tab stores its edited code string independently by `tab.id`, preserving edits when switching between tabs.
- Clicking **Reset Code** restores only the currently active tab back to its `initialCode`.
- Clicking **Copy Code** copies the active tab's current code string to the clipboard.

[Open Multi-Tab Mode in Playground](/playground/live-code-editor?focusId=live-code-editor-multi-tab)

---

## Language Badge & Execution Scope

The `language` property on each tab item accepts any `string` (such as `"TSX"`, `"TypeScript"`, or `"JSON"`), which is rendered purely as a visual display badge in the source pane header.

- Setting `language` does **not** enable language-specific syntax highlighting, tokenization, compilation, or multi-language runtime execution. The source pane renders a plain monospace `<textarea>`.
- All preview rendering is driven exclusively by your tab's synchronous `renderPreview(code)` callback returning a `ReactNode`.

---

## Error Diagnostics

Whenever `renderPreview(code)` throws an `Error`—such as malformed source syntax or custom prop validation throwing an error—`LiveCodeEditor` catches the exception and displays a diagnostic banner beneath the code pane without crashing the application.

```tsx
import {
  useState,
  type ComponentProps,
} from "react";
import {
  Button,
  Input,
  Layout,
} from "@/engine/components";
import { LiveCodeEditor } from "@/shared/components";

type LayoutColumns = ComponentProps<typeof Layout>["columns"];

function extractNumberProp(
  code: string,
  propName: string
): number | undefined {
  const match = code.match(
    new RegExp(`\\b${propName}=\\{\\s*(-?\\d+(?:\\.\\d+)?)\\s*\\}`)
  );
  return match ? Number(match[1]) : undefined;
}

export function ErrorDiagnosticsExample() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick="{()" variant="outline"> setOpen(true)}
      >
        Open Error Diagnostic Example
      </Button>

      <LiveCodeEditor
        open={open}
        title="Validation Error Handling"
        subtitle="Change columns={0} to a valid value between 1 and 12 to clear the diagnostic banner."
        defaultTabId="validated-layout"
        tabs={[
          {
            id: "validated-layout",
            label: "WorkspaceLayout.tsx",
            language: "TSX",
            initialCode: `import {
  Input,
  Layout,
} from "@/engine/components";

export function WorkspaceLayout() {
  return (
    <Layout bordered columns="{0}">
      <Input label="Workspace" placeholder="Enter value..."/>
    </Layout>
  );
}`,
            renderPreview: (code) => {
              const rawColumns = extractNumberProp(code, "columns");

              if (
                typeof rawColumns !== "number" ||
                rawColumns < 1 ||
                rawColumns > 12
              ) {
                throw new Error(
                  '"columns" must be a number between 1 and 12.'
                );
              }

              return (
                <Layout LayoutColumns} as bordered columns="{rawColumns">
                  <Input label="Workspace" placeholder="Enter value..."/>
                </Layout>
              );
            },
          },
        ]}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
```

Once the syntax or validation error is corrected, the diagnostic banner clears automatically and the live preview updates immediately.

[Open Error Diagnostics in Playground](/playground/live-code-editor?focusId=live-code-editor-error-handling)

---

## Dismissal & Keyboard Accessibility

`LiveCodeEditor` renders with `role="dialog"`, `aria-modal="true"`, and `aria-label={title}`. Users can dismiss the modal in three ways:

- Clicking the **Close** button in the header toolbar
- Pressing the `Escape` key while `open` is `true`
- Clicking the backdrop outside the modal container

---

## Optional Type Imports

For normal component usage, importing `LiveCodeEditor` alone is sufficient because TypeScript automatically infers all prop and tab types.

When you need explicit type annotations—such as extracting tab configurations into standalone constants or building wrapper components—you can import `LiveCodeEditorProps` and `LiveCodeTab` from the public entry point:

```tsx
import type {
  LiveCodeEditorProps,
  LiveCodeTab,
} from "@/shared/components";
```

---

## API

### LiveCodeEditorProps

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `open` | `boolean` | — | Controls whether the editor modal is visible |
| `title` | `string` | — | Heading displayed in the top bar of the editor window |
| `subtitle` | `string` | — | Optional secondary description rendered beneath `title` |
| `tabs` | `LiveCodeTab[]` | — | Array of editable code tabs; renders a tab bar when more than one tab is provided |
| `defaultTabId` | `string` | `tabs[0]?.id` | Identifier of the tab selected initially when the editor opens |
| `onClose` | `() => void` | — | Callback invoked when the user closes the editor |

### LiveCodeTab

| Property | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique identifier for the tab (e.g. `"button-example"`, `"layout-example"`) |
| `label` | `string` | Display label shown in the tab switcher and code pane header |
| `language` | `string` | Visual display label rendered as a badge in the code pane header (e.g. `"TSX"`, `"JSON"`); does not enable syntax highlighting or language execution |
| `initialCode` | `string` | Initial code string loaded when the editor opens or when **Reset Code** is clicked |
| `renderPreview` | `(code: string) => ReactNode` | Synchronously processes the current code string and returns the `ReactNode` rendered in the preview pane |

### Type Definitions

```typescript
import type { ReactNode } from "react";

export interface LiveCodeTab {
  id: string;
  label: string;
  language: string;
  initialCode: string;
  renderPreview: (code: string) => ReactNode;
}

export interface LiveCodeEditorProps {
  open: boolean;
  title: string;
  subtitle?: string;
  tabs: LiveCodeTab[];
  defaultTabId?: string;
  onClose: () => void;
}
```

---

## Examples

### Dynamic Tab Generation

```tsx
import type { ReactNode } from "react";
import type { LiveCodeTab } from "@/shared/components";

function createComponentEditorTab(
  id: string,
  label: string,
  initialCode: string,
  render: (code: string) => ReactNode
): LiveCodeTab {
  return {
    id,
    label,
    language: "TSX",
    initialCode,
    renderPreview: render,
  };
}
```

---

## Related Components

- [Button](/docs/components/button)
- [Layout](/docs/components/layout)