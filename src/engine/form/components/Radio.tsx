import FlowForgeRadio, {
  type RadioProps as BaseRadioProps,
} from "@/engine/components/form/Radio";
import {
  createConnectedField,
  booleanExtractor,
  type ConnectedFieldBaseProps,
} from "./createConnectedField";

export type FormRadioProps = Omit<
  BaseRadioProps,
  "name" | "checked" | "defaultChecked"
> &
  ConnectedFieldBaseProps<boolean>;

export const Radio = createConnectedField<
  BaseRadioProps,
  boolean,
  HTMLInputElement
>(FlowForgeRadio, {
  defaultValue: false,
  valuePropName: "checked",
  valueExtractor: booleanExtractor,
});

Radio.displayName = "Form.Radio";
export default Radio;