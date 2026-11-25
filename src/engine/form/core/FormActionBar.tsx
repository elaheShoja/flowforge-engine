import { useEffect, useState, type ReactNode } from "react";
import clsx from "clsx";
import {
  Button,
  Icon,
  getButtonPreset,
  type ButtonPresetName,
  type IconName,
} from "@/engine/components";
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

const PRIMARY_SUBMIT_KEYS: ReadonlySet<ButtonPresetName> = new Set([
  "submit",
  "save",
  "send",
]);

const PUBLIC_RENDER_ORDER: ButtonPresetName[] = [
  "back",
  "reset",
  "delete",
  "edit",
  "cancel",
  "close",
  "save",
  "send",
  "submit",
];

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

  const activePublicButtons = PUBLIC_RENDER_ORDER.flatMap((key) => {
    const raw = resolvedConfig[key];
    if (!raw) return [];
    const override: PublicButtonOverride = typeof raw === "object" ? raw : {};
    if (override.enabled === false) return [];

    const preset = getButtonPreset(key);
    const isCommitAction = PRIMARY_SUBMIT_KEYS.has(key);

    return [
      {
        key,
        isCommitAction,
        label: override.label ?? preset.label,
        loadingLabel: override.loadingLabel ?? preset.loadingLabel,
        variant: override.variant ?? preset.variant,
        icon: override.icon !== undefined ? override.icon : preset.icon,
        className: clsx(
          "ff-form-actions__btn",
          `ff-form-actions__btn--${key}`,
          override.className
        ),
        disabled: override.disabled ?? false,
        onClick: override.onClick,
      },
    ];
  });

  if (activePublicButtons.length === 0 && customButtons.length === 0) {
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

      {/* Public Preset Buttons */}
      {activePublicButtons.map((btn) => {
        const isSubmitType = btn.isCommitAction && !btn.onClick;
        const isDisabled =
          formDisabled ||
          formState.isSubmitting ||
          btn.disabled ||
          (btn.isCommitAction && !formState.isValid);

        return (
          <Button
            key={btn.key}
            preset={btn.key}
            type={isSubmitType ? "submit" : "button"}
            variant={btn.variant}
            className={btn.className}
            disabled={isDisabled}
            loading={btn.isCommitAction && formState.isSubmitting}
            loadingLabel={btn.loadingLabel}
            leftIcon={renderButtonIcon(btn.icon)}
            onClick={
              isSubmitType
                ? undefined
                : () => {
                    if (btn.onClick) {
                      void btn.onClick({
                        values: formState.values,
                        store,
                        reset: () => store.reset(),
                      });
                    } else if (btn.key === "reset") {
                      store.reset();
                    } else if (btn.key === "cancel" || btn.key === "close") {
                      onCancel?.();
                    }
                  }
            }
          >
            {btn.label}
          </Button>
        );
      })}
    </div>
  );
}