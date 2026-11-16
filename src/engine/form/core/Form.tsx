import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  type FormEvent,
} from "react";
import clsx from "clsx";
import { createFormStore } from "./FormStore";
import { FormProvider, useFormContext } from "./FormContext";
import { FormActionBar } from "./FormActionBar";
import { DependencyGraph } from "../dependencies/DependencyGraph";
import {
  formComponentRegistry,
  type FormComponentRegistry,
} from "../registries/FormComponentRegistry";
import { formServiceRegistry } from "../registries/FormServiceRegistry";
import { normalizeSchema } from "../schema/schemaNormalizer";
import { SchemaNodeRenderer } from "../schema/SchemaNodeRenderer";
import type { FormSchema } from "../schema/schemaTypes";
import { executeSubmitPipeline } from "../submission/submitPipeline";
import type { FormProps, FormStore, FormValues } from "./types";

function SchemaTreeBridge({
  schema,
  componentRegistry,
}: {
  schema: FormSchema;
  componentRegistry: FormComponentRegistry;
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
    <div className="ff-form-schema-body">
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

      <SchemaNodeRenderer
        node={{
          type: "layout",
          layout: rootLayout,
          children: schema.children,
        }}
        componentRegistry={componentRegistry}
        dependencyGraph={graphRef.current}
      />
    </div>
  );
}

export const Form = forwardRef<HTMLFormElement, FormProps<any>>(function Form<
  TValues extends FormValues = FormValues,
>(
  {
    schema,
    initialValues,
    validationSchema,
    validationMode = "onBlur",
    clearOnHide,
    enableReinitialize = false,
    disabled = false,

    onSubmit,
    submitService,
    submitParam,
    serializationMode,

    beforeSubmit,
    onSubmitSuccess,
    onSubmitError,
    onCancel,

    buttons,
    customButtons,
    buttonHandlers,
    stickyButtons = "mobile",
    actionBarClassName,

    serviceRegistry = formServiceRegistry,
    componentRegistry = formComponentRegistry,

    className,
    children,
    ...domProps
  }: FormProps<TValues>,
  ref: React.Ref<HTMLFormElement>
) {
  const normalizedSchema = useMemo(
    () => (schema ? normalizeSchema(schema, componentRegistry) : undefined),
    [schema, componentRegistry]
  );

  const effectiveClearOnHide =
    clearOnHide ?? normalizedSchema?.clearOnHide ?? true;
  const effectiveSubmitService =
    submitService ?? normalizedSchema?.submitService;
  const effectiveSubmitParam =
    submitParam ?? normalizedSchema?.submitParam;
  const effectiveSerializationMode =
    serializationMode ?? normalizedSchema?.serializationMode ?? "auto";

  const storeRef = useRef<FormStore<TValues> | null>(null);
  if (!storeRef.current) {
    storeRef.current = createFormStore<TValues>({
      initialValues,
      validationSchema,
      validationMode,
      clearOnHide: effectiveClearOnHide,
      enableReinitialize,
    });
  }

  const store = storeRef.current;

  useEffect(() => {
    if (enableReinitialize && initialValues) {
      store.reset(initialValues);
    }
  }, [enableReinitialize, initialValues, store]);

  const handleFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (disabled) return;

    await executeSubmitPipeline({
      store,
      submitFn: onSubmit,
      submitService: effectiveSubmitService,
      submitParam: effectiveSubmitParam,
      serializationMode: effectiveSerializationMode,
      beforeSubmit,
      onSubmitSuccess,
      onSubmitError,
      serviceRegistry,
    });
  };

  return (
    <FormProvider store={store}>
      <form
        {...domProps}
        ref={ref}
        noValidate
        className={clsx("ff-form", className)}
        onSubmit={handleFormSubmit}
      >
        <fieldset
          disabled={disabled}
          style={{ border: "none", padding: 0, margin: 0, minWidth: 0 }}
        >
          {normalizedSchema ? (
            <SchemaTreeBridge
              schema={normalizedSchema}
              componentRegistry={componentRegistry}
            />
          ) : (
            children
          )}

          <FormActionBar
            buttons={buttons}
            customButtons={customButtons}
            buttonHandlers={buttonHandlers}
            serviceRegistry={serviceRegistry}
            onCancel={onCancel}
            formDisabled={disabled}
            stickyButtons={stickyButtons}
            className={actionBarClassName}
          />
        </fieldset>
      </form>
    </FormProvider>
  );
});

Form.displayName = "Form";
export default Form;