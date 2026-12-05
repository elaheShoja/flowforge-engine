import { useCallback, useMemo, useState } from "react";
import type { Schema } from "@/engine/form";
import { JSON_MODE_SCHEMA } from "../schemas/demoSchemas";
import {
  buildDirectJsxCode,
  buildSchemaConsumerTsxCode,
  buildSchemaJsonCode,
  type FormPropDescriptor,
} from "./schemaCodeBuilder";
import {
  FormDirectJsxLivePreview,
  FormJsonLivePreview,
} from "./FormLivePreview";

export interface OpenFormDemoEditorParams {
  title: string;
  subtitle: string;
  schema: Schema;
  componentName: string;
  props: FormPropDescriptor[];
  initialValues?: Record<string, unknown>;
  disabled?: boolean;
  onPreviewSubmit?: (payload: unknown) => void;
}

interface EditorModalState {
  open: boolean;
  title: string;
  subtitle: string;
  schema: Schema;
  schemaTsxCode: string;
  directJsxCode: string;
  jsonCode: string;
  initialValues?: Record<string, unknown>;
  disabled?: boolean;
  onPreviewSubmit?: (payload: unknown) => void;
}

export function useFormDemoEditor() {
  const [state, setState] = useState<EditorModalState>({
    open: false,
    title: "Live Schema & Form Editor",
    subtitle: "",
    schema: JSON_MODE_SCHEMA,
    schemaTsxCode: "",
    directJsxCode: "",
    jsonCode: "",
  });

  const openEditor = useCallback((params: OpenFormDemoEditorParams) => {
    setState({
      open: true,
      title: params.title,
      subtitle: params.subtitle,
      schema: params.schema,
      schemaTsxCode: buildSchemaConsumerTsxCode({
        componentName: params.componentName,
        schema: params.schema,
        props: params.props,
      }),
      directJsxCode: buildDirectJsxCode({
        componentName: params.componentName,
        schema: params.schema,
        props: params.props,
      }),
      jsonCode: buildSchemaJsonCode(params.schema),
      initialValues: params.initialValues,
      disabled: params.disabled,
      onPreviewSubmit: params.onPreviewSubmit,
    });
  }, []);

  const closeEditor = useCallback(() => {
    setState((prev) => ({ ...prev, open: false }));
  }, []);

  const tabs = useMemo(
    () => [
      {
        id: "schema-json",
        label: "Schema (JSON)",
        language: "JSON",
        initialCode: state.jsonCode,
        renderPreview: (code: string) => (
          <FormJsonLivePreview
            rawJson={code}
            initialValues={state.initialValues}
            disabled={state.disabled}
            onSubmit={state.onPreviewSubmit}
          />
        ),
      },
      {
        id: "schema-tsx",
        label: "Schema Form (TSX)",
        language: "TSX",
        initialCode: state.schemaTsxCode,
        renderPreview: () => (
          <FormDirectJsxLivePreview
            schema={state.schema}
            initialValues={state.initialValues}
            disabled={state.disabled}
            onSubmit={state.onPreviewSubmit}
          />
        ),
      },
      {
        id: "direct-jsx",
        label: "Direct JSX (TSX)",
        language: "TSX",
        initialCode: state.directJsxCode,
        renderPreview: () => (
          <FormDirectJsxLivePreview
            schema={state.schema}
            initialValues={state.initialValues}
            disabled={state.disabled}
            onSubmit={state.onPreviewSubmit}
          />
        ),
      },
    ],
    [state]
  );

  return {
    isOpen: state.open,
    title: state.title,
    subtitle: state.subtitle,
    tabs,
    openEditor,
    closeEditor,
  };
}