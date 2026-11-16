// Core Form Root & Providers
export {
  Form,
  createFormStore,
  FormProvider,
  useFormContext,
  useForm,
  useField,
  useFormStatus,
  serializePayload,
  FormActionBar,
} from "./core";

export type {
  CustomButtonConfig,
  FieldRegistrationConfig,
  FieldState,
  FieldSubscriber,
  FormActionBarProps,
  FormButtonsConfig,
  FormCustomButtonHandler,
  FormProps,
  FormState,
  FormStore,
  FormStoreConfig,
  FormSubmitContext,
  FormSubscriber,
  FormValues,
  PublicButtonKey,
  PublicButtonOverride,
  UseFieldOptions,
  UseFieldReturn,
} from "./core";

// Scoping Context
export {
  SectionProvider,
  useSectionContext,
} from "./context";

export type {
  SectionContextValue,
  SectionProviderProps,
} from "./context";

// Code-First Connected Controls & Custom Field Adapter
export {
  createConnectedField,
  defaultExtractor,
  booleanExtractor,
  Input,
  InputType,
  Textarea,
  Select,
  Checkbox,
  Radio,
  Switch,
  GroupInput,
} from "./components";

export type {
  ConnectedFieldOptions,
  ConnectedFieldBaseProps,
  ConnectedComponentProps,
  EventValueExtractor,
  FormInputProps,
  FormInputTypeProps,
  FormTextareaProps,
  FormSelectProps,
  FormSingleSelectProps,
  FormMultiSelectProps,
  FormCheckboxProps,
  FormRadioProps,
  FormSwitchProps,
  FormGroupInputProps,
} from "./components";

// Schema Compiler (<FormRenderer />)
export {
  FormRenderer,
  normalizeSchema,
  SchemaNodeRenderer,
} from "./schema";

export type {
  FormRendererProps,
  FormSchema,
  SchemaNode,
  FieldSchemaNode,
  LayoutSchemaNode,
  SectionSchemaNode,
  LayoutContainerConfig,
  BaseSchemaNode,
} from "./schema";

// Registries & Dependencies
export {
  FormComponentRegistry,
  formComponentRegistry,
  FormServiceRegistry,
  formServiceRegistry,
  defaultComponentRegistrations,
  registerDefaultComponents,
} from "./registries";

export type {
  FieldRegistration,
  FieldComponentAdapterProps,
} from "./registries";

export {
  evaluateCondition,
  isFieldCondition,
  isEmptyValue,
  extractConditionFields,
  DependencyGraph,
  useCondition,
  FormCondition,
} from "./dependencies";

export type {
  DependencyOperator,
  FieldCondition,
  ComplexCondition,
  DependencyPredicate,
  DependencyAction,
  DependencyRule,
  TargetDependencyRegistration,
  FormConditionProps,
} from "./dependencies";

// Submission Pipeline
export {
  executeSubmitPipeline,
  isBinaryObject,
  containsBinary,
} from "./submission";

export type {
  SerializationMode,
  FormSubmitHandler,
  SerializerOptions,
  SubmissionPipelineConfig,
} from "./submission";