import FlowForgeInputType, {
  type InputTypeProps as BaseInputTypeProps,
} from "@/engine/components/form/InputType";
import {
  createConnectedField,
  defaultExtractor,
  type ConnectedFieldBaseProps,
} from "./createConnectedField";

export type FormInputTypeProps = Omit<
  BaseInputTypeProps,
  "name" | "value" | "defaultValue"
> &
  ConnectedFieldBaseProps<string>;

export const InputType = createConnectedField<
  BaseInputTypeProps,
  string,
  HTMLInputElement
>(FlowForgeInputType, {
  defaultValue: "",
  valuePropName: "value",
  valueExtractor: defaultExtractor,
});

InputType.displayName = "Form.InputType";
export default InputType;