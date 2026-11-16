import FlowForgeGroupInput, {
  type GroupInputProps as BaseGroupInputProps,
} from "@/engine/components/form/GroupInput";
import {
  createConnectedField,
  type ConnectedFieldBaseProps,
} from "./createConnectedField";

export type FormGroupInputProps = Omit<
  BaseGroupInputProps,
  "name" | "value" | "defaultValue"
> &
  ConnectedFieldBaseProps<Record<string, unknown>>;

export const GroupInput = createConnectedField<
  BaseGroupInputProps,
  Record<string, unknown>
>(FlowForgeGroupInput, {
  defaultValue: {},
  valuePropName: "value",
  valueExtractor: (val: unknown): Record<string, unknown> => {
    if (val && typeof val === "object" && !Array.isArray(val)) {
      return val as Record<string, unknown>;
    }
    return {};
  },
});

GroupInput.displayName = "Form.GroupInput";
export default GroupInput;