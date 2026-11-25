import type { IconName } from "../../Icon";
import type { ButtonVariant } from "./Button.types";

export type ButtonPresetName =
  | "submit"
  | "save"
  | "send"
  | "cancel"
  | "close"
  | "reset"
  | "back"
  | "delete"
  | "edit";

export interface ButtonPresetConfig {
  label: string;
  loadingLabel?: string;
  variant: ButtonVariant;
  icon: IconName;
  type: "button" | "submit" | "reset";
}

export const buttonPresets: Record<ButtonPresetName, ButtonPresetConfig> = {
  submit: {
    label: "Submit",
    loadingLabel: "Submitting...",
    variant: "primary",
    icon: "check",
    type: "submit",
  },
  save: {
    label: "Save",
    loadingLabel: "Saving...",
    variant: "primary",
    icon: "save",
    type: "button",
  },
  send: {
    label: "Send",
    loadingLabel: "Sending...",
    variant: "primary",
    icon: "send",
    type: "button",
  },
  cancel: {
    label: "Cancel",
    variant: "outline",
    icon: "cancel",
    type: "button",
  },
  close: {
    label: "Close",
    variant: "ghost",
    icon: "close",
    type: "button",
  },
  reset: {
    label: "Reset",
    variant: "ghost",
    icon: "reset",
    type: "button",
  },
  back: {
    label: "Back",
    variant: "outline",
    icon: "back",
    type: "button",
  },
  delete: {
    label: "Delete",
    loadingLabel: "Deleting...",
    variant: "danger",
    icon: "delete",
    type: "button",
  },
  edit: {
    label: "Edit",
    variant: "secondary",
    icon: "edit",
    type: "button",
  },
};

export function getButtonPreset(name: ButtonPresetName): ButtonPresetConfig {
  return buttonPresets[name];
}