import { forwardRef, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Form } from "../core";
import { useFormContext } from "../core/FormContext";
import { DependencyGraph } from "../dependencies";
import {
  formComponentRegistry,
  type FormComponentRegistry,
} from "../registries/FormComponentRegistry";
import { formServiceRegistry } from "../registries/FormServiceRegistry";
import { normalizeSchema } from "./schemaNormalizer";
import { SchemaNodeRenderer } from "./SchemaNodeRenderer";
import type { FormSchema } from "./schemaTypes";
import type { FormProps, FormValues } from "../core/types";

export interface FormRendererProps<TValues extends FormValues = FormValues>
  extends Omit<FormProps<TValues>, "children"> {
  /**
   * The container-centric JSON/JS metadata schema.
   */
  schema: FormSchema;

  /**
   * Optional custom component registry instance.
   * Defaults to ambient FlowForge formComponentRegistry.
   */
  componentRegistry?: FormComponentRegistry;

  /**
   * Optional footer actions (e.g. submit/cancel buttons).
   */
  actions?: ReactNode;
}

function FormRendererContent({
  schema,
  componentRegistry,
  actions,
}: {
  schema: FormSchema;
  componentRegistry: FormComponentRegistry;
  actions?: ReactNode;
}) {
  const store = useFormContext();
  const graphRef = useRef<DependencyGraph | null>(null);

  if (!graphRef.current) {
    graphRef.current = new DependencyGraph(store);
  }

  useEffect(() => {
    return () => {
      graphRef.current?.destroy();
      graphRef.current = null;
    };
  }, []);

  const rootLayout = schema.layout ?? { columns: 12, gap: "md" };

  return (
    <div className="ff-form-renderer">
      {schema.title && (
        <h2 className="ff-typography--h3" style={{ marginBottom: "0.5rem" }}>
          {schema.title}
        </h2>
      )}
      {schema.description && (
        <p className="ff-typography--body" style={{ marginBottom: "1.5rem" }}>
          {schema.description}
        </p>
      )}

      {/* Compile children via root Layout */}
      <SchemaNodeRenderer
        node={{
          type: "layout",
          layout: rootLayout,
          children: schema.children,
        }}
        componentRegistry={componentRegistry}
        dependencyGraph={graphRef.current}
      />

      {actions && (
        <div
          className="ff-form-renderer__actions"
          style={{ marginTop: "1.5rem" }}
        >
          {actions}
        </div>
      )}
    </div>
  );
}

export const FormRenderer = forwardRef<HTMLFormElement, FormRendererProps<any>>(
  function FormRenderer(
    {
      schema,
      componentRegistry = formComponentRegistry,
      serviceRegistry = formServiceRegistry,
      initialValues,
      actions,
      onSubmit,
      beforeSubmit,
      onSubmitSuccess,
      onSubmitError,
      ...formProps
    },
    ref
  ) {
    const normalizedSchema = useMemo(
      () => normalizeSchema(schema, componentRegistry),
      [schema, componentRegistry]
    );

    return (
      <Form
        {...formProps}
        ref={ref}
        initialValues={initialValues}
        submitService={schema.submitService ?? formProps.submitService}
        submitParam={schema.submitParam ?? formProps.submitParam}
        serializationMode={
          schema.serializationMode ?? formProps.serializationMode ?? "auto"
        }
        clearOnHide={schema.clearOnHide ?? formProps.clearOnHide ?? true}
        serviceRegistry={serviceRegistry}
        onSubmit={onSubmit}
        beforeSubmit={beforeSubmit}
        onSubmitSuccess={onSubmitSuccess}
        onSubmitError={onSubmitError}
      >
        <FormRendererContent
          schema={normalizedSchema}
          componentRegistry={componentRegistry}
          actions={actions}
        />
      </Form>
    );
  }
);

FormRenderer.displayName = "FormRenderer";
export default FormRenderer;