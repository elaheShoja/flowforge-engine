import {
  forwardRef,
  type CSSProperties,
} from "react";
import clsx from "clsx";

import {
  LAYOUT_BORDERED_CLASS,
  LAYOUT_ITEM_BORDERED_CLASS,
  LAYOUT_ITEM_CLASS,
  LAYOUT_ROOT_CLASS,
} from "./Layout.styles";
import type {
  GridSpan,
  LayoutBreakpoint,
  LayoutGap,
  LayoutItemProps,
  LayoutProps,
  ResponsiveProp,
} from "./Layout.types";

import "./Layout.css";

/* =========================================================
   Constants
========================================================= */

const BREAKPOINTS: LayoutBreakpoint[] = ["base", "sm", "md", "lg"];

const GAP_VALUES: Record<Exclude<LayoutGap, number>, string> = {
  xs: "var(--space-xs)",
  sm: "var(--space-sm)",
  md: "var(--space-md)",
  lg: "var(--space-lg)",
  xl: "var(--space-xl)",
};

/* =========================================================
   Types
========================================================= */

type LayoutStyle = CSSProperties & {
  "--ff-layout-gap"?: string;
};

/* =========================================================
   Helpers
========================================================= */

function clampSpan(val: number): GridSpan {
  if (!Number.isFinite(val)) {
    return 1;
  }
  if (val < 1) return 1;
  if (val > 12) return 12;
  return Math.floor(val) as GridSpan;
}

function getColumnClass(col: GridSpan, bp?: LayoutBreakpoint): string {
  const safe = clampSpan(col);
  return bp && bp !== "base"
    ? `ff-layout--cols-${bp}-${safe}`
    : `ff-layout--cols-${safe}`;
}

function getColSpanClass(span: GridSpan, bp?: LayoutBreakpoint): string {
  const safe = clampSpan(span);
  return bp && bp !== "base"
    ? `ff-layout__item--col-span-${bp}-${safe}`
    : `ff-layout__item--col-span-${safe}`;
}

function getRowSpanClass(span: GridSpan, bp?: LayoutBreakpoint): string {
  const safe = clampSpan(span);
  return bp && bp !== "base"
    ? `ff-layout__item--row-span-${bp}-${safe}`
    : `ff-layout__item--row-span-${safe}`;
}

function resolveResponsiveClasses<T extends number>(
  prop: ResponsiveProp<T> | undefined,
  classGenerator: (val: GridSpan, bp?: LayoutBreakpoint) => string
): string {
  if (prop === undefined) {
    return "";
  }

  if (typeof prop === "number") {
    return classGenerator(prop as GridSpan);
  }

  const classes: string[] = [];

  for (const bp of BREAKPOINTS) {
    const val = prop[bp];
    if (typeof val === "number") {
      classes.push(classGenerator(val as GridSpan, bp));
    }
  }

  return classes.join(" ");
}

function getGapValue(gap: LayoutGap): string {
  if (typeof gap === "number") {
    return `${gap}px`;
  }
  return GAP_VALUES[gap] ?? GAP_VALUES.md;
}

/* =========================================================
   Layout.Item
========================================================= */

const LayoutItem = forwardRef<HTMLDivElement, LayoutItemProps>(
  ({ children, colSpan, rowSpan, bordered = false, className, ...props }, ref) => {
    const colSpanClasses = resolveResponsiveClasses(colSpan, getColSpanClass);
    const rowSpanClasses = resolveResponsiveClasses(rowSpan, getRowSpanClass);

    return (
      <div
        ref={ref}
        className={clsx(
          LAYOUT_ITEM_CLASS,
          bordered && LAYOUT_ITEM_BORDERED_CLASS,
          colSpanClasses,
          rowSpanClasses,
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

LayoutItem.displayName = "Layout.Item";

/* =========================================================
   LayoutRoot
========================================================= */

const LayoutRoot = forwardRef<HTMLDivElement, LayoutProps>(
  (
    {
      children,
      columns = 1,
      gap = "md",
      bordered = false,
      className,
      style: customStyle,
      ...props
    },
    ref
  ) => {
    const columnClasses = resolveResponsiveClasses(columns, getColumnClass);

    const style: LayoutStyle = {
      "--ff-layout-gap": getGapValue(gap),
      ...customStyle,
    };

    return (
      <div
        ref={ref}
        className={clsx(
          LAYOUT_ROOT_CLASS,
          bordered && LAYOUT_BORDERED_CLASS,
          columnClasses,
          className
        )}
        style={style}
        {...props}
      >
        {children}
      </div>
    );
  }
);

LayoutRoot.displayName = "Layout";

/* =========================================================
   Compound Component
========================================================= */

type LayoutComponent = typeof LayoutRoot & {
  Item: typeof LayoutItem;
};

const Layout = LayoutRoot as LayoutComponent;

Layout.Item = LayoutItem;

export default Layout;