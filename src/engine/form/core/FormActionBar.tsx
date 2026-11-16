import { useEffect, useState, type ReactNode } from "react";
import clsx from "clsx";
import { Button, Icon } from "@/engine/components";
import type { IconName } from "@/engine/components/Icon/iconRegistry";
import { useFormContext } from "./FormContext";
import {
  formServiceRegistry,
  type FormServiceRegistry,
} from "../registries/FormServiceRegistry";
import type {
  CustomButtonConfig,
  FormButtonsConfig,
  FormCustomButtonHandler,
  FormState,
  PublicButtonOverride,
} from "./types";

import "./FormActionBar.css";

const PUBLIC_BUTTON_DEFAULTS: Record<
  "submit" | "cancel",
  {
    label: string;
    loadingLabel?: string;
    variant: "primary" | "outline";
    icon: IconName;
    className: string;
  }
> = {
  submit: {
    label: "Submit",
    loadingLabel: "Submitting...",
    variant: "primary",
    icon: "check",
    className: "ff-form-actions__btn ff-form-actions__btn--submit",
  },
  cancel: {
    label: "Cancel",
    variant: "outline",
    icon: "close",
    className: "ff-form-actions__btn ff-form-actions__btn--cancel",
  },
};

function renderButtonIcon(icon?: IconName | ReactNode): ReactNode {
  if (!icon) return undefined;
  if (typeof icon === "string") {
    return <Icon name={icon as IconName} size={16} />;
  }
  return icon;
}

export interface FormActionBarProps {
  buttons?: FormButtonsConfig | false;
  customButtons?: CustomButtonConfig[];
  buttonHandlers?: Record<string, FormCustomButtonHandler<any>>;
  serviceRegistry?: FormServiceRegistry;
  onCancel?: () => void;
  formDisabled?: boolean;
  stickyButtons?: boolean | "mobile";
  className?: string;
}

export function FormActionBar({
  buttons,
  customButtons = [],
  buttonHandlers = {},
  serviceRegistry = formServiceRegistry,
  onCancel,
  formDisabled = false,
  stickyButtons = "mobile",
  className,
}: FormActionBarProps) {
  const store = useFormContext();
  const [formState, setFormState] = useState<FormState>(() => store.getState());
  const [busyCustomId, setBusyCustomId] = useState<string | null>(null);

  useEffect(() => {
    return store.subscribeForm((next) => {
      setFormState(next);
    });
  }, [store]);

  if (buttons === false && customButtons.length === 0) {
    return null;
  }

  const resolvedConfig: FormButtonsConfig =
    buttons && typeof buttons === "object"
      ? buttons
      : {
          submit: true,
          cancel: Boolean(onCancel),
        };

  const resolvePublicButton = (
    key: "submit" | "cancel",
    raw: boolean | PublicButtonOverride | undefined
  ) => {
    if (!raw) return null;
    const override: PublicButtonOverride = typeof raw === "object" ? raw : {};
    if (override.enabled === false) return null;

    const defaults = PUBLIC_BUTTON_DEFAULTS[key];
    return {
      label: override.label ?? defaults.label,
      loadingLabel: override.loadingLabel ?? defaults.loadingLabel,
      variant: override.variant ?? defaults.variant,
      icon: override.icon !== undefined ? override.icon : defaults.icon,
      className: clsx(defaults.className, override.className),
      disabled: override.disabled ?? false,
      onClick: override.onClick,
    };
  };

  const submitBtn = resolvePublicButton("submit", resolvedConfig.submit);
  const cancelBtn = resolvePublicButton("cancel", resolvedConfig.cancel);

  if (!submitBtn && !cancelBtn && customButtons.length === 0) {
    return null;
  }

  const handleCustomClick = async (btn: CustomButtonConfig, key: string) => {
    const localHandler = buttonHandlers[btn.handler];
    const registryHandler = serviceRegistry.get(btn.handler);

    if (!localHandler && !registryHandler) {
      if (import.meta.env?.DEV) {
        console.warn(
          `[FlowForge Form] Custom button handler "${btn.handler}" was not found in buttonHandlers or FormServiceRegistry.`
        );
      }
      return;
    }

    try {
      setBusyCustomId(key);

      if (localHandler) {
        await localHandler(formState.values, {
          formState,
          store,
        });
      } else if (registryHandler) {
        await registryHandler(formState.values, {
          payload: formState.values,
          rawValues: formState.values,
          formState,
          store,
        });
      }
    } finally {
      setBusyCustomId(null);
    }
  };

  const stickyClass =
    stickyButtons === true
      ? "ff-form-actions--sticky-always"
      : stickyButtons === "mobile"
      ? "ff-form-actions--sticky-mobile"
      : undefined;

  return (
    <div
      className={clsx("ff-form-actions", stickyClass, className)}
      role="group"
      aria-label="Form actions"
    >
      {/* Custom User-Defined Buttons */}
      {customButtons.map((btn, idx) => {
        const key = btn.id ?? `${btn.handler}-${idx}`;
        const isLoading = busyCustomId === key;

        return (
          <Button
            key={key}
            type="button"
            variant={btn.variant ?? "secondary"}
            className={clsx("ff-form-actions__btn", btn.className)}
            disabled={formDisabled || formState.isSubmitting || btn.disabled}
            loading={isLoading}
            leftIcon={renderButtonIcon(btn.icon)}
            onClick={() => void handleCustomClick(btn, key)}
          >
            {btn.label}
          </Button>
        );
      })}

      {/* Public Cancel Button */}
      {cancelBtn && (
        <Button
          type="button"
          variant={cancelBtn.variant}
          className={cancelBtn.className}
          disabled={formDisabled || formState.isSubmitting || cancelBtn.disabled}
          leftIcon={renderButtonIcon(cancelBtn.icon)}
          onClick={() => {
            if (cancelBtn.onClick) {
              void cancelBtn.onClick({
                values: formState.values,
                store,
                reset: () => store.reset(),
              });
            } else {
              onCancel?.();
            }
          }}
        >
          {cancelBtn.label}
        </Button>
      )}

      {/* Public Submit Button */}
      {submitBtn && (
        <Button
          type="submit"
          variant={submitBtn.variant}
          className={submitBtn.className}
          disabled={
            formDisabled ||
            formState.isSubmitting ||
            !formState.isValid ||
            submitBtn.disabled
          }
          loading={formState.isSubmitting}
          leftIcon={renderButtonIcon(submitBtn.icon)}
        >
          {formState.isSubmitting
            ? submitBtn.loadingLabel ?? "Submitting..."
            : submitBtn.label}
        </Button>
      )}
    </div>
  );
}