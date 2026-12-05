import type { Schema } from "@/engine/form";

export interface FormPropDescriptor {
  name: string;
  value: unknown;
  kind: "string" | "expression";
}

export interface BuildConsumerCodeOptions {
  componentName: string;
  schema: Schema;
  props: FormPropDescriptor[];
}

export type ParseSchemaResult =
  | { ok: true; schema: Schema; isEmpty: boolean }
  | { ok: false; error: string; isEmpty: boolean };

function formatPropLine(prop: FormPropDescriptor): string {
  if (prop.kind === "string") {
    return `      ${prop.name}=${JSON.stringify(String(prop.value))}`;
  }
  const serialized =
    typeof prop.value === "string"
      ? prop.value
      : JSON.stringify(prop.value);
  return `      ${prop.name}={${serialized}}`;
}

export function buildSchemaJsonCode(schema: Schema): string {
  return JSON.stringify(schema, null, 2);
}

export function buildSchemaConsumerTsxCode({
  componentName,
  schema,
  props,
}: BuildConsumerCodeOptions): string {
  const formattedSchema = JSON.stringify(schema, null, 2);
  const propLines = props.map(formatPropLine);

  return [
    'import { Form, type Schema } from "@/engine/form";',
    "",
    `const FORM_SCHEMA: Schema = ${formattedSchema};`,
    "",
    `export function ${componentName}() {`,
    "  return (",
    "    <Form",
    ...propLines,
    "      schema={FORM_SCHEMA}",
    "    />",
    "  );",
    "}",
  ].join("\n");
}

function renderFieldJsxLines(
  node: Schema["children"][number],
  indent = "        "
): string[] {
  if (node.type !== "field") {
    return [`${indent}{/* ${node.type} node */}`];
  }

  const lines: string[] = [];
  const tagMap: Record<string, string> = {
    input: "Form.Input",
    "input-type": "Form.InputType",
    textarea: "Form.Textarea",
    select: "Form.Select",
    checkbox: "Form.Checkbox",
    switch: "Form.Switch",
    radio: "Form.Radio",
    "group-input": "Form.GroupInput",
  };
  const tag = tagMap[node.component] ?? "Form.Input";
  const attrs: string[] = [`name="${node.name}"`];

  if (node.label) {
    attrs.push(`label="${node.label}"`);
  }
  if (node.placeholder) {
    attrs.push(`placeholder="${node.placeholder}"`);
  }
  if (node.helperText) {
    attrs.push(`helperText="${node.helperText}"`);
  }
  if (node.required) {
    attrs.push("required");
  }
  if (node.rules && node.rules.length > 0) {
    attrs.push(`rules={${JSON.stringify(node.rules)}}`);
  }
  if (node.props && Object.keys(node.props).length > 0) {
    for (const [k, v] of Object.entries(node.props)) {
      attrs.push(
        typeof v === "string"
          ? `${k}="${v}"`
          : `${k}={${JSON.stringify(v)}}`
      );
    }
  }

  const colSpanAttr =
    node.colSpan !== undefined
      ? ` colSpan={${JSON.stringify(node.colSpan)}}`
      : "";
  const rowSpanAttr =
    (node as { rowSpan?: unknown }).rowSpan !== undefined
      ? ` rowSpan={${JSON.stringify((node as { rowSpan?: unknown }).rowSpan)}}`
      : "";

  lines.push(`${indent}<Form.Layout.Item${colSpanAttr}${rowSpanAttr}>`);
  lines.push(`${indent}  <${tag} ${attrs.join(" ")} />`);
  lines.push(`${indent}</Form.Layout.Item>`);
  return lines;
}

function renderNodeJsxLines(
  node: Schema["children"][number],
  indent = "        "
): string[] {
  if (node.type === "layout") {
    const layoutCfg = node.layout ?? {};
    const cols = layoutCfg.columns ?? 12;
    const gap = layoutCfg.gap ?? "md";
    const borderedAttr = layoutCfg.bordered ? " bordered" : "";
    const innerLines: string[] = [
      `${indent}<Form.Layout columns={${JSON.stringify(cols)}} gap="${gap}"${borderedAttr}>`,
      ...(node.children ?? []).flatMap((child) =>
        renderNodeJsxLines(child, `${indent}  `)
      ),
      `${indent}</Form.Layout>`,
    ];

    if (
      node.colSpan !== undefined ||
      (node as { rowSpan?: unknown }).rowSpan !== undefined
    ) {
      const colSpanAttr =
        node.colSpan !== undefined
          ? ` colSpan={${JSON.stringify(node.colSpan)}}`
          : "";
      const rowSpanAttr =
        (node as { rowSpan?: unknown }).rowSpan !== undefined
          ? ` rowSpan={${JSON.stringify((node as { rowSpan?: unknown }).rowSpan)}}`
          : "";

      return [
        `${indent}<Form.Layout.Item${colSpanAttr}${rowSpanAttr}>`,
        ...innerLines.map((line) => `  ${line}`),
        `${indent}</Form.Layout.Item>`,
      ];
    }

    return innerLines;
  }

  return renderFieldJsxLines(node, indent);
}

export function buildDirectJsxCode({
  componentName,
  schema,
  props,
}: BuildConsumerCodeOptions): string {
  const columns = schema.layout?.columns ?? 12;
  const gap = schema.layout?.gap ?? "md";
  const propLines = props.map(formatPropLine);
  const childLines = schema.children.flatMap((child) =>
    renderNodeJsxLines(child, "        ")
  );

  return [
    'import { Form } from "@/engine/form";',
    "",
    `export function ${componentName}DirectJsx() {`,
    "  return (",
    "    <Form",
    ...propLines,
    "    >",
    `      <Form.Layout columns={${columns}} gap="${gap}">`,
    ...childLines,
    "      </Form.Layout>",
    "    </Form>",
    "  );",
    "}",
  ].join("\n");
}

export function parseEditedSchemaJson(rawCode: string): ParseSchemaResult {
  const trimmed = rawCode.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: "Schema JSON is empty.",
      isEmpty: true,
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Invalid JSON syntax.",
      isEmpty: false,
    };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      ok: false,
      error: "Schema must be a valid JSON object.",
      isEmpty: false,
    };
  }

  const candidate = parsed as Partial<Schema>;
  if (!Array.isArray(candidate.children)) {
    return {
      ok: false,
      error: 'Schema JSON must contain a "children" array.',
      isEmpty: false,
    };
  }

  return {
    ok: true,
    schema: candidate as Schema,
    isEmpty: false,
  };
}