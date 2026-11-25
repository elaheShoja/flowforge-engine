export type ComponentCategory =
  | "general"
  | "form"
  | "feedback";

export interface ComponentMeta {
  id: string;
  name: string;
  category: ComponentCategory;
  description: string;
  docsPath: string;
  playgroundPath: string;
  status:
    | "stable"
    | "experimental"
    | "deprecated";
  showInPlayground: boolean;
}

export const componentRegistry: ComponentMeta[] = [
  {
    id: "input",
    name: "Input",
    category: "form",
    description:
      "A flexible text input component for FlowForge forms.",
    docsPath: "/docs/components/input",
    playgroundPath: "/playground/input",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "input-type",
    name: "Input Type",
    category: "form",
    description:
      "A configurable input component that provides specialized behavior and defaults for different input types.",
    docsPath: "/docs/components/input-type",
    playgroundPath: "/playground/input-type",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "textarea",
    name: "Textarea",
    category: "form",
    description:
      "A flexible multiline text input component for FlowForge forms.",
    docsPath: "/docs/components/textarea",
    playgroundPath: "/playground/textarea",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "flag",
    name: "Flag",
    category: "general",
    description:
      "A reusable component for displaying registered flags through the FlowForge flag asset system.",
    docsPath: "/docs/components/flag",
    playgroundPath: "/playground/flag",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "select",
    name: "Select",
    category: "form",
    description:
      "A flexible single and multi-value selection component for FlowForge forms.",
    docsPath: "/docs/components/select",
    playgroundPath: "/playground/select",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "checkbox",
    name: "Checkbox",
    category: "form",
    description:
      "A flexible checkbox component for selecting boolean values in FlowForge forms.",
    docsPath: "/docs/components/checkbox",
    playgroundPath: "/playground/checkbox",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "radio",
    name: "Radio",
    category: "form",
    description:
      "A flexible radio component for selecting one option from a group of mutually exclusive values.",
    docsPath: "/docs/components/radio",
    playgroundPath: "/playground/radio",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "switch",
    name: "Switch",
    category: "form",
    description:
      "A flexible switch component for toggling boolean values in FlowForge forms.",
    docsPath: "/docs/components/switch",
    playgroundPath: "/playground/switch",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "group-input",
    name: "Group Input",
    category: "form",
    description:
      "A composite form component for grouping multiple FlowForge components into a single field layout.",
    docsPath: "/docs/components/group-input",
    playgroundPath: "/playground/group-input",
    status: "experimental",
    showInPlayground: true,
  },

  {
    id: "button",
    name: "Button",
    category: "general",
    description:
      "A flexible button component with multiple variants, sizes, states, and icon support.",
    docsPath: "/docs/components/button",
    playgroundPath: "/playground/button",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "spinner",
    name: "Spinner",
    category: "feedback",
    description:
      "A reusable loading indicator for displaying asynchronous progress and loading states.",
    docsPath: "/docs/components/spinner",
    playgroundPath: "/playground/spinner",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "collapse",
    name: "Collapse",
    category: "general",
    description:
      "A reusable collapsible content component for showing and hiding content.",
    docsPath: "/docs/components/collapse",
    playgroundPath: "/playground/collapse",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "collapse-group",
    name: "Collapse Group",
    category: "general",
    description:
      "A component for coordinating multiple Collapse components and managing their open state.",
    docsPath: "/docs/components/collapse-group",
    playgroundPath: "/playground/collapse-group",
    status: "stable",
    showInPlayground: true,
  },
  
  {
    id: "layout",
    name: "Layout",
    category: "general",
    description:
      "A flexible layout component for organizing and structuring content in FlowForge applications.",
    docsPath: "/docs/components/layout",
    playgroundPath: "/playground/layout",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "live-code-editor",
    name: "Live Code Editor",
    category: "general",
    description:
      "A reusable split-pane live code editor modal with multi-tab support, instant preview evaluation, and diagnostic error reporting.",
    docsPath: "/docs/components/live-code-editor",
    playgroundPath: "/playground/live-code-editor",
    status: "stable",
    showInPlayground: true,
  },

  {
    id: "form-engine",
    name: "Form Engine",
    category: "form",
    description:
      "A flexible, container-centric form orchestrator supporting code-first JSX and metadata-driven schema definitions.",
    docsPath: "/docs/form-engine",
    playgroundPath: "/playground/form-engine",
    status: "stable",
    showInPlayground: true,
  },
];

export function getComponentById(
  componentId: string
): ComponentMeta | undefined {
  return componentRegistry.find(
    (component) =>
      component.id === componentId
  );
}