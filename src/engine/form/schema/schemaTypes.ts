import type {
  GridSpan,
  LayoutGap,
  ResponsiveProp,
} from "@/engine/components";
import type { ValidationRule } from "@/engine/validation";
import type { DependencyRule } from "../dependencies/types";
import type { SerializationMode } from "../submission/types";

export interface LayoutContainerConfig {
  /**
   * Number of grid columns (1-12 or responsive object map).
   */
  columns?: ResponsiveProp<GridSpan>;

  /**
   * Spacing token ('xs' | 'sm' | 'md' | 'lg' | 'xl') or pixel value.
   * @default "md"
   */
  gap?: LayoutGap;

  /**
   * Applies a standard FlowForge container border, radius, and inner padding.
   * @default false
   */
  bordered?: boolean;

  /**
   * Optional CSS class.
   */
  className?: string;

  /**
   * Optional inline styles.
   */
  style?: Record<string, string | number>;
}

export interface BaseSchemaNode {
  id?: string;
  colSpan?: ResponsiveProp<GridSpan>;
  rowSpan?: ResponsiveProp<GridSpan>;
  condition?: DependencyRule;
}

export interface FieldSchemaNode extends BaseSchemaNode {
  type: "field";
  name: string;
  component: string;
  label?: string;
  helperText?: string;
  tooltip?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  defaultValue?: unknown;
  rules?: ValidationRule[];
  fullWidth?: boolean;
  clearOnHide?: boolean;
  className?: string;
  props?: Record<string, unknown>;
}

export interface LayoutSchemaNode extends BaseSchemaNode {
  type: "layout";
  layout?: LayoutContainerConfig;
  className?: string;
  clearOnHide?: boolean;
  children: SchemaNode[];
}

export interface SectionSchemaNode extends BaseSchemaNode {
  type: "section";
  title?: string;
  description?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  clearOnHide?: boolean;
  className?: string;
  children: SchemaNode[];
}

export type SchemaNode =
  | FieldSchemaNode
  | LayoutSchemaNode
  | SectionSchemaNode;

export interface FormSchema {
  id?: string;
  title?: string;
  description?: string;

  // Submission parameters
  submitService?: string;
  submitParam?: Record<string, unknown>;
  serializationMode?: SerializationMode;
  clearOnHide?: boolean;

  // Root spatial layout config
  layout?: LayoutContainerConfig;

  // Root children tree
  children: SchemaNode[];
}