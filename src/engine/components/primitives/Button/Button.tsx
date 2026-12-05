import clsx from "clsx";

import Spinner from "../Spinner";
import { Icon } from "../../Icon";

import { getButtonPreset } from "./buttonPresets";
import type { ButtonProps } from "./Button.types";
import { buttonVariants } from "./Button.styles";

import "./Button.css";

export default function Button({
  preset,
  label,
  loadingLabel,
  children,
  variant,
  size = "md",
  loading = false,
  disabled = false,
  fullWidth = false,
  noBorder = false,
  iconOnly = false,
  leftIcon,
  rightIcon,
  className,
  type,
  ...props
}: ButtonProps) {
  const presetConfig = preset ? getButtonPreset(preset) : undefined;

  const resolvedVariant = variant ?? presetConfig?.variant ?? "primary";
  const resolvedType = type ?? presetConfig?.type ?? "button";
  const resolvedLoadingLabel = loadingLabel ?? presetConfig?.loadingLabel;

  const resolvedLeftIcon =
    leftIcon !== undefined
      ? leftIcon
      : presetConfig
      ? <Icon name={presetConfig.icon} size={16} />
      : undefined;

  const baseContent = children ?? label ?? presetConfig?.label;
  const resolvedContent =
    loading && resolvedLoadingLabel ? resolvedLoadingLabel : baseContent;

  const isDisabled = disabled || loading;

  const classes = clsx(
    buttonVariants({
      variant: resolvedVariant,
      size,
      fullWidth,
      noBorder: !!noBorder,
      iconOnly: !!iconOnly,
    }),
    className
  );

  return (
    <button
      type={resolvedType}
      className={classes}
      disabled={isDisabled}
      aria-disabled={isDisabled}
      aria-busy={loading}
      {...props}
    >
      {loading ? (
        <span aria-hidden="true">
          <Spinner
            size="sm"
            variant={
              resolvedVariant === "outline" ||
              resolvedVariant === "ghost"
                ? "primary"
                : "light"
            }
          />
        </span>
      ) : (
        resolvedLeftIcon && (
          <span
            className="ff-button__icon"
            aria-hidden="true"
          >
            {resolvedLeftIcon}
          </span>
        )
      )}

      {resolvedContent && (
        <span className="ff-button__label">
          {resolvedContent}
        </span>
      )}

      {!loading && rightIcon && (
        <span
          className="ff-button__icon"
          aria-hidden="true"
        >
          {rightIcon}
        </span>
      )}
    </button>
  );
}