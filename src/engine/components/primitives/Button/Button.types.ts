import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { ButtonPresetName } from "./buttonPresets";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "success"
  | "warning";

export type ButtonSize =
  | "xs"
  | "sm"
  | "md"
  | "lg"
  | "xl";

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * Optional semantic preset (submit, save, send, cancel, close, reset, back, delete, edit).
   * Applies default variant, leftIcon, type, and label unless explicitly overridden by props.
   */
  preset?: ButtonPresetName;

  /**
   * Optional text label shorthand (used as fallback when children are not passed).
   */
  label?: string;

  /**
   * Optional label displayed while loading={true}.
   */
  loadingLabel?: string;

  children?: ReactNode;

  variant?: ButtonVariant;

  size?: ButtonSize;

  loading?: boolean;

  fullWidth?: boolean;

  noBorder?: boolean;

  iconOnly?: boolean;

  leftIcon?: ReactNode;

  rightIcon?: ReactNode;
}