import FlowForgeInput, { type InputProps as BaseInputProps } from "@/engine/components/form/Input";
import {
  createConnectedField,
  defaultExtractor,
  type ConnectedFieldBaseProps,
} from "./createConnectedField";

export type FormInputProps = Omit<
  BaseInputProps,
  "name" | "value" | "defaultValue"
> &
  ConnectedFieldBaseProps<string>;

export const Input = createConnectedField<BaseInputProps, string, HTMLInputElement>(
  FlowForgeInput,
  {
    defaultValue: "",
    valuePropName: "value",
    valueExtractor: defaultExtractor,
  }
);

Input.displayName = "Form.Input";
export default Input;