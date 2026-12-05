import { useMemo, type ReactNode } from "react";
import { Form, type Schema } from "@/engine/form";

const EMPTY_FALLBACK_SCHEMA: Schema = {
  layout: { columns: 12, gap: "md" },
  children: [],
};

function parseRawSchemaFallback(
  rawJson: string | undefined,
  fallbackSchema: Schema
): Schema {
  if (!rawJson || !rawJson.trim()) {
    return fallbackSchema;
  }
  try {
    const parsed = JSON.parse(rawJson);
    if (
      parsed &&
      typeof parsed === "object" &&
      !Array.isArray(parsed) &&
      Array.isArray((parsed as Partial<Schema>).children)
    ) {
      return parsed as Schema;
    }
  } catch {
    // Keep last valid schema while user is mid-edit
  }
  return fallbackSchema;
}

export function FormJsonLivePreview({
  schema,
  rawJson,
  initialValues,
  disabled,
  onSubmit,
}: {
  schema?: Schema;
  rawJson?: string;
  initialValues?: Record<string, unknown>;
  disabled?: boolean;
  onSubmit?: (values: Record<string, unknown>) => void;
}) {
  const baseSchema = schema ?? EMPTY_FALLBACK_SCHEMA;
  const effectiveSchema = useMemo(
    () => parseRawSchemaFallback(rawJson, baseSchema),
    [rawJson, baseSchema]
  );

  return (
    <Form
      schema={effectiveSchema}
      initialValues={initialValues}
      disabled={disabled}
      onSubmit={(_context, values) => {
        onSubmit?.(values as Record<string, unknown>);
      }}
    />
  );
}

function renderPreviewNode(node: any, keyPrefix: string): ReactNode {
  if (!node || typeof node !== "object") return null;

  if (node.type === "layout") {
    const layoutCfg = node.layout ?? {};
    const inner = (
      <Form.Layout
        key={keyPrefix}
        columns={layoutCfg.columns ?? 12}
        gap={layoutCfg.gap ?? "md"}
        bordered={Boolean(layoutCfg.bordered)}
      >
        {(node.children ?? []).map((child: any, idx: number) =>
          renderPreviewNode(child, `${keyPrefix}-${idx}`)
        )}
      </Form.Layout>
    );

    if (node.colSpan !== undefined || node.rowSpan !== undefined) {
      return (
        <Form.Layout.Item
          key={`${keyPrefix}-item`}
          colSpan={node.colSpan}
          rowSpan={node.rowSpan}
        >
          {inner}
        </Form.Layout.Item>
      );
    }

    return inner;
  }

  if (node.type === "field") {
    const commonProps = {
      name: node.name,
      label: node.label,
      placeholder: node.placeholder,
      helperText: node.helperText,
      required: Boolean(node.required),
      disabled: Boolean(node.disabled),
      rules: node.rules,
      ...(node.props ?? {}),
    };

    let control: ReactNode;
    switch (node.component) {
      case "input-type":
        control = <Form.InputType key={node.name} {...commonProps} />;
        break;
      case "textarea":
        control = <Form.Textarea key={node.name} {...commonProps} />;
        break;
      case "select":
        control = <Form.Select key={node.name} {...commonProps} />;
        break;
      case "checkbox":
        control = <Form.Checkbox key={node.name} {...commonProps} />;
        break;
      case "radio":
        control = <Form.Radio key={node.name} {...commonProps} />;
        break;
      case "switch":
        control = <Form.Switch key={node.name} {...commonProps} />;
        break;
      case "group-input":
        control = <Form.GroupInput key={node.name} {...commonProps} />;
        break;
      case "input":
      default:
        control = <Form.Input key={node.name} {...commonProps} />;
        break;
    }

    if (node.colSpan !== undefined || node.rowSpan !== undefined) {
      return (
        <Form.Layout.Item
          key={`${keyPrefix}-field-item`}
          colSpan={node.colSpan}
          rowSpan={node.rowSpan}
        >
          {control}
        </Form.Layout.Item>
      );
    }

    return control;
  }

  return null;
}

export function FormDirectJsxLivePreview({
  schema,
  initialValues,
  disabled,
  onSubmit,
}: {
  schema: Schema;
  initialValues?: Record<string, unknown>;
  disabled?: boolean;
  onSubmit?: (values: Record<string, unknown>) => void;
}) {
  const rootCols = schema.layout?.columns ?? 12;
  const rootGap = schema.layout?.gap ?? "md";

  return (
    <Form
      initialValues={initialValues}
      disabled={disabled}
      onSubmit={(_context, values) => {
        onSubmit?.(values as Record<string, unknown>);
      }}
    >
      <Form.Layout columns={rootCols} gap={rootGap}>
        {(schema.children ?? []).map((child: any, idx: number) =>
          renderPreviewNode(child, `jsx-root-${idx}`)
        )}
      </Form.Layout>
    </Form>
  );
}