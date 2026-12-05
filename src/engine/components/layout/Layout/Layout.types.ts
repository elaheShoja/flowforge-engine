import type {
  ComponentPropsWithoutRef,
  CSSProperties,
  ReactNode,
} from "react";

/**
 * Supported grid column and span counts (1 through 12).
 */
export type GridSpan =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12;

/**
 * Breakpoints supported by FlowForge Layout.
 */
export type LayoutBreakpoint = "base" | "sm" | "md" | "lg";

/**
 * Responsive object map for grid configurations.
 */
export type ResponsiveObject<T> = {
  [K in LayoutBreakpoint]?: T;
};

/**
 * Value that can either be a static scalar or an object targeting specific breakpoints.
 */
export type ResponsiveProp<T> = T | ResponsiveObject<T>;

/**
 * Grid column count configuration.
 */
export type LayoutColumns = ResponsiveProp<GridSpan>;

/**
 * Column or row span configuration.
 */
export type LayoutSpan = ResponsiveProp<GridSpan>;

/**
 * Spacing gap options. Numbers are interpreted in pixels.
 */
export type LayoutGap =
  | number
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl";

export interface LayoutProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /**
   * Content rendered inside the layout grid.
   */
  children?: ReactNode;

  /**
   * Number of grid columns.
   * Can be a number (1-12) or a responsive map:
   * e.g., `{ base: 1, md: 6, lg: 12 }`
   *
   * @default 1
   */
  columns?: LayoutColumns;

  /**
   * Spacing gap between grid rows and columns.
   *
   * @default "md"
   */
  gap?: LayoutGap;

  /**
   * Applies a standard FlowForge container border, radius, and inner padding.
   *
   * @default false
   */
  bordered?: boolean;

  /**
   * Optional custom CSS class.
   */
  className?: string;

  /**
   * Optional inline styles.
   */
  style?: CSSProperties;
}

export interface LayoutItemProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /**
   * Content rendered inside the layout item.
   * Supports multiple children, fragments, and conditional nodes.
   */
  children?: ReactNode;

  /**
   * Number of columns occupied by the item container.
   * Can be a number (1-12) or a responsive map.
   */
  colSpan?: LayoutSpan;

  /**
   * Number of rows occupied by the item container.
   * Can be a number (1-12) or a responsive map.
   */
  rowSpan?: LayoutSpan;

  /**
   * Applies a standard FlowForge container border, radius, and inner padding to the item.
   *
   * @default false
   */
  bordered?: boolean;

  /**
   * Optional custom CSS class.
   */
  className?: string;
}