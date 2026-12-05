import {
  forwardRef,
  useEffect,
  useId,
  useMemo,
  useRef,
  type CSSProperties,
  type FormEvent,
} from "react";
import clsx from "clsx";
import { Layout, type LayoutGap } from "@/engine/components";
import { createFormStore } from "./FormStore";
import { FormProvider, useFormContext } from "./FormContext";
import { FormActionBar } from "./FormActionBar";
import { DependencyGraph } from "../dependencies/DependencyGraph";
import {
  FormComponentRegistry,
  formComponentRegistry,
} from "../registries/FormComponentRegistry";
import { registerDefaultComponents } from "../registries/defaultComponents";
import {
  Checkbox,
  GroupInput,
  Input,
  InputType,
  Radio,
  Select,
  Switch,
  Textarea,
  createConnectedField,
} from "../components";
import { normalizeSchema } from "../schema/schemaNormalizer";
import { SchemaNodeRenderer } from "../schema/SchemaNodeRenderer";
import type { FormSchema } from "../schema/schemaTypes";
import { executeSubmitPipeline } from "../submission/submitPipeline";
import type {
  CustomComponentRenderer,
  FormProps,
  FormStore,
  FormValues,
} from "./types";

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

const FormBase = forwardRef<HTMLFormElement, FormProps<any>>(function FormBase<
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

    components,
    services,
    serviceRegistry,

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
    stickyButtons = "mobile",
    actionBarClassName,

    className,
    children,
    ...domProps
  }: FormProps<TValues>,
  ref: React.Ref<HTMLFormElement>
) {
  const generatedId = useId();
  const resolvedFormId = schema?.id ?? generatedId;

  // Build an internal component registry when declarative `components` are passed
  const internalRegistry = useMemo(() => {
    if (!components || Object.keys(components).length === 0) {
      return formComponentRegistry;
    }

    const scopedRegistry = new FormComponentRegistry();
    registerDefaultComponents(scopedRegistry);

    Object.entries(components).forEach(
      ([componentKey, renderFn]: [string, CustomComponentRenderer]) => {
        const ConnectedCustomWidget = createConnectedField<any, unknown>(
          (widgetProps) => renderFn(widgetProps),
          {
            defaultValue: "",
            touchOnChange: true,
          }
        );

        scopedRegistry.register(componentKey, {
          component: ConnectedCustomWidget,
        });
      }
    );

    return scopedRegistry;
  }, [components]);

  const normalizedSchema = useMemo(
    () => (schema ? normalizeSchema(schema, internalRegistry) : undefined),
    [schema, internalRegistry]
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
      formId: resolvedFormId,
      store,
      submitFn: onSubmit,
      submitService: effectiveSubmitService,
      submitParam: effectiveSubmitParam,
      serializationMode: effectiveSerializationMode,
      services,
      serviceRegistry,
      beforeSubmit,
      onSubmitSuccess,
      onSubmitError,
    });
  };

  const fieldsetStyle: FormFieldsetStyle = {
    "--ff-form-gap": resolveFormGap(gap),
  };

  return (
    <FormProvider store={store} disabled={disabled}>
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
              componentRegistry={internalRegistry}
              defaultGap={gap}
            />
          ) : (
            children
          )}

          <FormActionBar
            formId={resolvedFormId}
            serializationMode={effectiveSerializationMode}
            buttons={buttons}
            customButtons={customButtons}
            services={services}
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

export type FormComponent = typeof FormBase & {
  Input: typeof Input;
  InputType: typeof InputType;
  Textarea: typeof Textarea;
  Select: typeof Select;
  Checkbox: typeof Checkbox;
  Radio: typeof Radio;
  Switch: typeof Switch;
  GroupInput: typeof GroupInput;
  Layout: typeof Layout;
  createField: typeof createConnectedField;
};

const FormWithComponents = FormBase as FormComponent;

FormWithComponents.Input = Input;
FormWithComponents.InputType = InputType;
FormWithComponents.Textarea = Textarea;
FormWithComponents.Select = Select;
FormWithComponents.Checkbox = Checkbox;
FormWithComponents.Radio = Radio;
FormWithComponents.Switch = Switch;
FormWithComponents.GroupInput = GroupInput;
FormWithComponents.Layout = Layout;
FormWithComponents.createField = createConnectedField;

FormWithComponents.displayName = "Form";

export const Form = FormWithComponents;
export default Form;