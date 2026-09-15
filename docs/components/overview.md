# Components

FlowForge provides a reusable component library for building consistent, configurable, and maintainable user interfaces.

The component library is designed as part of the FlowForge Form Engine and provides reusable building blocks for form inputs, layout, and shared UI elements.

Components are documented independently so that their APIs, default values, behavior, and usage details can be understood without requiring knowledge of their internal implementation.

---

## Component Categories

The component library is organized into three main categories:

### Form Components

Form components provide reusable building blocks for collecting and presenting user input.

Available form components include:

- **Checkbox** — Boolean or selectable input.
- **Dropdown** — Dropdown-based selection control.
- **GroupInput** — Composite input for grouped values.
- **Input** — General-purpose text and value input.
- **InputType** — Input behavior and type configuration.
- **Radio** — Single-choice selection control.
- **Select** — Configurable selection control.
- **Switch** — Toggle-style boolean input.
- **Textarea** — Multi-line text input.

These components are designed to support reusable form structures while keeping their configuration explicit and predictable.

### Layout Components

Layout components provide reusable structures for organizing form content and controlling how sections are displayed.

Available layout components include:

- **Collapse** — Collapsible content section.
- **CollapseGroup** — Grouped collapsible sections.

These components can be composed with form components to create structured and manageable interfaces.

### Shared UI Components

FlowForge also provides reusable UI building blocks that support the broader component system.

Available shared components include:

- **Button** — Reusable action control.
- **Flag** — Country or locale-related visual indicator.
- **Spinner** — Loading and progress indicator.

These components are intentionally kept separate from form-specific behavior so they can be reused where appropriate.

---

## Component Architecture

FlowForge components are built around reusable interfaces and explicit configuration rather than one-off implementations.

The component library separates different responsibilities into reusable building blocks:

```text
Form Components
      │
      ├── Input and Selection Controls
      ├── Composite Form Components
      └── Form-specific Behavior
      │
      ▼
Layout Components
      │
      ├── Collapse
      └── CollapseGroup
      │
      ▼
Shared UI Components
      │
      ├── Button
      ├── Flag
      └── Spinner
```

This structure allows individual components to evolve independently while remaining part of a consistent component system.

---

## Design Principles

### Reusability

Components are designed to be reused across different forms and application scenarios instead of being tightly coupled to a single screen or feature.

### Explicit Configuration

Component behavior is controlled through explicit props and configuration. This makes component behavior easier to understand and reduces implicit dependencies.

### Composition

Complex interfaces can be built by combining smaller components. Form controls, layout components, and shared UI elements can work together without requiring every component to implement its own version of common behavior.

### Consistent Behavior

Reusable components provide a consistent interface and interaction model across the application.

### Separation of Concerns

Form-specific components, layout components, and shared UI elements have distinct responsibilities. This keeps individual components focused and makes the overall system easier to maintain.

### Type Safety

The component system is implemented with TypeScript, allowing component APIs and configuration to be represented through explicit types.

---

## Documentation Structure

Each component has its own documentation page.

Component documentation focuses on the information needed to use the component effectively, including:

- Component purpose
- Supported props
- Default values
- Component behavior
- Configuration details
- Usage examples
- Important edge cases or limitations

Component pages are available through the Components section of the documentation sidebar.

---

## Playground

Components that expose a playground can be explored interactively through the **Open Playground** action available on their documentation page.

The playground is intended to make component behavior easier to understand by allowing configurations and interactions to be explored directly.

Not every component necessarily exposes a playground.

---

## Available Components

| Component | Category | Purpose |
|---|---|---|
| Checkbox | Form | Boolean or selectable input |
| Dropdown | Form | Dropdown-based selection |
| GroupInput | Form | Grouped or composite input |
| Input | Form | General-purpose input |
| InputType | Form | Input type and behavior configuration |
| Radio | Form | Single-choice selection |
| Select | Form | Configurable selection |
| Switch | Form | Toggle-style input |
| Textarea | Form | Multi-line text input |
| Collapse | Layout | Collapsible content |
| CollapseGroup | Layout | Grouped collapsible sections |
| Button | Shared UI | Action control |
| Flag | Shared UI | Country or locale indicator |
| Spinner | Shared UI | Loading indicator |

---

## Exploring the Components

Use the navigation menu to explore individual component documentation.

Each component page provides the details required to understand its API and behavior, while the playground can be used where interactive exploration is available.