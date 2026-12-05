import {
  Input,
  InputType,
  Textarea,
  Select,
  Checkbox,
  Radio,
  Switch,
  GroupInput,
} from "../components";
import {
  defaultExtractor,
  booleanExtractor,
} from "../components/createConnectedField";
import type { FieldRegistration } from "./FormComponentRegistry";

/**
 * Standard FlowForge default component adapters registered for schema compilation.
 * Uses the connected controls directly, eliminating outer wrapper abstractions.
 */
export const defaultComponentRegistrations: Record<string, FieldRegistration> = {
  input: {
    component: Input,
    valueExtractor: defaultExtractor,
    defaultValue: "",
  },
  "input-type": {
    component: InputType,
    valueExtractor: defaultExtractor,
    defaultValue: "",
  },
  inputtype: {
    component: InputType,
    valueExtractor: defaultExtractor,
    defaultValue: "",
  },
  textarea: {
    component: Textarea,
    valueExtractor: defaultExtractor,
    defaultValue: "",
  },
  select: {
    component: Select,
    valueExtractor: (val) => val,
    defaultValue: "",
  },
  checkbox: {
    component: Checkbox,
    valueExtractor: booleanExtractor,
    defaultValue: false,
  },
  switch: {
    component: Switch,
    valueExtractor: booleanExtractor,
    defaultValue: false,
  },
  radio: {
    component: Radio,
    valueExtractor: booleanExtractor,
    defaultValue: false,
  },
  groupinput: {
    component: GroupInput,
    valueExtractor: (val) => val ?? {},
    defaultValue: {},
  },
  "group-input": {
    component: GroupInput,
    valueExtractor: (val) => val ?? {},
    defaultValue: {},
  },
};

/**
 * Populates a given FormComponentRegistry instance with FlowForge standard defaults.
 */
export function registerDefaultComponents(registry: {
  register: (name: string, reg: FieldRegistration) => void;
}): void {
  Object.entries(defaultComponentRegistrations).forEach(([name, reg]) => {
    registry.register(name, reg);
  });
}