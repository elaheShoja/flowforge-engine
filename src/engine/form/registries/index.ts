export {
  FormComponentRegistry,
  formComponentRegistry,
  type FieldRegistration,
  type FieldComponentAdapterProps,
} from "./FormComponentRegistry";

export {
  registerDefaultComponents,
  defaultComponentRegistrations,
} from "./defaultComponents";

export {
  defaultExtractor as defaultEventValueExtractor,
  booleanExtractor as booleanValueExtractor,
} from "../components/createConnectedField";

export {
  FormServiceRegistry,
  formServiceRegistry,
} from "./FormServiceRegistry";