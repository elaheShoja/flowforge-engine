# Button

The `Button` component is a reusable action control designed for FlowForge applications.

It provides a consistent API for common button requirements while supporting semantic presets, variants, sizes, loading states, loading labels, icons, disabled behavior, full-width layouts, and native HTML button attributes.

---

## Overview

`Button` is one of the core general-purpose components of FlowForge.

It can be used independently or as part of larger FlowForge forms, workflows, dialogs, and business application interfaces.

### Key Features

- Built-in semantic action presets (`submit`, `save`, `send`, `cancel`, `close`, `reset`, `back`, `delete`, `edit`)
- Multiple visual variants
- Five predefined sizes
- Loading state with optional `loadingLabel`
- Disabled state
- Full-width layout
- Left and right icons
- Native HTML button attributes
- Custom class name support
- Accessible loading and disabled states
- Native button types

---

## Import

```tsx
import {
  Button,
  buttonPresets,
  getButtonPreset,
} from "@/engine/components";
```

---

## Basic Usage

The simplest way to use `Button` is to provide button content or a `label`.

```tsx
<Button>
  Save
</Button>
```

[Open Basic Usage in Playground](/playground/button?focusId=button-basic-usage)

---

## Button Presets

`Button` provides reusable semantic presets for standard application actions. Passing `preset` automatically configures a sensible default `variant`, `leftIcon`, `type`, `label`, and `loadingLabel` while allowing any explicit prop to override the preset default.

| Preset | Default Label | Loading Label | Default Variant | Default Icon | Default `type` |
| --- | --- | --- | --- | --- | --- |
| `submit` | `"Submit"` | `"Submitting..."` | `"primary"` | `"check"` | `"submit"` |
| `save` | `"Save"` | `"Saving..."` | `"primary"` | `"save"` | `"button"` |
| `send` | `"Send"` | `"Sending..."` | `"primary"` | `"send"` | `"button"` |
| `cancel` | `"Cancel"` | — | `"outline"` | `"cancel"` | `"button"` |
| `close` | `"Close"` | — | `"ghost"` | `"close"` | `"button"` |
| `reset` | `"Reset"` | — | `"ghost"` | `"reset"` | `"button"` |
| `back` | `"Back"` | — | `"outline"` | `"back"` | `"button"` |
| `delete` | `"Delete"` | `"Deleting..."` | `"danger"` | `"delete"` | `"button"` |
| `edit` | `"Edit"` | — | `"secondary"` | `"edit"` | `"button"` |

### Using Presets

```tsx
<Button onClick="{handleSave}" preset="save"/>
<Button onClick="{handleCancel}" preset="cancel"/>
<Button onClick="{handleDelete}" preset="delete"/>
```

### Customizing Presets

Any explicit prop (`label`, `children`, `variant`, `leftIcon`, `loadingLabel`, `type`) overrides the preset's default configuration:

```tsx
<Button label="Save Draft" preset="save" variant="secondary"/>

<Button label="Remove Account" loading="{isDeleting}" loadingLabel="Removing..." preset="delete"/>
```

[Open Button Presets in Playground](/playground/button?focusId=button-presets)

---

## Variants

`Button` supports several predefined visual variants.

| Variant | Description |
| --- | --- |
| `primary` | Primary action |
| `secondary` | Secondary action |
| `outline` | Outlined button |
| `ghost` | Minimal button without a filled background |
| `danger` | Destructive or dangerous action |
| `success` | Successful or positive action |
| `warning` | Warning or attention action |

### Primary

```tsx
<Button variant="primary">
  Primary
</Button>
```

[Open Primary Button Variants in Playground](/playground/button?focusId=button-variants&innerFocusId=button-variant-primary)

### Secondary

```tsx
<Button variant="secondary">
  Secondary
</Button>
```

[Open Secondary Button Variants in Playground](/playground/button?focusId=button-variants&innerFocusId=button-variant-secondary)

### Outline

```tsx
<Button variant="outline">
  Outline
</Button>
```

[Open Outline Button Variants in Playground](/playground/button?focusId=button-variants&innerFocusId=button-variant-outline)

### Ghost

```tsx
<Button variant="ghost">
  Ghost
</Button>
```

[Open Ghost Button Variants in Playground](/playground/button?focusId=button-variants&innerFocusId=button-variant-ghost)

### Danger

```tsx
<Button variant="danger">
  Delete
</Button>
```

[Open Delete Button Variants in Playground](/playground/button?focusId=button-variants&innerFocusId=button-variant-danger)

### Success

```tsx
<Button variant="success">
  Success
</Button>
```

[Open Success Button Variants in Playground](/playground/button?focusId=button-variants&innerFocusId=button-variant-success)

### Warning

```tsx
<Button variant="warning">
  Warning
</Button>
```

[Open Warning Button Variants in Playground](/playground/button?focusId=button-variants&innerFocusId=button-variant-warning)

[Open Button Variants in Playground](/playground/button?focusId=button-variants)

---

## Sizes

The component supports five predefined sizes:

| Size | Description |
| --- | --- |
| `xs` | Extra small button |
| `sm` | Small button |
| `md` | Medium button |
| `lg` | Large button |
| `xl` | Extra large button |

```tsx
<Button size="xs">
  Extra Small
</Button>

<Button size="sm">
  Small
</Button>

<Button size="md">
  Medium
</Button>

<Button size="lg">
  Large
</Button>

<Button size="xl">
  Extra Large
</Button>
```

[Open Button Sizes in Playground](/playground/button?focusId=button-sizes)

---

## Loading State

Use `loading` when an asynchronous operation is in progress. Optionally supply `loadingLabel` (or rely on a preset's default `loadingLabel`) to swap the displayed label while loading.

```tsx
<Button loading loadingLabel="Saving...">
  Save
</Button>

<Button loading preset="submit"/>
```

When loading is enabled:

- The button becomes disabled.
- A loading spinner is displayed.
- If `loadingLabel` is defined, it replaces the visible label while loading.
- `aria-busy` is set to `true`.
- The button cannot be activated.

[Open Loading State in Playground](/playground/button?focusId=button-states&innerFocusId=button-state-loading)

---

## Disabled State

Use `disabled` when the user should not be able to activate the button.

```tsx
<Button disabled>
  Save
</Button>
```

The button sets both the native `disabled` attribute and `aria-disabled`.

[Open Disabled State in Playground](/playground/button?focusId=button-states&innerFocusId=button-state-disabled)

---

## Full Width

Use `fullWidth` when the button should occupy the available horizontal space of its parent container.

```tsx
<Button fullWidth>
  Continue
</Button>
```

This is useful for mobile layouts, form actions, and vertically stacked action groups.

[Open Full Width in Playground](/playground/button?focusId=button-states&innerFocusId=button-state-full-width)

---

## Icons

Buttons can display icons before or after their content using `leftIcon` and `rightIcon` with FlowForge's `Icon` component.

### Left Icon

```tsx
import { Button, Icon } from "@/engine/components";

<Button
  leftIcon={<Icon name="save" size="{18}"/>}
>
  Save
</Button>
```

### Right Icon

```tsx
import { Button, Icon } from "@/engine/components";

<Button
  rightIcon={<Icon name="search" size="{18}"/>}
>
  Search
</Button>
```

Icons are rendered as decorative content and are hidden from assistive technologies using `aria-hidden`.

[Open Button Icons in Playground](/playground/button?focusId=button-icons)

---

## Button Without Text

Although buttons can technically be rendered without `children` or `label`, icon-only buttons should provide an accessible label through the native `aria-label` attribute.

```tsx
import { Button, Icon } from "@/engine/components";

<Button
  variant="ghost"
  iconOnly
  aria-label="Search"
  leftIcon={<Icon name="search" size="{18}"/>}
/>
```

---

## Button Types

`Button` supports the native HTML button `type` attribute.

The default type is `"button"` (except for `preset="submit"`, which defaults to `"submit"`):

```tsx
<Button type="button">
  Cancel
</Button>

<Button type="submit">
  Submit
</Button>

<Button type="reset">
  Reset
</Button>
```

---

## Click Handling

Because `ButtonProps` extends the native React button attributes, standard event handlers can be used.

```tsx
<Button onClick="{()"> {
    console.log("Button clicked");
  }}
>
  Click Me
</Button>
```

---

## Accessibility

`Button` uses the native HTML `<button>` element and preserves standard browser accessibility behavior.

- `aria-disabled` reflects the effective disabled state (`disabled || loading`).
- `aria-busy` indicates when the button is loading.
- Decorative icons use `aria-hidden`.
- Native `type` behavior is preserved.

---

## API

### ButtonProps

| Property | Type | Default | Description |
| --- | --- | --- | --- |
| `preset` | `ButtonPresetName` | — | Semantic preset (`"submit" \| "save" \| "send" \| "cancel" \| "close" \| "reset" \| "back" \| "delete" \| "edit"`) |
| `label` | `string` | — | Text label shorthand used when `children` are omitted |
| `loadingLabel` | `string` | — | Text displayed while `loading={true}` |
| `children` | `ReactNode` | — | Button content (takes precedence over `label` and preset default label) |
| `variant` | `ButtonVariant` | `"primary"` | Visual style (`"primary" \| "secondary" \| "outline" \| "ghost" \| "danger" \| "success" \| "warning"`) |
| `size` | `ButtonSize` | `"md"` | Button size (`"xs" \| "sm" \| "md" \| "lg" \| "xl"`) |
| `loading` | `boolean` | `false` | Displays the loading spinner and disables the button |
| `fullWidth` | `boolean` | `false` | Makes the button occupy the available width |
| `noBorder` | `boolean` | `false` | Removes the button border |
| `iconOnly` | `boolean` | `false` | Applies icon-only button styling |
| `leftIcon` | `ReactNode` | — | Content displayed before the button label |
| `rightIcon` | `ReactNode` | — | Content displayed after the button label |
| `disabled` | `boolean` | `false` | Disables the button |
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | Native HTML button type |
| `className` | `string` | — | Additional CSS class |

In addition to these properties, `Button` supports the standard native React `ButtonHTMLAttributes<HTMLButtonElement>` properties.

### Preset Types & Helpers

```typescript
export type ButtonPresetName =
  | "submit"
  | "save"
  | "send"
  | "cancel"
  | "close"
  | "reset"
  | "back"
  | "delete"
  | "edit";

export interface ButtonPresetConfig {
  label: string;
  loadingLabel?: string;
  variant: ButtonVariant;
  icon: IconName;
  type: "button" | "submit" | "reset";
}

export const buttonPresets: Record<ButtonPresetName, ButtonPresetConfig>;
export function getButtonPreset(name: ButtonPresetName): ButtonPresetConfig;
```

---

## Form Engine Integration

`Button` and `buttonPresets` are decoupled from the Form Engine so they can be used across forms, modals, tabs, and dashboards. Inside `<Form>`, `FormActionBar` automatically resolves public action buttons (`submit`, `save`, `send`, `cancel`, `close`, `reset`, `back`, `delete`, `edit`) from `buttonPresets` while supporting label, variant, icon, and handler overrides.

---

## Related Components

- [Input](/docs/components/input)
- [Select](/docs/components/select)
- [Checkbox](/docs/components/checkbox)
- [Textarea](/docs/components/textarea)