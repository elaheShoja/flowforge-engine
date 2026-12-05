import React, {
  forwardRef,
  type ChangeEvent,
  type ComponentType,
  type ReactElement,
} from "react";
import { useField } from "../core/useField";
import type { ValidationRule } from "@/engine/validation";

export type EventValueExtractor<TValue = any> = (eventOrValue: unknown) => TValue;

export interface ConnectedFieldOptions<TValue = any> {
  defaultValue?: TValue;
  valuePropName?: string;
  valueExtractor?: EventValueExtractor<TValue>;
  /**
   * When true, marks the field as touched immediately on value change
   * and triggers validation. Used for non-blur controls (Select, Checkbox, Switch, Radio).
   */
  touchOnChange?: boolean;
}

export interface ConnectedFieldBaseProps<TValue = any> {
  name: string;
  defaultValue?: TValue;
  rules?: ValidationRule[];
  required?: boolean;
  disabled?: boolean;
  clearOnHide?: boolean;
}

export function defaultExtractor(eventOrValue: unknown): any {
  if (
    eventOrValue &&
    typeof eventOrValue === "object" &&
    "target" in eventOrValue
  ) {
    const target = (eventOrValue as ChangeEvent<HTMLInputElement>).target;
    if (target.type === "checkbox") {
      return target.checked;
    }
    return target.value;
  }
  return eventOrValue;
}

export function booleanExtractor(eventOrValue: unknown): boolean {
  if (
    eventOrValue &&
    typeof eventOrValue === "object" &&
    "target" in eventOrValue
  ) {
    const target = (eventOrValue as ChangeEvent<HTMLInputElement>).target;
    return Boolean(target.checked);
  }
  return Boolean(eventOrValue);
}

export type ConnectedComponentProps<TProps, TValue> = Omit<
  TProps,
  "name" | "value" | "defaultValue" | "checked"
> &
  ConnectedFieldBaseProps<TValue>;

export function createConnectedField<
  TProps extends Record<string, any>,
  TValue = any,
  TRef = any,
>(
  Component: ComponentType<TProps>,
  options: ConnectedFieldOptions<TValue> = {}
) {
  const {
    defaultValue: baseDefaultValue,
    valuePropName = "value",
    valueExtractor = defaultExtractor,
    touchOnChange = false,
  } = options;

  const ConnectedComponent = forwardRef<TRef, any>(function ConnectedFieldRender(
    props: any,
    ref: any
  ): ReactElement | null {
    const {
      name,
      defaultValue = baseDefaultValue,
      rules,
      required = false,
      disabled = false,
      clearOnHide,
      onChange,
      onBlur,
      ...restProps
    } = props;

    const field = useField<TValue>(name, {
      defaultValue,
      rules,
      required,
      disabled,
      clearOnHide,
    });

    if (!field.visible) {
      return null;
    }

    const boundProps = {
      ...restProps,
      ref,
      name,
      [valuePropName]: field.value,
      error: field.error,
      disabled: field.disabled,
      required,
      onChange: (eventOrValue: unknown) => {
        const nextValue = valueExtractor(eventOrValue);
        field.setValue(nextValue, true);
        if (touchOnChange && !field.touched) {
          field.setTouched(true, true);
        }
        (onChange as ((val: unknown) => void) | undefined)?.(eventOrValue);
      },
      onBlur: (eventOrValue?: unknown) => {
        field.setTouched(true, true);
        (onBlur as ((e?: unknown) => void) | undefined)?.(eventOrValue);
      },
    };

    return <Component {...boundProps} />;
  });

  ConnectedComponent.displayName = `Connected(${Component.displayName || Component.name || "Field"})`;

  return ConnectedComponent as unknown as React.ForwardRefExoticComponent<
    React.PropsWithoutRef<ConnectedComponentProps<TProps, TValue>> &
      React.RefAttributes<TRef>
  >;
}