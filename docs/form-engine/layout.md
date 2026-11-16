# 12-Column Responsive Layout

FlowForge Form Engine uses the design system's native 12-column CSS Grid architecture (`<Layout>` and `<Layout.Item>`)[cite: 1, 12].

---

## Direct Placement vs. Explicit Spanning

### 1. Direct Placement (Default Track)
When a component is placed directly inside `<Layout>`, it automatically occupies one grid cell[cite: 1]:

```tsx
<Layout columns="{3}" gap="md">
  <Input label="Field 1" name="field1"/>
  <Input label="Field 2" name="field2"/>
  <Input label="Field 3" name="field3"/>
</Layout>
```
Each input fills 100% of its single-column track[cite: 1]. No wrapping `Layout.Item` is necessary[cite: 1].

### 2. Explicit Spanning (`Layout.Item`)
`Layout.Item` is introduced **only** when non-default column or row spanning is required[cite: 1]:

```tsx
<Layout columns="{12}" gap="md">
  <Layout.Item colSpan="{8}">
    <Input label="Street Address" name="street"/>
  </Layout.Item>

  <Layout.Item colSpan="{4}">
    <Input label="Apt / Suite" name="apt"/>
  </Layout.Item>
</Layout>
```

---

## Responsive Breakpoint Mapping

Column tracks and cell spans support responsive maps targeting `{ base, sm, md, lg }`[cite: 1, 12]:

```tsx
<Layout 1, 12 6, base: columns="{{" gap="md" lg: sm: }}>
  <Layout.Item 1, 3, 4 base: colSpan="{{" lg: sm: }}>
    <Input label="City" name="city"/>
  </Layout.Item>

  <Layout.Item 1, 3, 8 base: colSpan="{{" lg: sm: }}>
    <Input label="State / Region" name="state"/>
  </Layout.Item>
</Layout>
```

---

## Full Width Sizing Contract

All FlowForge form controls default to `fullWidth: true` (`.ff-field--full { width: 100%; }`)[cite: 1]. This ensures the control expands to 100% of the grid cell allocated by `<Layout>` or `<Layout.Item>` without overflowing or breaking grid boundaries[cite: 1].