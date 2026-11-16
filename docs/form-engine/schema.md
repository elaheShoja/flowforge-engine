# Schema Specification

FlowForge Form Engine schemas are pure, JSON-serializable declarations of layout containers, sections, and fields[cite: 1].

---

## Root FormSchema

```typescript
export interface FormSchema {
  id?: string;
  title?: string;
  description?: string;
  submitService?: string;
  submitParam?: Record<string, unknown>;
  serializationMode?: "auto" | "json" | "formData";
  clearOnHide?: boolean;
  layout?: LayoutContainerConfig;
  children: SchemaNode[];
}
```

---

## Schema Node Taxonomy

### 1. `FieldSchemaNode`
Declares an individual form control bound to state[cite: 1]:

```typescript
export interface FieldSchemaNode {
  type: "field";
  name: string;
  component: string; // e.g., "input", "select", "checkbox", "switch"
  label?: string;
  helperText?: string;
  tooltip?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: unknown;
  rules?: ValidationRule[];
  clearOnHide?: boolean;
  colSpan?: ResponsiveProp<GridSpan>; // 1-12
  rowSpan?: ResponsiveProp<GridSpan>;
  condition?: DependencyRule;
  props?: Record<string, unknown>; // Component-specific props
}
```

### 2. `LayoutSchemaNode`
Declares a nested 12-column grid container[cite: 1]:

```typescript
export interface LayoutSchemaNode {
  type: "layout";
  layout?: {
    columns?: ResponsiveProp<GridSpan>;
    gap?: "xs" | "sm" | "md" | "lg" | "xl" | number;
  };
  colSpan?: ResponsiveProp<GridSpan>;
  children: SchemaNode[];
}
```

### 3. `SectionSchemaNode`
Declares a titled block, card, or collapsible disclosure drawer[cite: 1]:

```typescript
export interface SectionSchemaNode {
  type: "section";
  title?: string;
  description?: string;
  collapsible?: boolean; // Renders FlowForge <Collapse>
  defaultOpen?: boolean;
  clearOnHide?: boolean;
  colSpan?: ResponsiveProp<GridSpan>;
  children: SchemaNode[];
}
```