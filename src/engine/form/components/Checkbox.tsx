import FlowForgeCheckbox, {
  type CheckboxProps as BaseCheckboxProps,
} from "@/engine/components/form/Checkbox";
import {
  createConnectedField,
  booleanExtractor,
  type ConnectedFieldBaseProps,
} from "./createConnectedField";

export type FormCheckboxProps = Omit<
  BaseCheckboxProps,
  "name" | "checked" | "defaultChecked"
> &
  ConnectedFieldBaseProps<boolean>;

const BaseConnectedCheckbox = createConnectedField<
  BaseCheckboxProps,
  boolean,
  HTMLInputElement
>(FlowForgeCheckbox, {
  defaultValue: false,
  valuePropName: "checked",
  valueExtractor: booleanExtractor,
  touchOnChange: true,
});

export const Checkbox = ({ required, rules, ...props }: FormCheckboxProps) => {
  const effectiveRules = required
    ? [
        { type: "equals" as const, value: true, message: "This field is required." },
        ...(rules ?? []),
      ]
    : rules;

  return (
    <BaseConnectedCheckbox
      {...props}
      required={required}
      rules={effectiveRules}
    />
  );
};

Checkbox.displayName = "Form.Checkbox";
export default Checkbox;