import type { ReactElement } from "react";
import FlowForgeSelect, {
  type SelectProps as BaseSelectProps,
} from "@/engine/components/form/Select";
import {
  createConnectedField,
  type ConnectedFieldBaseProps,
} from "./createConnectedField";

type SingleSelectBranch = Extract<BaseSelectProps, { multi?: false }>;
type MultiSelectBranch = Extract<BaseSelectProps, { multi: true }>;

export type FormSingleSelectProps = Omit<
  SingleSelectBranch,
  "name" | "value" | "defaultValue" | "options"
> &
  ConnectedFieldBaseProps<string> & {
    options?: BaseSelectProps["options"];
  };

export type FormMultiSelectProps = Omit<
  MultiSelectBranch,
  "name" | "value" | "defaultValue" | "options"
> &
  ConnectedFieldBaseProps<string[]> & {
    options?: BaseSelectProps["options"];
  };

export type FormSelectProps = FormSingleSelectProps | FormMultiSelectProps;

const BaseConnectedSelect = createConnectedField<
  BaseSelectProps,
  any,
  HTMLDivElement
>(FlowForgeSelect, {
  defaultValue: "",
  valuePropName: "value",
  valueExtractor: (val) => val,
  touchOnChange: true,
});

export function Select(props: FormSingleSelectProps): ReactElement | null;
export function Select(props: FormMultiSelectProps): ReactElement | null;
export function Select({ options = [], ...props }: FormSelectProps): ReactElement | null {
  return <BaseConnectedSelect options={options} {...(props as any)} />;
}

Select.displayName = "Form.Select";
export default Select;