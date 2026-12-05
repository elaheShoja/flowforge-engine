import { useEffect, useState, type ReactNode } from "react";
import clsx from "clsx";
import { Collapse, Layout } from "@/engine/components";
import { SectionProvider } from "../context/SectionContext";
import { FormCondition } from "../dependencies";
import type { DependencyGraph } from "../dependencies/DependencyGraph";
import type { FormComponentRegistry } from "../registries/FormComponentRegistry";
import type {
  FieldSchemaNode,
  LayoutSchemaNode,
  SchemaNode,
  SectionSchemaNode,
} from "./schemaTypes";

export interface SchemaNodeRendererProps {
  node: SchemaNode;
  componentRegistry: FormComponentRegistry;
  dependencyGraph?: DependencyGraph;
}

export function SchemaNodeRenderer({
  node,
  componentRegistry,
  dependencyGraph,
}: SchemaNodeRendererProps): ReactNode {
  const content = renderNode(node, componentRegistry, dependencyGraph);

  // If node has an intrinsic condition, wrap in FormCondition for logical visibility
  if (node.condition) {
    return (
      <FormCondition when={node.condition as any}>
        {content}
      </FormCondition>
    );
  }

  return content;
}

function renderNode(
  node: SchemaNode,
  componentRegistry: FormComponentRegistry,
  dependencyGraph?: DependencyGraph
): ReactNode {
  switch (node.type) {
    case "field":
      return (
        <FieldNodeRenderer
          node={node}
          componentRegistry={componentRegistry}
          dependencyGraph={dependencyGraph}
        />
      );

    case "layout":
      return (
        <LayoutNodeRenderer
          node={node}
          componentRegistry={componentRegistry}
          dependencyGraph={dependencyGraph}
        />
      );

    case "section":
      return (
        <SectionNodeRenderer
          node={node}
          componentRegistry={componentRegistry}
          dependencyGraph={dependencyGraph}
        />
      );

    default:
      return null;
  }
}

/* =========================================================
   Field Node Renderer (Direct Control Binding)
========================================================= */

interface FieldNodeProps {
  node: FieldSchemaNode;
  componentRegistry: FormComponentRegistry;
  dependencyGraph?: DependencyGraph;
}

function FieldNodeRenderer({
  node,
  componentRegistry,
  dependencyGraph,
}: FieldNodeProps) {
  const adapter = componentRegistry.get(node.component);
  const Component = adapter?.component;

  // Manage cascading dynamic options via dependencyGraph
  const [dynamicOptions, setDynamicOptions] = useState<any[] | undefined>(
    (node.props?.options as any[]) ?? undefined
  );

  useEffect(() => {
    if (dependencyGraph && node.condition && Array.isArray(node.condition)) {
      const unregister = dependencyGraph.register({
        targetField: node.name,
        rule: node.condition,
        onDynamicOptionsChange: (newOptions: any[]) => {
          setDynamicOptions(newOptions);
        },
      });
      return () => unregister();
    }
  }, [dependencyGraph, node.name, node.condition]);

  if (!Component) {
    if (import.meta.env?.DEV) {
      console.warn(
        `[FlowForge FormRenderer] Unknown component "${node.component}" for field "${node.name}".`
      );
    }
    return null;
  }

  const mergedProps = {
    ...node.props,
    ...(dynamicOptions !== undefined ? { options: dynamicOptions } : {}),
  };

  // Render the connected control directly; native FieldWrapper handles label & error
  const control = (
    <Component
      name={node.name}
      label={node.label}
      helperText={node.helperText}
      tooltip={node.tooltip}
      placeholder={node.placeholder}
      required={node.required}
      disabled={node.disabled}
      defaultValue={node.defaultValue}
      rules={node.rules}
      clearOnHide={node.clearOnHide}
      fullWidth={node.fullWidth ?? true}
      className={node.className}
      {...mergedProps}
    />
  );

  // Wrap in Layout.Item ONLY when non-default column or row spanning is requested
  if (node.colSpan !== undefined || node.rowSpan !== undefined) {
    return (
      <Layout.Item colSpan={node.colSpan} rowSpan={node.rowSpan}>
        {control}
      </Layout.Item>
    );
  }

  return control;
}

/* =========================================================
   Layout Node Renderer (12-Column Grid Engine)
========================================================= */

interface LayoutNodeProps {
  node: LayoutSchemaNode;
  componentRegistry: FormComponentRegistry;
  dependencyGraph?: DependencyGraph;
}

function LayoutNodeRenderer({
  node,
  componentRegistry,
  dependencyGraph,
}: LayoutNodeProps) {
  const layoutProps = node.layout ?? {};

  const layoutElement = (
    <SectionProvider clearOnHide={node.clearOnHide}>
      <Layout
        columns={layoutProps.columns ?? 12}
        gap={layoutProps.gap ?? "md"}
        bordered={layoutProps.bordered}
        className={layoutProps.className ?? node.className}
        style={layoutProps.style as any}
      >
        {node.children.map((child, idx) => (
          <SchemaNodeRenderer
            key={child.id ?? `${node.id ?? "layout"}-${idx}`}
            node={child}
            componentRegistry={componentRegistry}
            dependencyGraph={dependencyGraph}
          />
        ))}
      </Layout>
    </SectionProvider>
  );

  if (node.colSpan !== undefined || node.rowSpan !== undefined) {
    return (
      <Layout.Item colSpan={node.colSpan} rowSpan={node.rowSpan}>
        {layoutElement}
      </Layout.Item>
    );
  }

  return layoutElement;
}

/* =========================================================
   Section Node Renderer (Section Context & Drawer Support)
========================================================= */

interface SectionNodeProps {
  node: SectionSchemaNode;
  componentRegistry: FormComponentRegistry;
  dependencyGraph?: DependencyGraph;
}

function SectionNodeRenderer({
  node,
  componentRegistry,
  dependencyGraph,
}: SectionNodeProps) {
  // SectionProvider cascades container-level clearOnHide to child fields
  const sectionChildren = (
    <SectionProvider clearOnHide={node.clearOnHide}>
      <div className={clsx("ff-form-section__body", node.className)}>
        {node.children.map((child, idx) => (
          <SchemaNodeRenderer
            key={child.id ?? `${node.id ?? "section"}-${idx}`}
            node={child}
            componentRegistry={componentRegistry}
            dependencyGraph={dependencyGraph}
          />
        ))}
      </div>
    </SectionProvider>
  );

  let sectionElement: ReactNode = null;

  if (node.collapsible) {
    // Folding or opening Collapse is aesthetic; it does NOT mutate or clear field values
    sectionElement = (
      <Collapse
        id={node.id ?? `section-${node.title ?? "panel"}`}
        title={node.title ?? "Section"}
        defaultOpen={node.defaultOpen ?? true}
      >
        {node.description && (
          <p className="ff-typography--body-sm ff-form-section__description">
            {node.description}
          </p>
        )}
        {sectionChildren}
      </Collapse>
    );
  } else {
    sectionElement = (
      <div className={clsx("ff-form-section", node.className)}>
        {node.title && (
          <h3 className="ff-typography--h4 ff-form-section__title">
            {node.title}
          </h3>
        )}
        {node.description && (
          <p className="ff-typography--body-sm ff-form-section__description">
            {node.description}
          </p>
        )}
        {sectionChildren}
      </div>
    );
  }

  if (node.colSpan !== undefined || node.rowSpan !== undefined) {
    return (
      <Layout.Item colSpan={node.colSpan} rowSpan={node.rowSpan}>
        {sectionElement}
      </Layout.Item>
    );
  }

  return sectionElement;
}