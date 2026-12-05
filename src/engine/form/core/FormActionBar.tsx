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
import type {
  CustomButtonConfig,
  FormButtonsConfig,
  FormState,
  PublicButtonOverride,
} from "./types";
import type {
  FormCallbackContext,
  FormServiceHandler,
  SerializationMode,
} from "../submission/types";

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
  formId?: string;
  serializationMode?: SerializationMode;
  buttons?: FormButtonsConfig | false;
  customButtons?: CustomButtonConfig[];
  services?: Record<string, FormServiceHandler<any>>;
  onCancel?: (context: FormCallbackContext<any>, values: any) => void;
  formDisabled?: boolean;
  stickyButtons?: boolean | "mobile";
  className?: string;
}

export function FormActionBar({
  formId = "flowforge-form",
  serializationMode = "auto",
  buttons,
  customButtons = [],
  services = {},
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
    const serviceHandler = services[btn.handler];

    if (!serviceHandler) {
      if (import.meta.env?.DEV) {
        console.warn(
          `[FlowForge Form] Custom button handler "${btn.handler}" was not found in Form "services".`
        );
      }
      return;
    }

    const context: FormCallbackContext = {
      formId,
      action: "customButton",
      triggerButtonId: key,
      handlerName: btn.handler,
      serializationMode,
      formState,
      store,
      timestamp: new Date().toISOString(),
    };

    try {
      setBusyCustomId(key);
      await serviceHandler(context, { ...formState.values });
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
                    const context: FormCallbackContext = {
                      formId,
                      action: "cancel",
                      triggerButtonId: btn.key,
                      serializationMode,
                      formState,
                      store,
                      timestamp: new Date().toISOString(),
                    };

                    if (btn.onClick) {
                      void btn.onClick(context, { ...formState.values });
                    } else if (btn.key === "reset") {
                      store.reset();
                    } else if (btn.key === "cancel" || btn.key === "close") {
                      onCancel?.(context, { ...formState.values });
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