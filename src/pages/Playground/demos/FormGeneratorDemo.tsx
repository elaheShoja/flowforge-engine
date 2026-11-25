import {
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import clsx from "clsx";
import {
  Button,
  Checkbox,
  Collapse,
  CollapseGroup,
  Input,
  Layout,
  Select,
  Textarea,
  Typography,
} from "@/engine/components";
import {
  Checkbox as FormCheckbox,
  createConnectedField,
  Form,
  FormServiceRegistry,
  GroupInput as FormGroupInput,
  Input as FormInput,
  InputType as FormInputType,
  Radio as FormRadio,
  Select as FormSelect,
  Switch as FormSwitch,
  Textarea as FormTextarea,
} from "@/engine/form";
import { validationRegistry } from "@/engine/validation";
import { LiveCodeEditor } from "@/shared/components";
import "../Playground.css";
import "./FormGeneratorDemo.css";

interface FormGeneratorDemoProps {
  focusId?: string;
  innerFocusId?: string;
}

/* ============================================================================
   Inferred Component API Types (Zero Separate Type Imports)
============================================================================ */

type FormComponentProps = ComponentProps<typeof Form>;
type FormSchema = NonNullable<FormComponentProps["schema"]>;
type FieldSchemaNode = Extract<FormSchema["children"][number], { type: "field" }>;
type ValidationRule = NonNullable<FieldSchemaNode["rules"]>[number];
type ValidationRuleType = ValidationRule["type"];
type FormButtonsConfig = Exclude<NonNullable<FormComponentProps["buttons"]>, boolean>;
type CustomButtonConfig = NonNullable<FormComponentProps["customButtons"]>[number];
type SerializationMode = NonNullable<FormComponentProps["serializationMode"]>;
type EditorTab = ComponentProps<typeof LiveCodeEditor>["tabs"][number];

/* ============================================================================
   Payload Serialization Inspector Helper (Supports JSON & Native FormData)
============================================================================ */

function formatSerializedPayload(payload: unknown): unknown {
  if (typeof FormData !== "undefined" && payload instanceof FormData) {
    const entries: Record<string, unknown> = {};
    payload.forEach((value, key) => {
      let serializedVal: unknown = value;
      if (value instanceof File) {
        const mimeType = value.type ? value.type : "application/octet-stream";
        serializedVal = `File(${value.name},${value.size}B, ${mimeType})`; } if (key in entries) { const existing = entries[key]; entries[key] = Array.isArray(existing) ? [...existing, serializedVal] : [existing, serializedVal]; } else { entries[key] = serializedVal; } }); return { serializationFormat: "FormData", entries, }; } return payload; }  /* ============================================================================ Shared Constants & Sample Data ============================================================================ */  const DEPARTMENT_OPTIONS: Record<string, Array<{ value: string; label: string }>> = { de: [ { value: "berlin-eng", label: "Berlin — Engineering HQ" }, { value: "munich-ops", label: "Munich — Cloud Operations" }, { value: "frankfurt-fin", label: "Frankfurt — Fintech Services" }, ], us: [ { value: "sf-core", label: "San Francisco — Core Platform" }, { value: "ny-enterprise", label: "New York — Enterprise Sales" }, { value: "austin-infra", label: "Austin — Infrastructure" }, ], uk: [ { value: "london-fin", label: "London — Global FinTech" }, { value: "cambridge-ai", label: "Cambridge — AI Research" }, ], };  const JSON_MODE_SCHEMA: FormSchema = { id: "json-mode-onboarding", title: "Organization Onboarding (JSON Schema)", description: "Compiled directly by <Form schema={...} /> into FlowForge 12-column Layout grids and connected controls.", layout: { columns: 12, gap: "md" }, children: [ { type: "field", name: "organizationName", component: "input", label: "Organization Legal Name", placeholder: "Acme Technologies GmbH", required: true, rules: [{ type: "minLength", value: 3 }], colSpan: { base: 12, md: 6 }, }, { type: "field", name: "contactEmail", component: "input-type", label: "Primary Contact Email", placeholder: "ops@acme.de", required: true, rules: [{ type: "email" }], props: { type: "email" }, colSpan: { base: 12, md: 6 }, }, { type: "field", name: "country", component: "select", label: "Operating Country", required: true, colSpan: { base: 12, md: 6 }, props: { options: [ { value: "de", label: "Germany (DE)" }, { value: "us", label: "United States (US)" }, { value: "uk", label: "United Kingdom (UK)" }, ], }, }, { type: "field", name: "department", component: "select", label: "Regional Hub", colSpan: { base: 12, md: 6 }, props: { options: DEPARTMENT_OPTIONS.de, placeholder: "Select regional hub...", }, condition: [ { type: "filterOptions", parentField: "country", optionsMap: DEPARTMENT_OPTIONS, resetOnChange: true, }, ], }, { type: "field", name: "acceptPolicy", component: "checkbox", label: "I confirm that the organizational metadata is accurate.", required: true, colSpan: 12, }, ], };  const VALIDATION_SCHEMA: FormSchema = { id: "validation-essential-showcase", title: "Essential Validation Rules", description: "All rules execute through Form's built-in validation engine. Blur any field or edit its value to see live feedback.", layout: { columns: 12, gap: "md" }, children: [ { type: "field", name: "requiredField", component: "input", label: "Required & Non-Empty Text", placeholder: "Cannot be empty or whitespace only", helperText: "Uses { type: 'required' } + { type: 'trimmed' }", required: true, rules: [{ type: "trimmed" }], colSpan: { base: 12, md: 6 }, }, { type: "field", name: "emailField", component: "input-type", label: "Strict Email Validation", placeholder: "Try elahe@gmail.c vs elahe@gmail.com", helperText: "Requires valid local-part and >= 2-letter TLD", required: true, rules: [{ type: "email" }], props: { type: "email" }, colSpan: { base: 12, md: 6 }, }, { type: "field", name: "numericScore", component: "input", label: "Numeric & Range (10 – 100)", placeholder: "Enter digits between 10 and 100", helperText: "Combines numeric, integer, and between: [10, 100]", required: true, rules: [ { type: "numeric" }, { type: "integer" }, { type: "between", value: [10, 100] }, ], colSpan: { base: 12, md: 6 }, }, { type: "field", name: "accountPassword", component: "input-type", label: "Password Policy (Min 8 chars + Pattern)", placeholder: "At least 8 chars with 1 uppercase & 1 number", helperText: "Uses minLength: 8 and regex pattern", required: true, rules: [ { type: "minLength", value: 8 }, { type: "pattern", value: "^(?=.*[A-Z])(?=.*\\d).+$", message: "Must contain at least one uppercase letter and one digit.", }, ], props: { type: "password" }, colSpan: { base: 12, md: 6 }, }, { type: "field", name: "confirmTerms", component: "checkbox", label: "Required Boolean Agreement (Must be checked)", required: true, colSpan: 12, }, ], };  /* ============================================================================ Custom Connected Component Example (Form.createConnectedField) ============================================================================ */  interface StarRatingProps { name?: string; label?: string; value?: number; error?: string; disabled?: boolean; onChange?: (val: number) => void; }  function StarRatingControl({ label = "Service Rating", value = 0, error, disabled, onChange, }: StarRatingProps) { return ( <div className="ff-fg-rating"> <span className="ff-fg-rating__label">{label}</span> <div className="ff-fg-rating__stars" role="radiogroup" aria-label={label}> {[1, 2, 3, 4, 5].map((star) => ( <Button key={star} size="xs" variant={star <= value ? "warning" : "outline"} disabled={disabled} aria-label={`${star} Stars`}
            onClick={() => onChange?.(star)}
          >
            ★
          </Button>
        ))}
      </div>
      {error && <p className="ff-fg-error-text">{error}</p>}
    </div>
  );
}

const ConnectedStarRating = createConnectedField<StarRatingProps, number>(
  StarRatingControl,
  {
    defaultValue: 0,
    valueExtractor: (val) => Number(val),
    touchOnChange: true,
  }
);

/* ============================================================================
   Clean JSX Formatting & Live TSX Evaluation Engine
============================================================================ */

function formatJsxProp(value: unknown, baseIndent = 2): string {
  const raw = JSON.stringify(value, null, 2);
  const pad = " ".repeat(baseIndent);
  return raw
    .split("\n")
    .map((line, index) => (index === 0 ? line : `${pad}${line}`))
    .join("\n");
}

function buildFormAttributesLines(
  formConfig: {
    validationMode: "onBlur" | "onChange";
    clearOnHide: boolean;
    enableReinitialize: boolean;
    disabled: boolean;
    serializationMode: SerializationMode;
    stickyButtons: boolean | "mobile";
    submitService: string;
  },
  initialValues: Record<string, unknown>,
  submitParam: Record<string, unknown>,
  buttonsConfig: FormButtonsConfig,
  customButtons: CustomButtonConfig[],
  indent = 6
): string[] {
  const pad = " ".repeat(indent);
  const lines: string[] = [
    `${pad}initialValues={${formatJsxProp(initialValues, indent)}}`,
    `${pad}validationMode="${formConfig.validationMode}"`,
    `${pad}clearOnHide={${formConfig.clearOnHide}}`,
    `${pad}enableReinitialize={${formConfig.enableReinitialize}}`,
    `${pad}disabled={${formConfig.disabled}}`,
    `${pad}serializationMode="${formConfig.serializationMode}"`,
    `${pad}stickyButtons={${JSON.stringify(formConfig.stickyButtons)}}`,
  ];

  if (formConfig.submitService) {
    lines.push(`${pad}submitService="${formConfig.submitService}"`);
  }
  if (Object.keys(submitParam).length > 0) {
    lines.push(`${pad}submitParam={${formatJsxProp(submitParam, indent)}}`);
  }
  lines.push(`${pad}buttons={${formatJsxProp(buttonsConfig, indent)}}`);
  if (customButtons.length > 0) {
    lines.push(
      `${pad}customButtons={${formatJsxProp(customButtons, indent)}}`
    );
  }
  lines.push(`${pad}onCancel={() => console.log("Cancelled")}`); lines.push( `${pad}onSubmit={(payload) => console.log("Submitted:", payload)}`
  );

  return lines;
}

function generateJsxFromConfig(
  formConfig: {
    validationMode: "onBlur" | "onChange";
    clearOnHide: boolean;
    enableReinitialize: boolean;
    disabled: boolean;
    serializationMode: SerializationMode;
    stickyButtons: boolean | "mobile";
    submitService: string;
  },
  initialValues: Record<string, unknown>,
  submitParam: Record<string, unknown>,
  fields: FieldSchemaNode[],
  buttonsConfig: FormButtonsConfig,
  customButtons: CustomButtonConfig[]
): string {
  const fieldLines = fields
    .map((f) => {
      const span =
        typeof f.colSpan === "number" || typeof f.colSpan === "object"
          ? formatJsxProp(f.colSpan, 4)
          : "12";
      const lines: string[] = [`    <Layout.Item colSpan={${span}}>`];  let tag = "Form.Input"; if (f.component === "input-type") tag = "Form.InputType"; else if (f.component === "textarea") tag = "Form.Textarea"; else if (f.component === "select") tag = "Form.Select"; else if (f.component === "checkbox") tag = "Form.Checkbox"; else if (f.component === "switch") tag = "Form.Switch"; else if (f.component === "radio") tag = "Form.Radio";  lines.push(`      <${tag}`);
      lines.push(`        name="${f.name}"`); lines.push(`        label="${f.label ?? f.name}"`);

      if (f.component === "input-type") {
        const inputTypeVal =
          typeof f.props?.type === "string" && f.props.type.length > 0
            ? f.props.type
            : "email";
        lines.push(`        type="${inputTypeVal}"`); } else if (f.component === "textarea") { lines.push(`        rows={${Number(f.props?.rows ?? 3)}}`);
      } else if (f.component === "select") {
        const opts = f.props?.options ?? [
          { value: "opt1", label: "Option 1" },
          { value: "opt2", label: "Option 2" },
        ];
        lines.push(`        options={${formatJsxProp(opts, 8)}}`); }  if (f.placeholder) { lines.push(`        placeholder="${f.placeholder}"`);
      }
      if (f.helperText) {
        lines.push(`        helperText="${f.helperText}"`); } if (f.required) { lines.push(`        required`); } if (f.disabled) { lines.push(`        disabled`); } if (f.rules && f.rules.length > 0) { lines.push(`        rules={${formatJsxProp(f.rules, 8)}}`);
      }

      lines.push(`      />`);
      lines.push(`    </Layout.Item>`);
      return lines.join("\n");
    })
    .join("\n\n");

  const attrLines = buildFormAttributesLines(
    formConfig,
    initialValues,
    submitParam,
    buttonsConfig,
    customButtons,
    6
  );

  return `import { Layout } from "@/engine/components";
import { Form } from "@/engine/form";

const FORM_FIELDS = (
  <Layout columns={12} gap="md">
${fieldLines}
  </Layout>
);

export function ConfiguredJsxForm() {
  return (
    <Form
${attrLines.join("\n")}
    >
      {FORM_FIELDS}
    </Form>
  );
}`;
}

function generateSchemaModeJsxFromConfig(
  formConfig: {
    validationMode: "onBlur" | "onChange";
    clearOnHide: boolean;
    enableReinitialize: boolean;
    disabled: boolean;
    serializationMode: SerializationMode;
    stickyButtons: boolean | "mobile";
    submitService: string;
  },
  initialValues: Record<string, unknown>,
  submitParam: Record<string, unknown>,
  schema: FormSchema,
  buttonsConfig: FormButtonsConfig,
  customButtons: CustomButtonConfig[]
): string {
  const attrLines = [
    ...buildFormAttributesLines(
      formConfig,
      initialValues,
      submitParam,
      buttonsConfig,
      customButtons,
      6
    ),
    `      schema={FORM_SCHEMA}`,
  ];

  return `import { Form } from "@/engine/form";

const FORM_SCHEMA = ${formatJsxProp(schema, 0)};

export function ConfiguredSchemaForm() {
  return (
    <Form
${attrLines.join("\n")}
    />
  );
}`;
}

/**
 * Evaluates a JS/TSX expression inside `{ ... }` safely without throwing on unquoted keys.
 */
function evaluateJsxExpression(
  expr: string,
  scope: Record<string, unknown> = {}
): unknown {
  const trimmed = expr.trim();
  if (trimmed in scope) {
    return scope[trimmed];
  }
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed === "null") return null;
  if (trimmed === "undefined") return undefined;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  if (/^\(.*?\)\s*=>/.test(trimmed) || /^[a-zA-Z_$][\w$]*\s*=>/.test(trimmed)) {
    return undefined;
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    const scopeKeys = Object.keys(scope);
    const scopeVals = Object.values(scope);
    // eslint-disable-next-line no-new-func
    return Function(...scopeKeys, `"use strict"; return (${trimmed});`)(
      ...scopeVals
    );
  }
}

/**
 * Extracts top-level `const IDENTIFIER ... = ...;` declarations from TSX source
 * so `<Form schema={FORM_SCHEMA}>` and `{FORM_FIELDS}` resolve cleanly in live preview.
 */
function extractTopLevelConstBindings(source: string): {
  bindings: Record<string, unknown>;
  resolvedSource: string;
} {
  const bindings: Record<string, unknown> = {};
  let resolvedSource = source;

  const constRegex = /\bconst\s+([A-Z_][A-Z0-9_]*)(?:\s*:\s*[^=]+)?\s*=\s*/g;
  let match: RegExpExecArray | null;

  while ((match = constRegex.exec(source)) !== null) {
    const varName = match[1];
    let i = match.index + match[0].length;
    while (i < source.length && /\s/.test(source[i])) i++;

    const opener = source[i];
    if (opener === "{" || opener === "[") {
      const closer = opener === "{" ? "}" : "]";
      let depth = 0;
      const start = i;
      let inStr: string | null = null;
      while (i < source.length) {
        const ch = source[i];
        if (inStr) {
          if (ch === "\\" && i + 1 < source.length) {
            i += 2;
            continue;
          }
          if (ch === inStr) inStr = null;
        } else {
          if (ch === '"' || ch === "'" || ch === "`") inStr = ch;
          else if (ch === opener) depth++;
          else if (ch === closer) {
            depth--;
            if (depth === 0) {
              i++;
              break;
            }
          }
        }
        i++;
      }
      const rawLiteral = source.slice(start, i);
      bindings[varName] = evaluateJsxExpression(rawLiteral, bindings);
    } else if (opener === "(") {
      let depth = 0;
      const start = i + 1;
      let inStr: string | null = null;
      while (i < source.length) {
        const ch = source[i];
        if (inStr) {
          if (ch === "\\" && i + 1 < source.length) {
            i += 2;
            continue;
          }
          if (ch === inStr) inStr = null;
        } else {
          if (ch === '"' || ch === "'" || ch === "`") inStr = ch;
          else if (ch === "(") depth++;
          else if (ch === ")") {
            depth--;
            if (depth === 0) break;
          }
        }
        i++;
      }
      const jsxBlock = source.slice(start, i).trim();
      resolvedSource = resolvedSource.replace(
        new RegExp(`\\{\\s*${varName}\\s*\\}`, "g"),
        jsxBlock
      );
    }
  }

  return { bindings, resolvedSource };
}

/**
 * Extracts all JSX props from an opening tag's attribute string:
 * supports `prop="str"`, `prop={expr}`, and boolean flags (`required`, `disabled`, `bordered`).
 */
function parseJsxAttributes(
  attrSource: string,
  scope: Record<string, unknown> = {}
): Record<string, unknown> {
  const props: Record<string, unknown> = {};
  let i = 0;
  const len = attrSource.length;

  while (i < len) {
    while (i < len && /\s/.test(attrSource[i])) i++;
    if (i >= len) break;

    const nameStart = i;
    while (i < len && /[a-zA-Z0-9_$-]/.test(attrSource[i])) i++;
    const name = attrSource.slice(nameStart, i);
    if (!name) {
      i++;
      continue;
    }

    while (i < len && /\s/.test(attrSource[i])) i++;

    if (attrSource[i] !== "=") {
      props[name] = true;
      continue;
    }

    i++;
    while (i < len && /\s/.test(attrSource[i])) i++;

    const quote = attrSource[i];
    if (quote === '"' || quote === "'") {
      i++;
      let strVal = "";
      while (i < len && attrSource[i] !== quote) {
        if (attrSource[i] === "\\" && i + 1 < len) {
          strVal += attrSource[i + 1];
          i += 2;
        } else {
          strVal += attrSource[i];
          i++;
        }
      }
      if (attrSource[i] !== quote) {
        throw new Error(`Unterminated string literal for prop "${name}".`);
      }
      i++;
      props[name] = strVal;
    } else if (attrSource[i] === "{") {
      let depth = 0;
      const exprStart = i + 1;
      let inStr: string | null = null;
      while (i < len) {
        const ch = attrSource[i];
        if (inStr) {
          if (ch === "\\" && i + 1 < len) {
            i += 2;
            continue;
          }
          if (ch === inStr) inStr = null;
        } else {
          if (ch === '"' || ch === "'" || ch === "`") {
            inStr = ch;
          } else if (ch === "{") {
            depth++;
          } else if (ch === "}") {
            depth--;
            if (depth === 0) break;
          }
        }
        i++;
      }
      if (depth !== 0) {
        throw new Error(`Unclosed brace "{" in prop "${name}".`);
      }
      const expr = attrSource.slice(exprStart, i);
      i++;
      try {
        props[name] = evaluateJsxExpression(expr, scope);
      } catch (err) {
        throw new Error(
          `Invalid expression in prop "${name}": ${
            err instanceof Error ? err.message : String(err)
          }`
        );
      }
    } else {
      throw new Error(`Expected string or "{...}" value for prop "${name}".`);
    }
  }

  return props;
}

/**
 * Finds the end index of an opening JSX tag (`>` or `/>`), ignoring `>` inside `{...}` or quotes.
 */
function findTagEnd(source: string, startIndex: number): { end: number; selfClosing: boolean } {
  let depth = 0;
  let inStr: string | null = null;
  for (let i = startIndex; i < source.length; i++) {
    const ch = source[i];
    if (inStr) {
      if (ch === "\\" && i + 1 < source.length) {
        i++;
        continue;
      }
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      inStr = ch;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
    } else if (depth === 0 && ch === ">") {
      const prevChar = source[i - 1];
      return { end: i, selfClosing: prevChar === "/" };
    }
  }
  throw new Error("Unclosed JSX tag: missing '>'.");
}

const CONTROL_TAG_TO_COMPONENT: Record<string, string> = {
  Input: "input",
  "Form.Input": "input",
  InputType: "input-type",
  "Form.InputType": "input-type",
  Select: "select",
  "Form.Select": "select",
  Textarea: "textarea",
  "Form.Textarea": "textarea",
  Checkbox: "checkbox",
  "Form.Checkbox": "checkbox",
  Switch: "switch",
  "Form.Switch": "switch",
  Radio: "radio",
  "Form.Radio": "radio",
  GroupInput: "group-input",
  "Form.GroupInput": "group-input",
};

const FIELD_TAG_REGEX =
  /<(Layout\.Item|(?:Form\.)?(?:Input|InputType|Select|Textarea|Checkbox|Switch|Radio|GroupInput))\b/;
const CONTROL_ONLY_REGEX =
  /<((?:Form\.)?(?:Input|InputType|Select|Textarea|Checkbox|Switch|Radio|GroupInput))\b/;

/**
 * Parses either `<Form schema={...} ... />` or `<Form ...><Layout ...>...</Layout></Form>`
 * from live edited TSX code into concrete `FormProps` and `FormSchema` for instant preview rendering.
 */
function parseLiveFormTsx(rawSource: string): {
  formProps: Record<string, unknown>;
  schema: FormSchema;
} {
  const { bindings, resolvedSource: source } =
    extractTopLevelConstBindings(rawSource);

  const formMatch = /<Form\b/.exec(source);
  if (!formMatch) {
    throw new Error('Code must contain a "<Form ...>" root element.');
  }

  const formOpenStart = formMatch.index + "<Form".length;
  const { end: formOpenEnd, selfClosing: formSelfClosing } = findTagEnd(
    source,
    formOpenStart
  );
  const rawFormAttr = source.slice(
    formOpenStart,
    formSelfClosing ? formOpenEnd - 1 : formOpenEnd
  );
  const formProps = parseJsxAttributes(rawFormAttr, bindings);

  if (formProps.schema && typeof formProps.schema === "object") {
    const explicitSchema = formProps.schema as FormSchema;
    if (!Array.isArray(explicitSchema.children)) {
      throw new Error('The "schema" prop must include a "children" array.');
    }
    return { formProps, schema: explicitSchema };
  }

  if (formSelfClosing) {
    throw new Error(
      'Self-closing "<Form />" requires a "schema={...}" prop, or wrap child controls inside "<Form>...</Form>".'
    );
  }

  const closeFormIdx = source.lastIndexOf("</Form>");
  if (closeFormIdx === -1 || closeFormIdx < formOpenEnd) {
    throw new Error('Missing closing "</Form>" tag.');
  }

  const innerBody = source.slice(formOpenEnd + 1, closeFormIdx);

  let layoutColumns: any = 12;
  let layoutGap: any = "md";
  let layoutBordered: boolean | undefined = undefined;

  const layoutMatch = /<Layout\b/.exec(innerBody);
  if (layoutMatch) {
    const layoutOpenStart = layoutMatch.index + "<Layout".length;
    const { end: layoutOpenEnd, selfClosing: layoutSelfClosing } = findTagEnd(
      innerBody,
      layoutOpenStart
    );
    const layoutAttrs = parseJsxAttributes(
      innerBody.slice(
        layoutOpenStart,
        layoutSelfClosing ? layoutOpenEnd - 1 : layoutOpenEnd
      ),
      bindings
    );
    if (layoutAttrs.columns !== undefined) layoutColumns = layoutAttrs.columns;
    if (layoutAttrs.gap !== undefined) layoutGap = layoutAttrs.gap;
    if (layoutAttrs.bordered !== undefined)
      layoutBordered = Boolean(layoutAttrs.bordered);
  }

  const children: FieldSchemaNode[] = [];
  let cursor = 0;

  while (cursor < innerBody.length) {
    const nextTagMatch = FIELD_TAG_REGEX.exec(innerBody.slice(cursor));
    if (!nextTagMatch) break;

    const tagName = nextTagMatch[1];
    const tagStart = cursor + nextTagMatch.index;
    const attrStart = tagStart + 1 + tagName.length;
    const { end: tagEnd, selfClosing } = findTagEnd(innerBody, attrStart);
    const attrs = parseJsxAttributes(
      innerBody.slice(attrStart, selfClosing ? tagEnd - 1 : tagEnd),
      bindings
    );

    if (tagName === "Layout.Item") {
      if (selfClosing) {
        cursor = tagEnd + 1;
        continue;
      }
      const itemCloseIdx = innerBody.indexOf("</Layout.Item>", tagEnd + 1);
      if (itemCloseIdx === -1) {
        throw new Error('Missing closing "</Layout.Item>" tag.');
      }
      const itemInner = innerBody.slice(tagEnd + 1, itemCloseIdx);
      const ctrlMatch = CONTROL_ONLY_REGEX.exec(itemInner);
      if (ctrlMatch) {
        const ctrlName = ctrlMatch[1];
        const ctrlAttrStart = ctrlMatch.index + 1 + ctrlName.length;
        const { end: ctrlEnd, selfClosing: ctrlSelfClosing } = findTagEnd(
          itemInner,
          ctrlAttrStart
        );
        const ctrlAttrs = parseJsxAttributes(
          itemInner.slice(
            ctrlAttrStart,
            ctrlSelfClosing ? ctrlEnd - 1 : ctrlEnd
          ),
          bindings
        );
        children.push(
          buildFieldNodeFromAttrs(ctrlName, ctrlAttrs, attrs.colSpan, attrs.rowSpan)
        );
      }
      cursor = itemCloseIdx + "</Layout.Item>".length;
    } else {
      children.push(buildFieldNodeFromAttrs(tagName, attrs));
      cursor = tagEnd + 1;
    }
  }

  if (children.length === 0) {
    throw new Error(
      "No FlowForge form controls (<Form.Input />, <Form.Select />, etc.) were found inside <Form>."
    );
  }

  return {
    formProps,
    schema: {
      id: "live-parsed-jsx-schema",
      layout: {
        columns: layoutColumns,
        gap: layoutGap,
        ...(layoutBordered !== undefined ? { bordered: layoutBordered } : {}),
      },
      children,
    },
  };
}

function buildFieldNodeFromAttrs(
  tagName: string,
  attrs: Record<string, unknown>,
  colSpan?: unknown,
  rowSpan?: unknown
): FieldSchemaNode {
  const {
    name,
    label,
    helperText,
    tooltip,
    placeholder,
    required,
    disabled,
    defaultValue,
    rules,
    clearOnHide,
    fullWidth,
    className,
    ...componentSpecificProps
  } = attrs;

  if (!name || typeof name !== "string") {
    throw new Error(`<${tagName} /> requires a string "name" prop.`);
  }

  return {
    type: "field",
    name,
    component: CONTROL_TAG_TO_COMPONENT[tagName] ?? "input",
    ...(label !== undefined ? { label: String(label) } : {}),
    ...(helperText !== undefined ? { helperText: String(helperText) } : {}),
    ...(tooltip !== undefined ? { tooltip: String(tooltip) } : {}),
    ...(placeholder !== undefined ? { placeholder: String(placeholder) } : {}),
    ...(required !== undefined ? { required: Boolean(required) } : {}),
    ...(disabled !== undefined ? { disabled: Boolean(disabled) } : {}),
    ...(defaultValue !== undefined ? { defaultValue } : {}),
    ...(Array.isArray(rules) ? { rules: rules as ValidationRule[] } : {}),
    ...(clearOnHide !== undefined ? { clearOnHide: Boolean(clearOnHide) } : {}),
    ...(fullWidth !== undefined ? { fullWidth: Boolean(fullWidth) } : {}),
    ...(className !== undefined ? { className: String(className) } : {}),
    ...(colSpan !== undefined ? { colSpan: colSpan as any } : {}),
    ...(rowSpan !== undefined ? { rowSpan: rowSpan as any } : {}),
    ...(Object.keys(componentSpecificProps).length > 0
      ? { props: componentSpecificProps }
      : {}),
  };
}

function renderLiveFormFromTsx(
  code: string,
  handlers: {
    onSubmit?: (payload: unknown) => void | Promise<void>;
    onCancel?: () => void;
    buttonHandlers?: Record<string, (values: any) => void | Promise<void>>;
    serviceRegistry?: FormServiceRegistry;
    beforeSubmit?: (values: any) => any;
    onSubmitSuccess?: (response: unknown) => void;
    onSubmitError?: (err: unknown) => void;
  }
): ReactNode {
  const { formProps, schema } = parseLiveFormTsx(code);

  return (
    <Form
      schema={schema}
      initialValues={(formProps.initialValues as Record<string, unknown>) ?? {}}
      validationMode={
        (formProps.validationMode as "onBlur" | "onChange" | "onSubmit") ??
        "onBlur"
      }
      clearOnHide={
        formProps.clearOnHide !== undefined
          ? Boolean(formProps.clearOnHide)
          : true
      }
      enableReinitialize={Boolean(formProps.enableReinitialize)}
      disabled={Boolean(formProps.disabled)}
      serializationMode={
        (formProps.serializationMode as SerializationMode) ?? "auto"
      }
      stickyButtons={
        (formProps.stickyButtons as boolean | "mobile") ?? "mobile"
      }
      submitService={
        typeof formProps.submitService === "string" && formProps.submitService
          ? formProps.submitService
          : undefined
      }
      submitParam={
        formProps.submitParam as Record<string, unknown> | undefined
      }
      buttons={formProps.buttons as FormButtonsConfig | false | undefined}
      customButtons={formProps.customButtons as CustomButtonConfig[] | undefined}
      buttonHandlers={handlers.buttonHandlers}
      serviceRegistry={handlers.serviceRegistry}
      beforeSubmit={handlers.beforeSubmit}
      onSubmit={handlers.onSubmit}
      onSubmitSuccess={handlers.onSubmitSuccess}
      onSubmitError={handlers.onSubmitError}
      onCancel={handlers.onCancel}
    />
  );
}

/* ============================================================================
   Static Formatted TSX Examples (Single Form Import, Schema/JSX Outside <Form />)
============================================================================ */

const JSON_MODE_COMPONENT_SOURCE = `import { Form } from "@/engine/form";

const ONBOARDING_SCHEMA = ${formatJsxProp(JSON_MODE_SCHEMA, 0)};

export function OrganizationOnboardingForm() {
  return (
    <Form
      initialValues={{
        organizationName: "FlowForge GmbH",
        country: "de",
      }}
      buttons={{
        submit: { label: "Register Organization" },
        cancel: true,
      }}
      onCancel={() => console.log("Cancelled")}
      onSubmit={(payload) => console.log("Submitted:", payload)}
      schema={ONBOARDING_SCHEMA}
    />
  );
}`;

const JSX_MODE_SOURCE = `import { Layout } from "@/engine/components";
import { Form } from "@/engine/form";

const PROFILE_FIELDS = (
  <Layout columns={12} gap="md">
    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormInput
        name="fullName"
        label="Full Name"
        placeholder="Enter full name"
        required
        rules={[
          {
            type: "minLength",
            value: 3,
          },
        ]}
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormInputType
        type="email"
        name="email"
        label="Work Email"
        placeholder="alex@company.com"
        required
        rules={[
          {
            type: "email",
          },
        ]}
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormSelect
        name="country"
        label="Country"
        required
        options={[
          { value: "de", label: "Germany" },
          { value: "us", label: "United States" },
        ]}
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormSwitch
        name="notifyTeam"
        label="Notify Team on Save"
      />
    </Layout.Item>

    <Layout.Item colSpan={12}>
      <FormTextarea
        name="notes"
        label="Notes"
        rows={2}
        placeholder="Optional notes..."
      />
    </Layout.Item>
  </Layout>
);

export function UserProfileForm() {
  return (
    <Form
      initialValues={{
        fullName: "Alex Mercer",
        country: "de",
        notifyTeam: true,
      }}
      submitParam={{ source: "jsx-showcase" }}
      buttons={{
        submit: { label: "Save Profile" },
        cancel: true,
      }}
      onCancel={() => console.log("Cancelled")}
      onSubmit={(payload) => console.log("Submitted:", payload)}
    >
      {PROFILE_FIELDS}
    </Form>
  );
}`;

const VALIDATION_COMPONENT_SOURCE = `import { Form } from "@/engine/form";

const VALIDATION_RULES_SCHEMA = ${formatJsxProp(VALIDATION_SCHEMA, 0)};

export function ValidationShowcaseForm() {
  return (
    <Form
      validationMode="onChange"
      buttons={{
        submit: { label: "Verify & Submit" },
      }}
      onSubmit={(payload) => console.log("Validated Payload:", payload)}
      schema={VALIDATION_RULES_SCHEMA}
    />
  );
}`;

const LIFECYCLE_COMPONENT_SOURCE = `import { Layout } from "@/engine/components";
import { Form } from "@/engine/form";

const LIFECYCLE_FIELDS = (
  <Layout columns={12} gap="md">
    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormInput
        name="workspaceName"
        label="Workspace Name (Auto-trimmed in beforeSubmit)"
        required
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormSelect
        name="planTier"
        label="Subscription Tier"
        options={[
          { value: "starter", label: "Starter" },
          { value: "enterprise", label: "Enterprise" },
        ]}
      />
    </Layout.Item>
  </Layout>
);

export function LifecycleServiceForm() {
  return (
    <Form
      initialValues={{
        workspaceName: "  flowforge-enterprise  ",
        planTier: "enterprise",
      }}
      submitService="organization.create"
      submitParam={{
        region: "eu-central-1",
        apiVersion: "v2",
      }}
      buttons={{
        submit: { label: "Dispatch to Service" },
        cancel: true,
      }}
      customButtons={[
        {
          id: "archive-draft",
          label: "Archive Draft (Service)",
          handler: "draft.archive",
          icon: "info",
          variant: "secondary",
        },
      ]}
      beforeSubmit={async (values) => {
        const trimmed = String(values.workspaceName ?? "").trim();
        return {
          ...values,
          workspaceName: trimmed,
          normalizedSlug: trimmed.toLowerCase().replace(/\\s+/g, "-"),
        };
      }}
      onSubmitSuccess={(response) => console.log("Success:", response)}
      onCancel={() => console.log("Cancelled")}
    >
      {LIFECYCLE_FIELDS}
    </Form>
  );
}`;

const DEPENDENCIES_COMPONENT_SOURCE = `import { Layout } from "@/engine/components";
import { Form } from "@/engine/form";

const DEPENDENCIES_FIELDS = (
  <Layout columns={12} gap="md">
    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormSelect
        name="country"
        label="Country"
        options={[
          { value: "de", label: "Germany (DE)" },
          { value: "us", label: "United States (US)" },
          { value: "uk", label: "United Kingdom (UK)" },
        ]}
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormInput
        name="vatNumber"
        label="VAT Registration ID"
        placeholder="DE123456789"
      />
    </Layout.Item>

    <Layout.Item colSpan={12}>
      <FormSwitch
        name="includeBilling"
        label="Include Billing Details"
      />
    </Layout.Item>
  </Layout>
);

export function DependenciesShowcaseForm() {
  return (
    <Form
      clearOnHide={true}
      initialValues={{
        country: "de",
        vatNumber: "DE99887766",
        internalMemo: "Preserved even when Collapse drawer closes",
      }}
      buttons={{
        submit: { label: "Inspect Active Values" },
      }}
      onSubmit={(payload) => console.log("Submitted:", payload)}
    >
      {DEPENDENCIES_FIELDS}
    </Form>
  );
}`;

const BUTTONS_COMPONENT_SOURCE = `import { Layout } from "@/engine/components";
import { Form } from "@/engine/form";

const ORDER_FIELDS = (
  <Layout columns={12} gap="md">
    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormInput
        name="customerName"
        label="Customer Name"
        placeholder="Required to unlock Submit"
        required
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormInput
        name="poNumber"
        label="Purchase Order #"
        placeholder="PO-2026-01"
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormInputType
        type="email"
        name="billingEmail"
        label="Billing Contact Email"
        placeholder="billing@company.com"
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormSelect
        name="shippingCountry"
        label="Shipping Country"
        options={[
          { value: "de", label: "Germany" },
          { value: "nl", label: "Netherlands" },
          { value: "at", label: "Austria" },
        ]}
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormInput
        name="shippingCity"
        label="Shipping City"
        placeholder="Hamburg"
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormInput
        name="postalCode"
        label="Postal Code"
        placeholder="20095"
      />
    </Layout.Item>

    <Layout.Item colSpan={12}>
      <FormTextarea
        name="deliveryNotes"
        label="Delivery Instructions"
        rows={2}
        placeholder="Dock hours, gate code, or handling notes..."
      />
    </Layout.Item>

    <Layout.Item colSpan={12}>
      <FormSwitch
        name="expressShipping"
        label="Priority Express Dispatch"
      />
    </Layout.Item>
  </Layout>
);

export function ActionButtonsForm() {
  return (
    <Form
      stickyButtons="mobile"
      buttons={{
        submit: {
          label: "Confirm Order",
          loadingLabel: "Submitting...",
          icon: "check",
        },
        cancel: {
          label: "Discard",
          icon: "close",
        },
      }}
      customButtons={[
        {
          id: "preview-quote",
          label: "Preview Quote",
          handler: "previewQuote",
          icon: "info",
          variant: "secondary",
        },
      ]}
      onCancel={() => console.log("Cancelled")}
      onSubmit={(payload) => console.log("Submitted:", payload)}
    >
      {ORDER_FIELDS}
    </Form>
  );
}`;

const COMPONENT_GALLERY_SOURCE = `import { Layout } from "@/engine/components";
import { Form } from "@/engine/form";

const GALLERY_FIELDS = (
  <Layout columns={12} gap="md">
    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormInput name="textInput" label="Input (Clearable)" clearable />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormInputType type="search" name="searchInput" label="InputType (Search)" />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormSelect
        name="selectInput"
        label="Select (Searchable)"
        searchable
        options={[
          { value: "ts", label: "TypeScript 5" },
          { value: "react", label: "React 19" },
          { value: "vite", label: "Vite" },
        ]}
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 6 }}>
      <FormTextarea
        name="textareaInput"
        label="Textarea (Auto-Resize)"
        rows={2}
      />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 4 }}>
      <FormCheckbox name="checkboxInput" label="Checkbox Control" />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 4 }}>
      <FormSwitch name="switchInput" label="Switch Control" />
    </Layout.Item>

    <Layout.Item colSpan={{ base: 12, md: 4 }}>
      <FormRadio name="radioInput" label="Radio Control" />
    </Layout.Item>

    <Layout.Item colSpan={12}>
      <FormGroupInput
        name="groupData"
        label="GroupInput (Composite Object)"
        items={[
          { name: "city", componentName: "Input", label: "City" },
          { name: "postalCode", componentName: "Input", label: "Postal Code" },
        ]}
      />
    </Layout.Item>
  </Layout>
);

export function ComponentGalleryForm() {
  return (
    <Form
      initialValues={{
        textInput: "Standard Input",
        searchInput: "FlowForge",
        selectInput: "ts",
        switchInput: true,
        checkboxInput: true,
        radioInput: true,
        groupData: { city: "Hamburg", postalCode: "20095" },
      }}
      buttons={{
        submit: { label: "Inspect All Controls" },
      }}
      onSubmit={(payload) => console.log("Submitted:", payload)}
    >
      {GALLERY_FIELDS}
    </Form>
  );
}`;

/* ============================================================================
   Main Component: FormGeneratorDemo
============================================================================ */

export default function FormGeneratorDemo({
  focusId,
  innerFocusId,
}: FormGeneratorDemoProps) {
  const allSectionIds = [
    "demo-playground",
    "demo-json-mode",
    "demo-jsx-mode",
    "demo-validation",
    "demo-lifecycle",
    "demo-dependencies",
    "demo-buttons",
    "demo-components",
  ];

  const [activeSections, setActiveSections] = useState<string[]>(() =>
    focusId && allSectionIds.includes(focusId)
      ? [focusId]
      : ["demo-playground", "demo-json-mode", "demo-jsx-mode", "demo-validation"]
  );

  useEffect(() => {
    if (!innerFocusId) return;
    const el = document.getElementById(innerFocusId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [innerFocusId]);

  /* --------------------------------------------------------------------------
     Live Code Editor Modal State
  -------------------------------------------------------------------------- */
  const [editorState, setEditorState] = useState<{
    open: boolean;
    title: string;
    subtitle?: string;
    tabs: EditorTab[];
    defaultTabId?: string;
  }>({
    open: false,
    title: "Live Form Code Editor",
    tabs: [],
  });

  const openEditor = (
    title: string,
    subtitle: string,
    tabs: EditorTab[],
    defaultTabId?: string
  ) => {
    setEditorState({
      open: true,
      title,
      subtitle,
      tabs,
      defaultTabId,
    });
  };

  /* --------------------------------------------------------------------------
     Section 1: Interactive Form Playground & Configurator State
  -------------------------------------------------------------------------- */
  const [builderTab, setBuilderTab] = useState<
    "form-props" | "initial-values" | "fields" | "buttons"
  >("fields");

  const [pgFormProps, setPgFormProps] = useState<{
    validationMode: "onBlur" | "onChange";
    clearOnHide: boolean;
    enableReinitialize: boolean;
    disabled: boolean;
    serializationMode: SerializationMode;
    stickyButtons: boolean | "mobile";
    submitService: string;
  }>({
    validationMode: "onBlur",
    clearOnHide: true,
    enableReinitialize: true,
    disabled: false,
    serializationMode: "auto",
    stickyButtons: "mobile",
    submitService: "",
  });

  const [pgInitialValuesText, setPgInitialValuesText] = useState<string>(
    JSON.stringify(
      {
        fullName: "Elahe Shoja",
        email: "elahe@flowforge.dev",
        role: "architect",
        agreeTerms: true,
      },
      null,
      2
    )
  );

  const [pgSubmitParamText, setPgSubmitParamText] = useState<string>(
    JSON.stringify({ tenantId: "tenant-100", workspace: "core" }, null, 2)
  );

  const [pgFields, setPgFields] = useState<FieldSchemaNode[]>([
    {
      type: "field",
      name: "fullName",
      component: "input",
      label: "Full Name",
      placeholder: "Enter full name",
      required: true,
      rules: [{ type: "minLength", value: 3 }],
      colSpan: 6,
    },
    {
      type: "field",
      name: "email",
      component: "input-type",
      label: "Email Address",
      placeholder: "name@domain.com",
      required: true,
      rules: [{ type: "email" }],
      props: { type: "email" },
      colSpan: 6,
    },
    {
      type: "field",
      name: "role",
      component: "select",
      label: "Engineering Role",
      required: true,
      colSpan: 12,
      props: {
        options: [
          { value: "architect", label: "Frontend Architect" },
          { value: "senior-fe", label: "Senior Frontend Engineer" },
          { value: "fullstack", label: "Full-Stack Developer" },
        ],
      },
    },
    {
      type: "field",
      name: "agreeTerms",
      component: "checkbox",
      label: "Accept engineering governance terms",
      required: true,
      colSpan: 12,
    },
  ]);

  const [pgShowSubmit, setPgShowSubmit] = useState(true);
  const [pgSubmitLabel, setPgSubmitLabel] = useState("Save Configuration");
  const [pgShowCancel, setPgShowCancel] = useState(true);
  const [pgCancelLabel, setPgCancelLabel] = useState("Reset / Cancel");
  const [pgCustomButtons, setPgCustomButtons] = useState<CustomButtonConfig[]>([
    {
      id: "pg-draft",
      label: "Save Draft",
      handler: "saveDraft",
      icon: "info",
      variant: "secondary",
    },
  ]);

  const [pgInspectorOutput, setPgInspectorOutput] = useState<unknown>(null);

  const parsedPgInitialValues = useMemo(() => {
    try {
      const parsed = JSON.parse(pgInitialValuesText);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return null;
    }
  }, [pgInitialValuesText]);

  const parsedPgSubmitParam = useMemo(() => {
    try {
      const parsed = JSON.parse(pgSubmitParamText);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return null;
    }
  }, [pgSubmitParamText]);

  const pgButtonsConfig: FormButtonsConfig = useMemo(
    () => ({
      submit: pgShowSubmit ? { label: pgSubmitLabel || "Submit" } : false,
      cancel: pgShowCancel ? { label: pgCancelLabel || "Cancel" } : false,
    }),
    [pgShowSubmit, pgSubmitLabel, pgShowCancel, pgCancelLabel]
  );

  const pgSchema: FormSchema = useMemo(
    () => ({
      id: "interactive-playground-schema",
      layout: { columns: 12, gap: "md" },
      children: pgFields,
    }),
    [pgFields]
  );

  const [newFieldType, setNewFieldType] = useState<string>("input");
  const [newFieldName, setNewFieldName] = useState<string>("");
  const [newFieldLabel, setNewFieldLabel] = useState<string>("");

  const handleAddPlaygroundField = () => {
    const cleanName =
      newFieldName.trim() || `customField_${pgFields.length + 1}`;
    const cleanLabel =
      newFieldLabel.trim() || `Custom Field ${pgFields.length + 1}`;

    const baseNode: FieldSchemaNode = {
      type: "field",
      name: cleanName,
      component: newFieldType,
      label: cleanLabel,
      placeholder: `Enter ${cleanLabel.toLowerCase()}...`,
      colSpan: 6,
      ...(newFieldType === "select"
        ? {
            props: {
              options: [
                { value: "option-a", label: "Option A" },
                { value: "option-b", label: "Option B" },
              ],
            },
          }
        : {}),
      ...(newFieldType === "input-type" ? { props: { type: "email" } } : {}),
    };

    setPgFields((prev) => [...prev, baseNode]);
    setNewFieldName("");
    setNewFieldLabel("");
  };

  /* --------------------------------------------------------------------------
     Section 2, 3 & 4: JSON, JSX & Validation Output States
  -------------------------------------------------------------------------- */
  const [jsonModeOutput, setJsonModeOutput] = useState<unknown>(null);
  const [jsxModeOutput, setJsxModeOutput] = useState<unknown>(null);
  const [validationOutput, setValidationOutput] = useState<unknown>(null);

  /* --------------------------------------------------------------------------
     Section 5: Lifecycle Actions & Service Integration State
  -------------------------------------------------------------------------- */
  const [lifecycleLogs, setLifecycleLogs] = useState<
    Array<{
      step: string;
      detail: string;
      time: string;
      status?: "ok" | "aborted";
    }>
  >([]);
  const [lifecycleResponse, setLifecycleResponse] = useState<unknown>(null);

  const appendLifecycleLog = (
    step: string,
    detail: string,
    status: "ok" | "aborted" = "ok"
  ) => {
    setLifecycleLogs((prev) => [
      ...prev,
      {
        step,
        detail,
        time: new Date().toISOString().split("T")[1].replace("Z", ""),
        status,
      },
    ]);
  };

  const lifecycleServiceRegistry = useMemo(() => {
    const registry = new FormServiceRegistry();
    registry.register("organization.create", async (payload) => {
      const proceedSubmit = window.confirm(
        `Stage 2 — onSubmit / Service Dispatch ('organization.create'):\n\nSerialized payload to submit:\n${JSON.stringify(
          formatSerializedPayload(payload),
          null,
          2
        )}\n\nClick OK to dispatch to service, or Cancel to abort.`
      );
      if (!proceedSubmit) {
        appendLifecycleLog(
          "3. onSubmit Aborted by User",
          "User cancelled submission at the onSubmit confirmation prompt.",
          "aborted"
        );
        throw new Error("Submission cancelled by user at onSubmit stage.");
      }

      appendLifecycleLog(
        "3. onSubmit / Form.ServiceRegistry ('organization.create')",
        `Dispatched merged payload: ${JSON.stringify(
          formatSerializedPayload(payload)
        )}`
      );
      await new Promise((resolve) => setTimeout(resolve, 300));
      return {
        status: 201,
        organizationId: "ORG-2026-884",
        received: formatSerializedPayload(payload),
      };
    });
    registry.register("draft.archive", async (payload) => {
      appendLifecycleLog(
        "Custom Service Button ('draft.archive')",
        `Archived draft values: ${JSON.stringify(
          formatSerializedPayload(payload)
        )}`
      );
      return { archived: true };
    });
    return registry;
  }, []);

  /* --------------------------------------------------------------------------
     Section 6: Reactive Dependencies, Cascading & clearOnHide State
  -------------------------------------------------------------------------- */
  const [depCountry, setDepCountry] = useState<string>("de");
  const [depShowBilling, setDepShowBilling] = useState<boolean>(false);
  const [depOutput, setDepOutput] = useState<unknown>(null);

  /* --------------------------------------------------------------------------
     Section 7: Buttons & Responsive Viewport Preview State
  -------------------------------------------------------------------------- */
  const [viewportMode, setViewportMode] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [buttonsOutput, setButtonsOutput] = useState<unknown>(null);

  /* --------------------------------------------------------------------------
     Section 8: Component & Custom Extensibility Showcase State
  -------------------------------------------------------------------------- */
  const [galleryDisabled, setGalleryDisabled] = useState(false);
  const [galleryNoBorder, setGalleryNoBorder] = useState(false);
  const [galleryOutput, setGalleryOutput] = useState<unknown>(null);

  /* --------------------------------------------------------------------------
     All Registered Validators from Form.validationRegistry
  -------------------------------------------------------------------------- */
  const registeredValidators = useMemo(
    () => validationRegistry.getAll(),
    []
  );

  /* --------------------------------------------------------------------------
     Editor Launchers (All Tabs Render Live Edits Dynamically via TSX Parser)
  -------------------------------------------------------------------------- */
  const handleOpenPlaygroundEditor = () => {
    const jsxCode = generateJsxFromConfig(
      pgFormProps,
      parsedPgInitialValues ?? {},
      parsedPgSubmitParam ?? {},
      pgFields,
      pgButtonsConfig,
      pgCustomButtons
    );

    const schemaModeJsxCode = generateSchemaModeJsxFromConfig(
      pgFormProps,
      parsedPgInitialValues ?? {},
      parsedPgSubmitParam ?? {},
      pgSchema,
      pgButtonsConfig,
      pgCustomButtons
    );

    const handlers = {
      buttonHandlers: {
        saveDraft: (values: unknown) =>
          setPgInspectorOutput({
            event: "customButton:saveDraft",
            values: formatSerializedPayload(values),
          }),
      },
      onCancel: () => setPgInspectorOutput({ action: "cancel" }),
      onSubmit: (payload: unknown) =>
        setPgInspectorOutput({
          action: "submit",
          payload: formatSerializedPayload(payload),
        }),
    };

    openEditor(
      "Interactive Playground — Live Code Editor",
      "Edit FORM_FIELDS, FORM_SCHEMA, or <Form> props on the left to update the live preview on the right.",
      [
        {
          id: "jsx",
          label: "Code-First JSX (<Form>)",
          language: "TSX",
          initialCode: jsxCode,
          renderPreview: (code) => renderLiveFormFromTsx(code, handlers),
        },
        {
          id: "schema-jsx",
          label: "Schema Mode (<Form schema={FORM_SCHEMA} />)",
          language: "TSX",
          initialCode: schemaModeJsxCode,
          renderPreview: (code) => renderLiveFormFromTsx(code, handlers),
        },
      ],
      "jsx"
    );
  };

  const handleOpenJsonModeEditor = () => {
    openEditor(
      "Metadata Schema Mode — Live Code Editor",
      "Edit ONBOARDING_SCHEMA or <Form> props on the left to update the live form.",
      [
        {
          id: "schema-component",
          label: "OrganizationOnboardingForm.tsx",
          language: "TSX",
          initialCode: JSON_MODE_COMPONENT_SOURCE,
          renderPreview: (code) =>
            renderLiveFormFromTsx(code, {
              onCancel: () => setJsonModeOutput({ action: "cancelled" }),
              onSubmit: (payload) =>
                setJsonModeOutput(formatSerializedPayload(payload)),
            }),
        },
      ],
      "schema-component"
    );
  };

  const handleOpenJsxModeEditor = () => {
    openEditor(
      "Code-First JSX Mode — Live Code Editor",
      "Edit PROFILE_FIELDS or <Form> props directly in JSX.",
      [
        {
          id: "jsx-source",
          label: "UserProfileForm.tsx",
          language: "TSX",
          initialCode: JSX_MODE_SOURCE,
          renderPreview: (code) =>
            renderLiveFormFromTsx(code, {
              onCancel: () => setJsxModeOutput({ action: "cancel" }),
              onSubmit: (payload) =>
                setJsxModeOutput(formatSerializedPayload(payload)),
            }),
        },
      ],
      "jsx-source"
    );
  };

  const handleOpenValidationEditor = () => {
    openEditor(
      "Validation Rules Showcase — Live Code Editor",
      "Edit VALIDATION_RULES_SCHEMA or validationMode to test validators live.",
      [
        {
          id: "validation-component",
          label: "ValidationShowcaseForm.tsx",
          language: "TSX",
          initialCode: VALIDATION_COMPONENT_SOURCE,
          renderPreview: (code) =>
            renderLiveFormFromTsx(code, {
              onSubmit: (payload) =>
                setValidationOutput(formatSerializedPayload(payload)),
            }),
        },
      ],
      "validation-component"
    );
  };

  const handleOpenLifecycleEditor = () => {
    openEditor(
      "Lifecycle Hooks & Service Integration — Live Code Editor",
      "Edit LIFECYCLE_FIELDS or <Form> service props to test lifecycle behavior.",
      [
        {
          id: "lifecycle-component",
          label: "LifecycleServiceForm.tsx",
          language: "TSX",
          initialCode: LIFECYCLE_COMPONENT_SOURCE,
          renderPreview: (code) =>
            renderLiveFormFromTsx(code, {
              serviceRegistry: lifecycleServiceRegistry,
              beforeSubmit: async (values) => {
                const trimmed = String(values.workspaceName ?? "").trim();
                return {
                  ...values,
                  workspaceName: trimmed,
                  normalizedSlug: trimmed.toLowerCase().replace(/\s+/g, "-"),
                };
              },
              onSubmitSuccess: (response) => setLifecycleResponse(response),
            }),
        },
      ],
      "lifecycle-component"
    );
  };

  const handleOpenDependenciesEditor = () => {
    openEditor(
      "Reactive Dependencies & clearOnHide — Live Code Editor",
      "Edit DEPENDENCIES_FIELDS or <Form> props to inspect active form values.",
      [
        {
          id: "dependencies-component",
          label: "DependenciesShowcaseForm.tsx",
          language: "TSX",
          initialCode: DEPENDENCIES_COMPONENT_SOURCE,
          renderPreview: (code) =>
            renderLiveFormFromTsx(code, {
              onSubmit: (payload) =>
                setDepOutput(formatSerializedPayload(payload)),
            }),
        },
      ],
      "dependencies-component"
    );
  };

  const handleOpenButtonsEditor = () => {
    openEditor(
      "Action Buttons & Sticky Mobile Behavior — Live Code Editor",
      "Edit ORDER_FIELDS or <Form> button props in JSX.",
      [
        {
          id: "buttons-component",
          label: "ActionButtonsForm.tsx",
          language: "TSX",
          initialCode: BUTTONS_COMPONENT_SOURCE,
          renderPreview: (code) =>
            renderLiveFormFromTsx(code, {
              buttonHandlers: {
                previewQuote: (values) =>
                  setButtonsOutput({
                    action: "custom:previewQuote",
                    values: formatSerializedPayload(values),
                  }),
              },
              onCancel: () => setButtonsOutput({ action: "public:cancel" }),
              onSubmit: async (payload) => {
                await new Promise((r) => setTimeout(r, 900));
                setButtonsOutput({
                  action: "public:submit",
                  payload: formatSerializedPayload(payload),
                });
              },
            }),
        },
      ],
      "buttons-component"
    );
  };

  const handleOpenGalleryEditor = () => {
    openEditor(
      "Component Gallery — Live Code Editor",
      "Edit GALLERY_FIELDS or initialValues in JSX to observe live rendering.",
      [
        {
          id: "gallery-component",
          label: "ComponentGalleryForm.tsx",
          language: "TSX",
          initialCode: COMPONENT_GALLERY_SOURCE,
          renderPreview: (code) =>
            renderLiveFormFromTsx(code, {
              onSubmit: (payload) =>
                setGalleryOutput(formatSerializedPayload(payload)),
            }),
        },
      ],
      "gallery-component"
    );
  };

  return (
    <div className="playground-stack">
      <div className="playground-section__header">
        <Typography variant="h2">Form Engine & Generator</Typography>
        <Typography variant="body">
          Unified <code>&lt;Form /&gt;</code> architecture supporting both metadata
          schemas and code-first JSX, encapsulated validation rules, reactive
          dependency graphs, and engine-managed action buttons.
        </Typography>
      </div>

      <CollapseGroup
        activeIds={activeSections}
        onChange={setActiveSections}
        multiple
      >
        {/* ====================================================================
            1. INTERACTIVE FORM PLAYGROUND & CONFIGURATOR
        ==================================================================== */}
        <Collapse
          id="demo-playground"
          title="1. Interactive Form Playground & Configurator"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Configure all <code>Form</code> properties, define{" "}
              <code>initialValues</code>, add or customize fields, and manage
              action buttons in real time.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenPlaygroundEditor}
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div className="ff-fg-builder-split">
            {/* Left Configurator Panel */}
            <div className="ff-fg-panel">
              <div className="ff-fg-subtabs" role="tablist">
                <Button
                  size="xs"
                  variant={builderTab === "fields" ? "primary" : "ghost"}
                  onClick={() => setBuilderTab("fields")}
                >
                  Fields ({pgFields.length})
                </Button>
                <Button
                  size="xs"
                  variant={builderTab === "form-props" ? "primary" : "ghost"}
                  onClick={() => setBuilderTab("form-props")}
                >
                  Form Props
                </Button>
                <Button
                  size="xs"
                  variant={
                    builderTab === "initial-values" ? "primary" : "ghost"
                  }
                  onClick={() => setBuilderTab("initial-values")}
                >
                  Initial Values
                </Button>
                <Button
                  size="xs"
                  variant={builderTab === "buttons" ? "primary" : "ghost"}
                  onClick={() => setBuilderTab("buttons")}
                >
                  Buttons
                </Button>
              </div>

              {/* Tab 1: Dynamic Field Builder */}
              {builderTab === "fields" && (
                <div
                  id="playground-fields-config"
                  className="ff-fg-fields-grid"
                >
                  <div className="ff-fg-field-item ff-fg-field-item--full">
                    <span className="ff-fg-control-label">
                      Add New Form Field
                    </span>
                    <div className="ff-fg-control-grid">
                      <Select
                        label="Component"
                        value={newFieldType}
                        onChange={setNewFieldType}
                        options={[
                          { value: "input", label: "input" },
                          { value: "input-type", label: "input-type (email)" },
                          { value: "select", label: "select" },
                          { value: "textarea", label: "textarea" },
                          { value: "checkbox", label: "checkbox" },
                          { value: "switch", label: "switch" },
                        ]}
                      />

                      <Input
                        label="Field Name"
                        placeholder="e.g. department"
                        value={newFieldName}
                        onChange={(e) => setNewFieldName(e.target.value)}
                      />

                      <Input
                        label="Label"
                        placeholder="e.g. Department"
                        value={newFieldLabel}
                        onChange={(e) => setNewFieldLabel(e.target.value)}
                      />

                      <div className="ff-fg-control-item">
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={handleAddPlaygroundField}
                        >
                          + Add Field
                        </Button>
                      </div>
                    </div>
                  </div>

                  {pgFields.map((field, idx) => (
                    <div key={field.name} className="ff-fg-field-item">
                      <div className="ff-fg-field-item__header">
                        <div className="ff-fg-field-item__meta">
                          <span className="ff-fg-pill">{field.component}</span>
                          <span className="ff-fg-pill ff-fg-pill--neutral">
                            {field.name}
                          </span>
                        </div>
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() =>
                            setPgFields((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                        >
                          Remove
                        </Button>
                      </div>

                      <div className="ff-fg-control-grid">
                        <Input
                          label="Label"
                          value={field.label ?? ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            setPgFields((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, label: val } : item
                              )
                            );
                          }}
                        />

                        <Select
                          label="ColSpan (1–12)"
                          value={String(
                            typeof field.colSpan === "number"
                              ? field.colSpan
                              : 12
                          )}
                          onChange={(val) => {
                            const span = Number(val) as 4 | 6 | 8 | 12;
                            setPgFields((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, colSpan: span } : item
                              )
                            );
                          }}
                          options={[
                            { value: "4", label: "4 Cols (1/3)" },
                            { value: "6", label: "6 Cols (1/2)" },
                            { value: "8", label: "8 Cols (2/3)" },
                            { value: "12", label: "12 Cols (Full)" },
                          ]}
                        />

                        <Select
                          label="Validation Rule"
                          value={field.rules?.[0]?.type ?? ""}
                          onChange={(val) => {
                            const ruleType = val as ValidationRuleType | "";
                            const nextRules: ValidationRule[] = ruleType
                              ? [
                                  {
                                    type: ruleType,
                                    ...(ruleType === "minLength"
                                      ? { value: 3 }
                                      : {}),
                                  },
                                ]
                              : [];
                            setPgFields((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, rules: nextRules }
                                  : item
                              )
                            );
                          }}
                          options={[
                            { value: "", label: "None" },
                            { value: "email", label: "email" },
                            { value: "minLength", label: "minLength (3)" },
                            { value: "numeric", label: "numeric" },
                            { value: "alpha", label: "alpha" },
                            { value: "alphaNumeric", label: "alphaNumeric" },
                          ]}
                        />

                        <div className="ff-fg-control-item ff-fg-control-item--center">
                          <Checkbox
                            label="Required"
                            checked={Boolean(field.required)}
                            onChange={(checked) => {
                              setPgFields((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? { ...item, required: checked }
                                    : item
                                )
                              );
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab 2: Form-Level API Properties */}
              {builderTab === "form-props" && (
                <div id="playground-form-props" className="ff-fg-field-list">
                  <div className="ff-fg-control-grid">
                    <Select
                      label="validationMode"
                      value={pgFormProps.validationMode}
                      onChange={(val) =>
                        setPgFormProps((p) => ({
                          ...p,
                          validationMode: val as "onBlur" | "onChange",
                        }))
                      }
                      options={[
                        { value: "onBlur", label: "onBlur (default)" },
                        { value: "onChange", label: "onChange" },
                      ]}
                    />

                    <Select
                      label="serializationMode"
                      value={pgFormProps.serializationMode}
                      onChange={(val) =>
                        setPgFormProps((p) => ({
                          ...p,
                          serializationMode: val as SerializationMode,
                        }))
                      }
                      options={[
                        { value: "auto", label: "auto (JSON / FormData)" },
                        { value: "json", label: "json" },
                        { value: "formData", label: "formData" },
                      ]}
                    />

                    <Select
                      label="stickyButtons"
                      value={String(pgFormProps.stickyButtons)}
                      onChange={(v) =>
                        setPgFormProps((p) => ({
                          ...p,
                          stickyButtons:
                            v === "true"
                              ? true
                              : v === "false"
                              ? false
                              : "mobile",
                        }))
                      }
                      options={[
                        { value: "mobile", label: '"mobile" (default)' },
                        { value: "true", label: "true (always fixed)" },
                        { value: "false", label: "false (inline flow)" },
                      ]}
                    />

                    <Input
                      label="submitService"
                      placeholder="Optional service key"
                      value={pgFormProps.submitService}
                      onChange={(e) =>
                        setPgFormProps((p) => ({
                          ...p,
                          submitService: e.target.value,
                        }))
                      }
                    />
                  </div>

                  <Checkbox
                    label="clearOnHide (Purge hidden field values on falling edge)"
                    checked={pgFormProps.clearOnHide}
                    onChange={(checked) =>
                      setPgFormProps((p) => ({
                        ...p,
                        clearOnHide: checked,
                      }))
                    }
                  />

                  <Checkbox
                    label="enableReinitialize (Reset form when initialValues changes)"
                    checked={pgFormProps.enableReinitialize}
                    onChange={(checked) =>
                      setPgFormProps((p) => ({
                        ...p,
                        enableReinitialize: checked,
                      }))
                    }
                  />

                  <Checkbox
                    label="disabled (Disable entire fieldset and action bar)"
                    checked={pgFormProps.disabled}
                    onChange={(checked) =>
                      setPgFormProps((p) => ({
                        ...p,
                        disabled: checked,
                      }))
                    }
                  />

                  <Textarea
                    label="submitParam (External Context Overrides JSON)"
                    rows={4}
                    value={pgSubmitParamText}
                    onChange={(e) => setPgSubmitParamText(e.target.value)}
                    error={
                      parsedPgSubmitParam === null
                        ? "Invalid JSON in submitParam"
                        : undefined
                    }
                  />
                </div>
              )}

              {/* Tab 3: Dedicated Initial Values Editor */}
              {builderTab === "initial-values" && (
                <div
                  id="playground-initial-values"
                  className="ff-fg-field-list"
                >
                  <p className="ff-fg-panel__subtext">
                    Define <code>initialValues</code> passed to{" "}
                    <code>&lt;Form initialValues=&#123;...&#125; /&gt;</code>.
                    When <code>enableReinitialize</code> is enabled, changes
                    here immediately re-seed the store.
                  </p>
                  <Textarea
                    label="initialValues JSON"
                    rows={7}
                    value={pgInitialValuesText}
                    onChange={(e) => setPgInitialValuesText(e.target.value)}
                    error={
                      parsedPgInitialValues === null
                        ? "Invalid JSON object in initialValues"
                        : undefined
                    }
                  />
                </div>
              )}

              {/* Tab 4: Action Buttons Configurator */}
              {builderTab === "buttons" && (
                <div id="playground-buttons-config" className="ff-fg-field-list">
                  <div className="ff-fg-field-item">
                    <Checkbox
                      label="Include Public Submit Button"
                      checked={pgShowSubmit}
                      onChange={setPgShowSubmit}
                    />
                    {pgShowSubmit && (
                      <Input
                        label="Submit Button Label"
                        value={pgSubmitLabel}
                        onChange={(e) => setPgSubmitLabel(e.target.value)}
                      />
                    )}
                  </div>

                  <div className="ff-fg-field-item">
                    <Checkbox
                      label="Include Public Cancel Button"
                      checked={pgShowCancel}
                      onChange={setPgShowCancel}
                    />
                    {pgShowCancel && (
                      <Input
                        label="Cancel Button Label"
                        value={pgCancelLabel}
                        onChange={(e) => setPgCancelLabel(e.target.value)}
                      />
                    )}
                  </div>

                  <div className="ff-fg-field-item">
                    <div className="ff-fg-field-item__header">
                      <span className="ff-fg-control-label">
                        Custom Buttons ({pgCustomButtons.length})
                      </span>
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() =>
                          setPgCustomButtons((prev) => [
                            ...prev,
                            {
                              id: `custom-${Date.now()}`,
                              label: `Action ${prev.length + 1}`,
                              handler: "saveDraft",
                              icon: "check",
                              variant: "ghost",
                            },
                          ])
                        }
                      >
                        + Add Custom Button
                      </Button>
                    </div>

                    {pgCustomButtons.map((btn, idx) => (
                      <div key={btn.id ?? idx} className="ff-fg-control-grid">
                        <Input
                          value={btn.label}
                          placeholder="Button Label"
                          onChange={(e) => {
                            const val = e.target.value;
                            setPgCustomButtons((prev) =>
                              prev.map((b, i) =>
                                i === idx ? { ...b, label: val } : b
                              )
                            );
                          }}
                        />
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() =>
                            setPgCustomButtons((prev) =>
                              prev.filter((_, i) => i !== idx)
                            )
                          }
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Live Rendered Preview & Payload Inspector */}
            <div className="ff-fg-builder-right">
              <div className="ff-fg-card">
                <Form
                  schema={pgSchema}
                  initialValues={parsedPgInitialValues ?? {}}
                  validationMode={pgFormProps.validationMode}
                  clearOnHide={pgFormProps.clearOnHide}
                  enableReinitialize={pgFormProps.enableReinitialize}
                  disabled={pgFormProps.disabled}
                  serializationMode={pgFormProps.serializationMode}
                  stickyButtons={pgFormProps.stickyButtons}
                  submitService={pgFormProps.submitService || undefined}
                  submitParam={parsedPgSubmitParam ?? undefined}
                  buttons={pgButtonsConfig}
                  customButtons={pgCustomButtons}
                  buttonHandlers={{
                    saveDraft: (values) =>
                      setPgInspectorOutput({
                        event: "customButton:saveDraft",
                        values: formatSerializedPayload(values),
                      }),
                  }}
                  onCancel={() =>
                    setPgInspectorOutput({
                      event: "publicButton:cancel",
                      timestamp: new Date().toISOString(),
                    })
                  }
                  onSubmit={async (payload) => {
                    await new Promise((r) => setTimeout(r, 400));
                    setPgInspectorOutput({
                      event: "onSubmit",
                      timestamp: new Date().toISOString(),
                      payload: formatSerializedPayload(payload),
                    });
                  }}
                />
              </div>

              <div className="ff-fg-panel">
                <h4 className="ff-fg-panel__title">
                  Playground Action & Payload Output
                </h4>
                {pgInspectorOutput !== null ? (
                  <pre className="ff-fg-code-output">
                    {JSON.stringify(pgInspectorOutput, null, 2)}
                  </pre>
                ) : (
                  <div className="ff-fg-empty-box">
                    Interact with the form above and click Submit, Cancel, or a
                    custom button to inspect the serialized output.
                  </div>
                )}
              </div>
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            2. METADATA SCHEMA (JSON) MODE
        ==================================================================== */}
        <Collapse id="demo-json-mode" title="2. Metadata Schema (JSON) Mode">
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Pass a declarative schema object to{" "}
              <code>&lt;Form schema=&#123;...&#125; /&gt;</code>. The engine
              compiles container layouts, sections, cascading option rules, and
              connected controls automatically.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenJsonModeEditor}
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                schema={JSON_MODE_SCHEMA}
                initialValues={{
                  organizationName: "FlowForge GmbH",
                  country: "de",
                }}
                buttons={{
                  submit: { label: "Register Organization" },
                  cancel: true,
                }}
                onCancel={() => setJsonModeOutput({ action: "cancelled" })}
                onSubmit={async (payload) => {
                  await new Promise((r) => setTimeout(r, 400));
                  setJsonModeOutput(formatSerializedPayload(payload));
                }}
              />
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">JSON Schema Output</h4>
              <p className="ff-fg-panel__subtext">
                Click <strong>View Code in Editor</strong> to inspect and edit{" "}
                <code>ONBOARDING_SCHEMA</code> and{" "}
                <code>&lt;Form schema=&#123;ONBOARDING_SCHEMA&#125; /&gt;</code>{" "}
                live.
              </p>
              {jsonModeOutput !== null ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(jsonModeOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Complete required fields and submit to inspect the JSON
                  payload.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            3. CODE-FIRST JSX MODE
        ==================================================================== */}
        <Collapse id="demo-jsx-mode" title="3. Code-First JSX Mode">
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Compose connected FlowForge controls (<code>&lt;Form.Input /&gt;</code>,{" "}
              <code>&lt;Form.Select /&gt;</code>, <code>&lt;Form.Switch /&gt;</code>,{" "}
              <code>&lt;Form.Textarea /&gt;</code>) directly inside{" "}
              <code>&lt;Form&gt;</code> and <code>&lt;Layout&gt;</code> without
              intermediate field wrappers.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenJsxModeEditor}
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                initialValues={{
                  fullName: "Alex Mercer",
                  country: "de",
                  notifyTeam: true,
                }}
                submitParam={{ source: "jsx-showcase" }}
                buttons={{
                  submit: { label: "Save Profile" },
                  cancel: true,
                }}
                onCancel={() => setJsxModeOutput({ action: "cancelled" })}
                onSubmit={async (payload) => {
                  await new Promise((r) => setTimeout(r, 400));
                  setJsxModeOutput(formatSerializedPayload(payload));
                }}
              >
                <Layout columns={12} gap="md">
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <FormInput
                      name="fullName"
                      label="Full Name"
                      placeholder="Enter full name"
                      required
                      rules={[{ type: "minLength", value: 3 }]}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <FormInputType
                      type="email"
                      name="email"
                      label="Work Email"
                      placeholder="alex@company.com"
                      required
                      rules={[{ type: "email" }]}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <FormSelect
                      name="country"
                      label="Country"
                      required
                      options={[
                        { value: "de", label: "Germany" },
                        { value: "us", label: "United States" },
                      ]}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <FormSwitch name="notifyTeam" label="Notify Team on Save" />
                  </Layout.Item>

                  <Layout.Item colSpan={12}>
                    <FormTextarea
                      name="notes"
                      label="Notes"
                      rows={2}
                      placeholder="Optional notes..."
                    />
                  </Layout.Item>
                </Layout>
              </Form>
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Code-First JSX Output</h4>
              <p className="ff-fg-panel__subtext">
                Click <strong>View Code in Editor</strong> to edit{" "}
                <code>PROFILE_FIELDS</code>, labels, spans, or initialValues
                live.
              </p>
              {jsxModeOutput !== null ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(jsxModeOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Enter a valid email address and submit to inspect the merged
                  payload.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            4. VALIDATION SHOWCASE & COMPLETE VALIDATOR REGISTRY
        ==================================================================== */}
        <Collapse
          id="demo-validation"
          title="4. Validation Showcase & Supported Validators"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Zero validation duplication: all rules execute through{" "}
              <code>Form.validationRegistry</code>. Test the live validation form
              first, or browse all{" "}
              <strong>{registeredValidators.length} registered validators</strong>{" "}
              below.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenValidationEditor}
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div id="validation-essential-form" className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                schema={VALIDATION_SCHEMA}
                validationMode="onChange"
                buttons={{ submit: { label: "Verify & Submit" } }}
                onSubmit={(payload) =>
                  setValidationOutput(formatSerializedPayload(payload))
                }
              />
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Validation Behavior</h4>
              <p className="ff-fg-panel__subtext">
                The Submit button remains disabled until every required, email,
                numeric range, and password rule passes. Open{" "}
                <strong>View Code in Editor</strong> to edit{" "}
                <code>VALIDATION_RULES_SCHEMA</code> or{" "}
                <code>validationMode</code> live.
              </p>
              {validationOutput !== null ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(validationOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  All rules must pass before submission unlocks.
                </div>
              )}
            </div>
          </div>

          <h4 className="ff-fg-validator-heading">
            Supported Validators ({registeredValidators.length} Registered in{" "}
            <code>Form.validationRegistry</code>)
          </h4>

          <div
            id="validation-supported-list"
            className="ff-fg-validator-catalog"
          >
            {registeredValidators.map((ruleDef) => (
              <div key={ruleDef.type} className="ff-fg-validator-card">
                <div className="ff-fg-validator-card__header">
                  <span className="ff-fg-validator-card__name">
                    {ruleDef.type}
                  </span>
                  {ruleDef.requiresValue && (
                    <span className="ff-fg-pill ff-fg-pill--neutral">
                      value
                    </span>
                  )}
                </div>
                <p className="ff-fg-validator-card__desc">
                  {ruleDef.description}
                </p>
              </div>
            ))}
          </div>
        </Collapse>

        {/* ====================================================================
            5. FORM ACTIONS, LIFECYCLE HOOKS & SERVICE INTEGRATION
        ==================================================================== */}
        <Collapse
          id="demo-lifecycle"
          title="5. Form Actions, Lifecycle Hooks & Service Integration"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Demonstrates the deterministic execution order with interactive
              stage confirmation alerts: <code>1. validateForm</code> &rarr;{" "}
              <code>2. beforeSubmit</code> &rarr;{" "}
              <code>3. onSubmit / Form.ServiceRegistry</code> &rarr;{" "}
              <code>4. onSubmitSuccess</code>. Cancelling at{" "}
              <code>beforeSubmit</code> halts the submission pipeline.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenLifecycleEditor}
              >
                View Code in Editor
              </Button>
              <Button
                size="xs"
                variant="ghost"
                onClick={() => {
                  setLifecycleLogs([]);
                  setLifecycleResponse(null);
                }}
              >
                Clear Log
              </Button>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                initialValues={{
                  workspaceName: "  flowforge-enterprise  ",
                  planTier: "enterprise",
                }}
                submitService="organization.create"
                submitParam={{ region: "eu-central-1", apiVersion: "v2" }}
                serviceRegistry={lifecycleServiceRegistry}
                buttons={{
                  submit: { label: "Dispatch to Service" },
                  cancel: true,
                }}
                customButtons={[
                  {
                    id: "archive-draft",
                    label: "Archive Draft (Service)",
                    handler: "draft.archive",
                    icon: "info",
                    variant: "secondary",
                  },
                ]}
                beforeSubmit={async (values) => {
                  const trimmed = String(values.workspaceName ?? "").trim();
                  const transformed = {
                    ...values,
                    workspaceName: trimmed,
                    normalizedSlug: trimmed.toLowerCase().replace(/\s+/g, "-"),
                  };

                  const proceedBeforeSubmit = window.confirm(
                    `Stage 1 — beforeSubmit Hook:\n\nTransformed form data:\n${JSON.stringify(
                      transformed,
                      null,
                      2
                    )}\n\nClick OK to proceed to onSubmit, or Cancel to stop submission.`
                  );

                  if (!proceedBeforeSubmit) {
                    appendLifecycleLog(
                      "2. beforeSubmit Cancelled by User",
                      "User cancelled at beforeSubmit — submission stopped before onSubmit.",
                      "aborted"
                    );
                    throw new Error(
                      "Submission stopped by user at beforeSubmit."
                    );
                  }

                  appendLifecycleLog(
                    "2. beforeSubmit Hook (Confirmed)",
                    `Transformed raw values -> ${JSON.stringify(transformed)}`
                  );
                  return transformed;
                }}
                onSubmitSuccess={(response) => {
                  window.alert(
                    `Stage 3 — onSubmitSuccess Callback:\n\nSubmission completed successfully! Service response:\n${JSON.stringify(
                      response,
                      null,
                      2
                    )}`
                  );
                  appendLifecycleLog(
                    "4. onSubmitSuccess Callback (Confirmed)",
                    "Service resolved with HTTP 201."
                  );
                  setLifecycleResponse(response);
                }}
                onSubmitError={(err) => {
                  appendLifecycleLog(
                    "Submission Halted",
                    err instanceof Error ? err.message : String(err),
                    "aborted"
                  );
                }}
                onCancel={() => {
                  appendLifecycleLog(
                    "Cancel Action",
                    "User triggered onCancel handler."
                  );
                }}
              >
                <Layout columns={12} gap="md">
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <FormInput
                      name="workspaceName"
                      label="Workspace Name (Auto-trimmed in beforeSubmit)"
                      required
                    />
                  </Layout.Item>
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <FormSelect
                      name="planTier"
                      label="Subscription Tier"
                      options={[
                        { value: "starter", label: "Starter" },
                        { value: "enterprise", label: "Enterprise" },
                      ]}
                    />
                  </Layout.Item>
                </Layout>
              </Form>
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Execution Order Timeline</h4>
              {lifecycleLogs.length > 0 ? (
                <div className="ff-fg-timeline">
                  {lifecycleLogs.map((entry, idx) => (
                    <div
                      key={idx}
                      className={clsx(
                        "ff-fg-timeline__step",
                        entry.status === "aborted" &&
                          "ff-fg-timeline__step--aborted"
                      )}
                    >
                      <div className="ff-fg-timeline__step-head">
                        <span>{entry.step}</span>
                        <span className="ff-fg-timeline__step-time">
                          {entry.time}
                        </span>
                      </div>
                      <p className="ff-fg-panel__subtext">{entry.detail}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="ff-fg-empty-box">
                  Click <strong>Dispatch to Service</strong> to step through
                  each lifecycle stage with confirmation alerts.
                </div>
              )}

              {lifecycleResponse !== null && (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(lifecycleResponse, null, 2)}
                </pre>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            6. REACTIVE DEPENDENCIES, CASCADING & CLEAR-ON-HIDE
        ==================================================================== */}
        <Collapse
          id="demo-dependencies"
          title="6. Reactive Dependencies, Cascading & clearOnHide"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Compare logical visibility purging (<code>clearOnHide</code>) with
              spatial <code>&lt;Collapse&gt;</code> drawers, which preserve
              field values when folded.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenDependenciesEditor}
              >
                View Code in Editor
              </Button>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-card">
              <Form
                clearOnHide={true}
                initialValues={{
                  country: "de",
                  vatNumber: "DE99887766",
                  internalMemo: "Preserved even when Collapse drawer closes",
                }}
                buttons={{ submit: { label: "Inspect Active Values" } }}
                onSubmit={(payload) =>
                  setDepOutput(formatSerializedPayload(payload))
                }
              >
                <Layout columns={12} gap="md">
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <FormSelect
                      name="country"
                      label="Country (Cascading Parent)"
                      options={[
                        { value: "de", label: "Germany (DE)" },
                        { value: "us", label: "United States (US)" },
                        { value: "uk", label: "United Kingdom (UK)" },
                      ]}
                      onChange={(val) => setDepCountry(val)}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <FormSelect
                      name="office"
                      label="Filtered Office (Dependent)"
                      options={DEPARTMENT_OPTIONS[depCountry] ?? []}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={12}>
                    <FormSwitch
                      name="includeBilling"
                      label="Show Conditional Billing Section"
                      onChange={setDepShowBilling}
                    />
                  </Layout.Item>

                  {depShowBilling && (
                    <Layout.Item colSpan={12}>
                      <FormInput
                        name="vatNumber"
                        label="VAT Registration ID (Logically Hidden When Off)"
                        placeholder="DE123456789"
                      />
                    </Layout.Item>
                  )}

                  <Layout.Item colSpan={12}>
                    <Collapse
                      id="dep-collapse-drawer"
                      title="Spatial Accordion Drawer (Never Triggers clearOnHide)"
                      defaultOpen
                    >
                      <FormInput
                        name="internalMemo"
                        label="Internal Memo"
                        helperText="Fold this drawer and submit—this value remains intact."
                      />
                    </Collapse>
                  </Layout.Item>
                </Layout>
              </Form>
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Submitted Payload State</h4>
              <p className="ff-fg-panel__subtext">
                Toggle <strong>Show Conditional Billing Section</strong> on,
                type a VAT ID, toggle it off, and submit to observe{" "}
                <code>clearOnHide</code> purging hidden field values.
              </p>
              {depOutput !== null ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(depOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Click <strong>Inspect Active Values</strong> to view the
                  resulting payload.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            7. BUTTONS & RESPONSIVE MOBILE VIEWPORT BEHAVIOR
        ==================================================================== */}
        <Collapse
          id="demo-buttons"
          title="7. Action Buttons & Responsive Mobile Behavior"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Managed action bar enforces validation-blocked submit states,
              loading spinners, public button overrides, custom buttons, and
              frozen bottom positioning while scrolling on mobile viewports.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenButtonsEditor}
              >
                View Code in Editor
              </Button>
              <Button
                size="xs"
                variant={viewportMode === "desktop" ? "primary" : "outline"}
                onClick={() => setViewportMode("desktop")}
              >
                Desktop View
              </Button>
              <Button
                size="xs"
                variant={viewportMode === "mobile" ? "primary" : "outline"}
                onClick={() => setViewportMode("mobile")}
              >
                Mobile View (375px Sticky)
              </Button>
            </div>
          </div>

          <div className="ff-fg-split">
            <div className="ff-fg-viewport-stage">
              <div
                className={clsx(
                  "ff-fg-viewport-frame",
                  viewportMode === "mobile" && "ff-fg-viewport-frame--mobile"
                )}
              >
                <Form
                  stickyButtons={viewportMode === "mobile" ? true : "mobile"}
                  buttons={{
                    submit: {
                      label: "Confirm Order",
                      loadingLabel: "Submitting...",
                      icon: "check",
                    },
                    cancel: {
                      label: "Discard",
                      icon: "close",
                    },
                  }}
                  customButtons={[
                    {
                      id: "preview-quote",
                      label: "Preview Quote",
                      handler: "previewQuote",
                      icon: "info",
                      variant: "secondary",
                    },
                  ]}
                  buttonHandlers={{
                    previewQuote: (values) =>
                      setButtonsOutput({
                        action: "custom:previewQuote",
                        values: formatSerializedPayload(values),
                      }),
                  }}
                  onCancel={() =>
                    setButtonsOutput({ action: "public:cancel" })
                  }
                  onSubmit={async (payload) => {
                    await new Promise((r) => setTimeout(r, 900));
                    setButtonsOutput({
                      action: "public:submit",
                      payload: formatSerializedPayload(payload),
                    });
                  }}
                >
                  <Layout columns={12} gap="md">
                    <Layout.Item colSpan={{ base: 12, md: 6 }}>
                      <FormInput
                        name="customerName"
                        label="Customer Name"
                        placeholder="Required to unlock Submit"
                        required
                      />
                    </Layout.Item>
                    <Layout.Item colSpan={{ base: 12, md: 6 }}>
                      <FormInput
                        name="poNumber"
                        label="Purchase Order #"
                        placeholder="PO-2026-01"
                      />
                    </Layout.Item>
                    <Layout.Item colSpan={{ base: 12, md: 6 }}>
                      <FormInputType
                        type="email"
                        name="billingEmail"
                        label="Billing Contact Email"
                        placeholder="billing@company.com"
                      />
                    </Layout.Item>
                    <Layout.Item colSpan={{ base: 12, md: 6 }}>
                      <FormSelect
                        name="shippingCountry"
                        label="Shipping Country"
                        options={[
                          { value: "de", label: "Germany" },
                          { value: "nl", label: "Netherlands" },
                          { value: "at", label: "Austria" },
                        ]}
                      />
                    </Layout.Item>
                    <Layout.Item colSpan={{ base: 12, md: 6 }}>
                      <FormInput
                        name="shippingCity"
                        label="Shipping City"
                        placeholder="Hamburg"
                      />
                    </Layout.Item>
                    <Layout.Item colSpan={{ base: 12, md: 6 }}>
                      <FormInput
                        name="postalCode"
                        label="Postal Code"
                        placeholder="20095"
                      />
                    </Layout.Item>
                    <Layout.Item colSpan={12}>
                      <FormTextarea
                        name="deliveryNotes"
                        label="Delivery Instructions"
                        rows={2}
                        placeholder="Dock hours, gate code, or handling notes..."
                      />
                    </Layout.Item>
                    <Layout.Item colSpan={12}>
                      <FormSwitch
                        name="expressShipping"
                        label="Priority Express Dispatch"
                      />
                    </Layout.Item>
                  </Layout>
                </Form>
              </div>
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Button Event Inspector</h4>
              <p className="ff-fg-panel__subtext">
                Switch to <strong>Mobile View (375px Sticky)</strong> and
                scroll inside the device frame—the action buttons remain frozen
                at the bottom while form fields scroll beneath them.
              </p>
              {buttonsOutput !== null ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(buttonsOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Click any button in the preview frame to inspect its event.
                </div>
              )}
            </div>
          </div>
        </Collapse>

        {/* ====================================================================
            8. COMPONENT & CUSTOM EXTENSIBILITY SHOWCASE
        ==================================================================== */}
        <Collapse
          id="demo-components"
          title="8. Component Gallery & Custom Field Extensibility"
        >
          <div className="ff-fg-section-toolbar">
            <p className="ff-fg-section-desc">
              Showcases all built-in connected controls alongside a custom{" "}
              <code>StarRating</code> widget connected via{" "}
              <code>Form.createConnectedField</code>.
            </p>
            <div className="ff-fg-row-actions">
              <Button
                variant="outline"
                size="sm"
                onClick={handleOpenGalleryEditor}
              >
                View Code in Editor
              </Button>
              <Checkbox
                label="Disabled"
                checked={galleryDisabled}
                onChange={setGalleryDisabled}
              />
              <Checkbox
                label="No Border"
                checked={galleryNoBorder}
                onChange={setGalleryNoBorder}
              />
            </div>
          </div>

          <div className="ff-fg-split">
            <div
              className={clsx(
                "ff-fg-card",
                galleryDisabled && "ff-fg-card--disabled"
              )}
            >
              <Form
                disabled={galleryDisabled}
                initialValues={{
                  textInput: "Standard Input",
                  searchInput: "FlowForge",
                  selectInput: "ts",
                  switchInput: true,
                  checkboxInput: true,
                  radioInput: true,
                  ratingScore: 4,
                  groupData: { city: "Hamburg", postalCode: "20095" },
                }}
                buttons={{ submit: { label: "Inspect All Controls" } }}
                onSubmit={(payload) =>
                  setGalleryOutput(formatSerializedPayload(payload))
                }
              >
                <Layout columns={12} gap="md">
                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <FormInput
                      name="textInput"
                      label="Input (Clearable)"
                      clearable
                      disabled={galleryDisabled}
                      noBorder={galleryNoBorder}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <FormInputType
                      type="search"
                      name="searchInput"
                      label="InputType (Search)"
                      disabled={galleryDisabled}
                      noBorder={galleryNoBorder}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <FormSelect
                      name="selectInput"
                      label="Select (Searchable)"
                      searchable
                      disabled={galleryDisabled}
                      noBorder={galleryNoBorder}
                      options={[
                        { value: "ts", label: "TypeScript 5" },
                        { value: "react", label: "React 19" },
                        { value: "vite", label: "Vite" },
                      ]}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 6 }}>
                    <ConnectedStarRating
                      name="ratingScore"
                      label="Custom Component (Form.createConnectedField)"
                      disabled={galleryDisabled}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={12}>
                    <FormTextarea
                      name="textareaInput"
                      label="Textarea (Auto-Resize)"
                      autoResize
                      rows={2}
                      disabled={galleryDisabled}
                      noBorder={galleryNoBorder}
                      placeholder="Grows automatically as you type..."
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 4 }}>
                    <FormCheckbox
                      name="checkboxInput"
                      label="Checkbox Control"
                      description="With helper description"
                      disabled={galleryDisabled}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 4 }}>
                    <FormSwitch
                      name="switchInput"
                      label="Switch Control"
                      description="Boolean toggle"
                      disabled={galleryDisabled}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={{ base: 12, md: 4 }}>
                    <FormRadio
                      name="radioInput"
                      label="Radio Control"
                      description="Single option"
                      disabled={galleryDisabled}
                    />
                  </Layout.Item>

                  <Layout.Item colSpan={12}>
                    <FormGroupInput
                      name="groupData"
                      label="GroupInput (Composite Object)"
                      disabled={galleryDisabled}
                      items={[
                        {
                          name: "city",
                          componentName: "Input",
                          label: "City",
                          placeholder: "Hamburg",
                        },
                        {
                          name: "postalCode",
                          componentName: "Input",
                          label: "Postal Code",
                          placeholder: "20095",
                        },
                      ]}
                    />
                  </Layout.Item>
                </Layout>
              </Form>
            </div>

            <div className="ff-fg-panel">
              <h4 className="ff-fg-panel__title">Component State Output</h4>
              <p className="ff-fg-panel__subtext">
                Demonstrates uniform value serialization across primitive
                inputs, booleans, composite <code>Form.GroupInput</code> objects,
                and custom <code>Form.createConnectedField</code> widgets.
              </p>
              {galleryOutput !== null ? (
                <pre className="ff-fg-code-output">
                  {JSON.stringify(galleryOutput, null, 2)}
                </pre>
              ) : (
                <div className="ff-fg-empty-box">
                  Click <strong>Inspect All Controls</strong> to view the
                  combined output.
                </div>
              )}
            </div>
          </div>
        </Collapse>
      </CollapseGroup>

      {/* Reusable Live Code Editor Window */}
      <LiveCodeEditor
        open={editorState.open}
        title={editorState.title}
        subtitle={editorState.subtitle}
        tabs={editorState.tabs}
        defaultTabId={editorState.defaultTabId}
        onClose={() => setEditorState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}