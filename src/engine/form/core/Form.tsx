import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
  type FormEvent,
} from "react";
import clsx from "clsx";
import type { LayoutGap } from "@/engine/components";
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

import "./Form.css";

const GAP_VALUES: Record<Exclude<LayoutGap, number>, string> = {
  xs: "var(--space-xs)",
  sm: "var(--space-sm)",
  md: "var(--space-md)",
  lg: "var(--space-lg)",
  xl: "var(--space-xl)",
};

function resolveFormGap(gap: LayoutGap): string {
  if (typeof gap === "number") {
    return `${gap}px`;
  }
  return GAP_VALUES[gap] ?? GAP_VALUES.lg;
}

type FormFieldsetStyle = CSSProperties & {
  "--ff-form-gap"?: string;
};

function SchemaTreeBridge({
  schema,
  componentRegistry,
  defaultGap,
}: {
  schema: FormSchema;
  componentRegistry: FormComponentRegistry;
  defaultGap: LayoutGap;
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

  const rootLayout = {
    columns: 12 as const,
    gap: defaultGap,
    ...schema.layout,
  };

  return (
    <div className="ff-form-schema-body">
      {schema.title && (
        <h2 className="ff-typography--h3 ff-form-schema-body__title">
          {schema.title}
        </h2>
      )}
      {schema.description && (
        <p className="ff-typography--body ff-form-schema-body__description">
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
    gap = "lg",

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

  const fieldsetStyle: FormFieldsetStyle = {
    "--ff-form-gap": resolveFormGap(gap),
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
          className="ff-form__fields"
          style={fieldsetStyle}
        >
          {normalizedSchema ? (
            <SchemaTreeBridge
              schema={normalizedSchema}
              componentRegistry={componentRegistry}
              defaultGap={gap}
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