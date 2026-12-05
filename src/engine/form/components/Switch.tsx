import FlowForgeSwitch, {
  type SwitchProps as BaseSwitchProps,
} from "@/engine/components/form/Switch";
import {
  createConnectedField,
  booleanExtractor,
  type ConnectedFieldBaseProps,
} from "./createConnectedField";

export type FormSwitchProps = Omit<
  BaseSwitchProps,
  "name" | "checked" | "defaultChecked"
> &
  ConnectedFieldBaseProps<boolean>;

export const Switch = createConnectedField<
  BaseSwitchProps,
  boolean,
  HTMLInputElement
>(FlowForgeSwitch, {
  defaultValue: false,
  valuePropName: "checked",
  valueExtractor: booleanExtractor,
});

Switch.displayName = "Form.Switch";
export default Switch;