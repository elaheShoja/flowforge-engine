import FlowForgeTextarea, {
  type TextareaProps as BaseTextareaProps,
} from "@/engine/components/form/Textarea";
import {
  createConnectedField,
  defaultExtractor,
  type ConnectedFieldBaseProps,
} from "./createConnectedField";

export type FormTextareaProps = Omit<
  BaseTextareaProps,
  "name" | "value" | "defaultValue"
> &
  ConnectedFieldBaseProps<string>;

export const Textarea = createConnectedField<
  BaseTextareaProps,
  string,
  HTMLTextAreaElement
>(FlowForgeTextarea, {
  defaultValue: "",
  valuePropName: "value",
  valueExtractor: defaultExtractor,
});

Textarea.displayName = "Form.Textarea";
export default Textarea;