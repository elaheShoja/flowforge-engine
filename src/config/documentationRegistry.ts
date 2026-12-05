export type DocumentationSection =
  | "getting-started"
  | "guides"
  | "components"
  | "form-engine"
  | "form-builder"
  | "service"
  | "api"
  | "database"
  | "architecture"
  | "design-system"
  | "decisions"
  | "challenges"
  | "screenshots"
  | "roadmap"
  | "validation";

export interface DocumentationItem {
  id: string;
  title: string;
  description?: string;
  section: DocumentationSection;
  path: string;
  order?: number;
  componentId?: string;
  playgroundPath?: string;
  contentPath?: string;
}

export interface DocumentationGroup {
  id: DocumentationSection;
  title: string;
  items: DocumentationItem[];
  order: number;
}

export const documentationGroups: DocumentationGroup[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    order: 1,
    items: [],
  },

  {
    id: "guides",
    title: "Guides",
    order: 2,
    items: [],
  },

  {
    id: "components",
    title: "Components",
    order: 3,
    items: [
      {
        id: "components-overview",
        title: "Overview",
        description:
          "Explore the FlowForge component library and its available UI components.",
        section: "components",
        path: "/docs/components",
        contentPath: "components/overview.md",
        order: 1,
      },

      {
        id: "input",
        title: "Input",
        description:
          "A flexible and reusable text input component.",
        section: "components",
        path: "/docs/components/input",
        contentPath: "components/input.md",
        order: 2,
        componentId: "input",
        playgroundPath: "/playground/input",
      },

      {
        id: "input-type",
        title: "Input Type",
        description:
          "A configurable input component supporting specialized input types and their associated behavior and defaults.",
        section: "components",
        path: "/docs/components/input-type",
        contentPath: "components/input-type.md",
        order: 3,
        componentId: "input-type",
        playgroundPath: "/playground/input-type",
      },

      {
        id: "textarea",
        title: "Textarea",
        description:
          "A flexible multiline text input component.",
        section: "components",
        path: "/docs/components/textarea",
        contentPath: "components/textarea.md",
        order: 4,
        componentId: "textarea",
        playgroundPath: "/playground/textarea",
      },

      {
        id: "flag",
        title: "Flag",
        description:
          "A reusable component for displaying registered flags through the FlowForge flag asset system.",
        section: "components",
        path: "/docs/components/flag",
        contentPath: "components/flag.md",
        order: 5,
        componentId: "flag",
        playgroundPath: "/playground/flag",
      },

      {
        id: "select",
        title: "Select",
        description:
          "A flexible single and multi-value selection component.",
        section: "components",
        path: "/docs/components/select",
        contentPath: "components/select.md",
        order: 7,
        componentId: "select",
        playgroundPath: "/playground/select",
      },

      {
        id: "checkbox",
        title: "Checkbox",
        description:
          "A flexible checkbox component for selecting boolean values.",
        section: "components",
        path: "/docs/components/checkbox",
        contentPath: "components/checkbox.md",
        order: 8,
        componentId: "checkbox",
        playgroundPath: "/playground/checkbox",
      },

      {
        id: "radio",
        title: "Radio",
        description:
          "A flexible radio component for selecting one option from a group of mutually exclusive values.",
        section: "components",
        path: "/docs/components/radio",
        contentPath: "components/radio.md",
        order: 9,
        componentId: "radio",
        playgroundPath: "/playground/radio",
      },

      {
        id: "switch",
        title: "Switch",
        description:
          "A flexible switch component for toggling boolean values.",
        section: "components",
        path: "/docs/components/switch",
        contentPath: "components/switch.md",
        order: 10,
        componentId: "switch",
        playgroundPath: "/playground/switch",
      },

      {
        id: "group-input",
        title: "Group Input",
        description:
          "A composite form component for grouping multiple FlowForge components into a single field layout.",
        section: "components",
        path: "/docs/components/group-input",
        contentPath: "components/group-input.md",
        order: 11,
        componentId: "group-input",
        playgroundPath: "/playground/group-input",
      },

      {
        id: "button",
        title: "Button",
        description:
          "A flexible button component with multiple variants, sizes, states, and icon support.",
        section: "components",
        path: "/docs/components/button",
        contentPath: "components/button.md",
        order: 12,
        componentId: "button",
        playgroundPath: "/playground/button",
      },

      {
        id: "spinner",
        title: "Spinner",
        description:
          "A reusable loading indicator for displaying asynchronous progress and loading states.",
        section: "components",
        path: "/docs/components/spinner",
        contentPath: "components/spinner.md",
        order: 13,
        componentId: "spinner",
        playgroundPath: "/playground/spinner",
      },

      {
        id: "collapse",
        title: "Collapse",
        description:
          "A reusable collapsible content component for showing and hiding content.",
        section: "components",
        path: "/docs/components/collapse",
        contentPath: "components/collapse.md",
        order: 14,
        componentId: "collapse",
        playgroundPath: "/playground/collapse",
      },

      {
        id: "collapse-group",
        title: "Collapse Group",
        description:
          "A component for coordinating multiple Collapse components and managing their open state.",
        section: "components",
        path: "/docs/components/collapse-group",
        contentPath: "components/collapse-group.md",
        order: 15,
        componentId: "collapse-group",
        playgroundPath: "/playground/collapse-group",
      },

      {
        id: "layout",
        title: "Layout",
        description:
          "A flexible layout component for arranging child components in a grid.",
        section: "components",
        path: "/docs/components/layout",
        contentPath: "components/layout.md",
        order: 16,
        componentId: "layout",
        playgroundPath: "/playground/layout",
      },

      {
        id: "live-code-editor",
        title: "Live Code Editor",
        description:
          "A reusable split-pane live code editor with multi-tab support and instant live preview rendering.",
        section: "components",
        path: "/docs/components/live-code-editor",
        contentPath: "components/live-code-editor.md",
        order: 17,
        componentId: "live-code-editor",
        playgroundPath: "/playground/live-code-editor",
      },
    ],
  },

  {
    id: "validation",
    title: "Validation",
    order: 4,
    items: [
      {
        id: "validation-overview",
        title: "Overview",
        description:
          "Learn how FlowForge validates field values using configurable validation rules.",
        section: "validation",
        path: "/docs/validation",
        contentPath: "validation/overview.md",
        order: 1,
      },

      {
        id: "validation-concepts",
        title: "Core Concepts",
        description:
          "Understand schemas, rules, configuration, and validation results.",
        section: "validation",
        path: "/docs/validation/concepts",
        contentPath: "validation/concepts.md",
        order: 2,
      },

      {
        id: "validation-schema",
        title: "Schema",
        description:
          "Define fields, rules, and validation execution modes.",
        section: "validation",
        path: "/docs/validation/schema",
        contentPath: "validation/schema.md",
        order: 3,
      },

      {
        id: "validation-execution",
        title: "Execution",
        description:
          "Understand validation flow, execution modes, and rule ordering.",
        section: "validation",
        path: "/docs/validation/execution",
        contentPath: "validation/execution.md",
        order: 4,
      },

      {
        id: "validation-rules",
        title: "Rules",
        description:
          "Reference all built-in FlowForge validation rules.",
        section: "validation",
        path: "/docs/validation/rules",
        contentPath: "validation/rules.md",
        order: 5,
      },

      {
        id: "validation-errors",
        title: "Errors",
        description:
          "Understand validation values, configuration errors, and error results.",
        section: "validation",
        path: "/docs/validation/errors",
        contentPath: "validation/errors.md",
        order: 6,
      },

      {
        id: "validation-api",
        title: "API Reference",
        description:
          "Reference the public Validation API, registry, types, and built-in rules.",
        section: "validation",
        path: "/docs/validation/api",
        contentPath: "validation/api.md",
        order: 7,
      },

      {
        id: "validation-examples",
        title: "Examples",
        description:
          "Practical examples for using FlowForge Validation.",
        section: "validation",
        path: "/docs/validation/examples",
        contentPath: "validation/examples.md",
        order: 8,
      },
    ],
  },

  {
    id: "form-engine",
    title: "Form Engine",
    order: 5,
    items: [
      {
        id: "form-engine-overview",
        title: "Overview",
        description:
          "Explore the Form Engine architecture, Dual Definition Model, and quick starts.",
        section: "form-engine",
        path: "/docs/form-engine",
        contentPath: "form-engine/overview.md",
        order: 1,
        componentId: "form-engine",
        playgroundPath: "/playground/form-engine",
      },
      {
        id: "form-engine-architecture",
        title: "Architecture",
        description:
          "Internal architecture, data flow, and engineering decisions of the FlowForge Form Engine.",
        section: "form-engine",
        path: "/docs/form-engine/architecture",
        contentPath: "form-engine/architecture.md",
        order: 2,
        componentId: "form-engine",
        playgroundPath: "/playground/form-engine",
      },
      {
        id: "form-engine-concepts",
        title: "Core Concepts",
        description:
          "Understand the targeted pub/sub FormStore, state lifecycle, and resolution hierarchy.",
        section: "form-engine",
        path: "/docs/form-engine/concepts",
        contentPath: "form-engine/concepts.md",
        order: 3,
      },
      {
        id: "form-engine-jsx",
        title: "Direct JSX Form",
        description:
          "Build forms directly in React using Form compound controls, layouts, and Form.createField.",
        section: "form-engine",
        path: "/docs/form-engine/jsx",
        contentPath: "form-engine/jsx.md",
        order: 4,
        componentId: "form-engine",
        playgroundPath: "/playground/form-engine",
      },
      {
        id: "form-engine-schema",
        title: "Schema Specification",
        description:
          "Declarative JSON/JS metadata schema format, node types, and rule definitions.",
        section: "form-engine",
        path: "/docs/form-engine/schema",
        contentPath: "form-engine/schema.md",
        order: 5,
      },
      {
        id: "form-engine-layout",
        title: "Layout & Grid",
        description:
          "12-column CSS Grid integration, responsive spans, and track alignment.",
        section: "form-engine",
        path: "/docs/form-engine/layout",
        contentPath: "form-engine/layout.md",
        order: 6,
      },
      {
        id: "form-engine-validation",
        title: "Validation",
        description:
          "Validation delegation to @/engine/validation, validationMode triggers, and validity gating.",
        section: "form-engine",
        path: "/docs/form-engine/validation",
        contentPath: "form-engine/validation.md",
        order: 7,
        componentId: "form-engine",
        playgroundPath: "/playground/form-engine",
      },
      {
        id: "form-engine-dependencies",
        title: "Dependencies & Logic",
        description:
          "Conditional predicate evaluation, cascading options, and hierarchical clearOnHide.",
        section: "form-engine",
        path: "/docs/form-engine/dependencies",
        contentPath: "form-engine/dependencies.md",
        order: 8,
      },
      {
        id: "form-engine-registries",
        title: "Registries & Services",
        description:
          "Decoupled component adapters, service endpoints, and serialization pipeline.",
        section: "form-engine",
        path: "/docs/form-engine/registries",
        contentPath: "form-engine/registries.md",
        order: 9,
      },
      {
        id: "form-engine-submission",
        title: "Submission & Serialization",
        description:
          "Submission pipeline execution, beforeSubmit hooks, payload serialization, and FormActionBar.",
        section: "form-engine",
        path: "/docs/form-engine/submission",
        contentPath: "form-engine/submission.md",
        order: 10,
        componentId: "form-engine",
        playgroundPath: "/playground/form-engine",
      },
      {
        id: "form-engine-api",
        title: "API Reference",
        description:
          "Complete TypeScript reference for components, hooks, stores, and interfaces.",
        section: "form-engine",
        path: "/docs/form-engine/api",
        contentPath: "form-engine/api.md",
        order: 11,
      },
      {
        id: "form-engine-examples",
        title: "Examples & Recipes",
        description:
          "Production recipes for multi-column forms, custom widgets, and cascading selects.",
        section: "form-engine",
        path: "/docs/form-engine/examples",
        contentPath: "form-engine/examples.md",
        order: 12,
      },
    ],
  },

  {
    id: "form-builder",
    title: "Form Builder",
    order: 6,
    items: [],
  },

  {
    id: "architecture",
    title: "Architecture",
    order: 7,
    items: [],
  },

  {
    id: "decisions",
    title: "Decisions",
    order: 8,
    items: [],
  },

  {
    id: "challenges",
    title: "Challenges",
    order: 9,
    items: [],
  },

  {
    id: "api",
    title: "API",
    order: 10,
    items: [],
  },
];

export function getDocumentationById(
  id: string
): DocumentationItem | undefined {
  for (const group of documentationGroups) {
    const item = group.items.find(
      (item) => item.id === id
    );

    if (item) {
      return item;
    }
  }

  return undefined;
}