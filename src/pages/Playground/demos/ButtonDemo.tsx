import { useState } from "react";

import {
  Button,
  Checkbox,
  Collapse,
  CollapseGroup,
  Icon,
  Select,
  buttonPresets,
  type ButtonPresetName,
  type ButtonSize,
  type ButtonVariant,
} from "@/engine/components";

import "../Playground.css";

interface ButtonDemoProps {
  focusId?: string;
  innerFocusId?: string;
}

const PRESET_NAMES = Object.keys(buttonPresets) as ButtonPresetName[];

export default function ButtonDemo({
  focusId,
  innerFocusId,
}: ButtonDemoProps) {
  /* ==================================================
     Section IDs
  ================================================== */

  const sectionIds = [
    "button-interactive",
    "button-basic-usage",
    "button-presets",
    "button-variants",
    "button-sizes",
    "button-states",
    "button-icons",
  ];

  const [sectionActiveIds, setSectionActiveIds] =
    useState<string[]>([
      focusId &&
      sectionIds.includes(focusId)
        ? focusId
        : "button-interactive",
    ]);

  /* ==================================================
     Presets Group
  ================================================== */

  const presetInnerIds = [
    "button-presets-catalog",
    "button-presets-overrides",
    "button-presets-loading",
  ];

  const [presetActiveIds, setPresetActiveIds] =
    useState<string[]>([
      innerFocusId &&
      presetInnerIds.includes(innerFocusId)
        ? innerFocusId
        : "button-presets-catalog",
    ]);

  /* ==================================================
     Variants Group
  ================================================== */

  const variantIds = [
    "button-variant-primary",
    "button-variant-secondary",
    "button-variant-outline",
    "button-variant-ghost",
    "button-variant-danger",
    "button-variant-success",
    "button-variant-warning",
  ];

  const [variantActiveIds, setVariantActiveIds] =
    useState<string[]>([
      innerFocusId &&
      variantIds.includes(innerFocusId)
        ? innerFocusId
        : "button-variant-primary",
    ]);

  /* ==================================================
     Sizes Group
  ================================================== */

  const sizeIds = [
    "button-size-xs",
    "button-size-sm",
    "button-size-md",
    "button-size-lg",
    "button-size-xl",
  ];

  const [sizeActiveIds, setSizeActiveIds] =
    useState<string[]>([
      innerFocusId &&
      sizeIds.includes(innerFocusId)
        ? innerFocusId
        : "button-size-md",
    ]);

  /* ==================================================
     States Group
  ================================================== */

  const stateIds = [
    "button-state-default",
    "button-state-disabled",
    "button-state-loading",
    "button-state-full-width",
  ];

  const [stateActiveIds, setStateActiveIds] =
    useState<string[]>([
      innerFocusId &&
      stateIds.includes(innerFocusId)
        ? innerFocusId
        : "button-state-default",
    ]);

  /* ==================================================
     Interactive Playground
  ================================================== */

  const [preset, setPreset] =
    useState<ButtonPresetName | "none">("none");

  const [variant, setVariant] =
    useState<ButtonVariant>("primary");

  const [size, setSize] =
    useState<ButtonSize>("md");

  const [disabled, setDisabled] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  const [fullWidth, setFullWidth] =
    useState(false);

  return (
    <div className="playground-stack">

      <CollapseGroup
        activeIds={sectionActiveIds}
        multiple
        onChange={setSectionActiveIds}
        focusId={
          focusId &&
          sectionIds.includes(focusId)
            ? focusId
            : undefined
        }
      >

        {/* ==================================================
            Interactive Playground
        ================================================== */}

        <Collapse
          id="button-interactive"
          title="Interactive Playground"
        >
          <div className="playground-section">

            <div className="playground-controls">

              {/* Preset */}

              <Select
                label="Preset"
                value={preset}
                onChange={(value) => {
                  const next = value as ButtonPresetName | "none";
                  setPreset(next);
                  if (next !== "none") {
                    setVariant(buttonPresets[next].variant);
                  }
                }}
                options={[
                  {
                    value: "none",
                    label: "None (Custom)",
                  },
                  ...PRESET_NAMES.map((name) => ({
                    value: name,
                    label: `${name} (${buttonPresets[name].label})`,
                  })),
                ]}
              />

              {/* Variant */}

              <Select
                label="Variant"
                value={variant}
                onChange={(value) => {
                  setVariant(value as ButtonVariant);
                }}
                options={[
                  {
                    value: "primary",
                    label: "Primary",
                  },
                  {
                    value: "secondary",
                    label: "Secondary",
                  },
                  {
                    value: "outline",
                    label: "Outline",
                  },
                  {
                    value: "ghost",
                    label: "Ghost",
                  },
                  {
                    value: "danger",
                    label: "Danger",
                  },
                  {
                    value: "success",
                    label: "Success",
                  },
                  {
                    value: "warning",
                    label: "Warning",
                  },
                ]}
              />

              {/* Size */}

              <Select
                label="Size"
                value={size}
                onChange={(value) => {
                  setSize(value as ButtonSize);
                }}
                options={[
                  {
                    value: "xs",
                    label: "Extra Small",
                  },
                  {
                    value: "sm",
                    label: "Small",
                  },
                  {
                    value: "md",
                    label: "Medium",
                  },
                  {
                    value: "lg",
                    label: "Large",
                  },
                  {
                    value: "xl",
                    label: "Extra Large",
                  },
                ]}
              />

              {/* Disabled */}

              <Checkbox
                label="Disabled"
                checked={disabled}
                onChange={setDisabled}
                alignWithField
              />

              {/* Loading */}

              <Checkbox
                label="Loading"
                checked={loading}
                onChange={setLoading}
              />

              {/* Full Width */}

              <Checkbox
                label="Full Width"
                checked={fullWidth}
                onChange={setFullWidth}
              />

            </div>

            <div className="playground-preview">

              <Button
                preset={preset === "none" ? undefined : preset}
                variant={variant}
                size={size}
                disabled={disabled}
                loading={loading}
                fullWidth={fullWidth}
                label={preset === "none" ? "FlowForge Button" : undefined}
              />

            </div>

          </div>
        </Collapse>


        {/* ==================================================
            Basic Usage
        ================================================== */}

        <Collapse
          id="button-basic-usage"
          title="Basic Usage"
        >
          <div className="playground-section">

            <div className="playground-section__header">
              <h2>
                Basic Usage
              </h2>

              <p>
                A basic Button with a label.
              </p>
            </div>

            <BasicButtonExample />

          </div>
        </Collapse>


        {/* ==================================================
            Presets
        ================================================== */}

        <Collapse
          id="button-presets"
          title="Button Presets"
        >
          <div className="playground-section">

            <div className="playground-section__header">
              <h2>
                Button Presets
              </h2>

              <p>
                Reusable semantic presets apply canonical labels, variants, icons, and HTML button types across forms, dialogs, and toolbars while remaining fully customizable.
              </p>
            </div>

            <CollapseGroup
              activeIds={presetActiveIds}
              multiple
              onChange={setPresetActiveIds}
              focusId={
                innerFocusId &&
                presetInnerIds.includes(innerFocusId)
                  ? innerFocusId
                  : undefined
              }
            >
              {/* All Built-In Presets */}
              <Collapse
                id="button-presets-catalog"
                title="Built-In Presets"
              >
                <div className="playground-section">
                  <div className="button-icons-demo">
                    {PRESET_NAMES.map((presetName) => (
                      <Button key={presetName} preset={presetName} />
                    ))}
                  </div>
                </div>
              </Collapse>

              {/* Overriding Preset Properties */}
              <Collapse
                id="button-presets-overrides"
                title="Customizing Presets"
              >
                <div className="playground-section">
                  <div className="button-icons-demo">
                    <Button preset="save" label="Save Draft" variant="secondary" />
                    <Button preset="send" label="Send Invitation" />
                    <Button preset="delete" label="Remove Record" />
                    <Button preset="back" variant="ghost" label="Previous Step" />
                  </div>
                </div>
              </Collapse>

              {/* Preset Loading Labels */}
              <Collapse
                id="button-presets-loading"
                title="Preset Loading States"
              >
                <div className="playground-section">
                  <div className="button-icons-demo">
                    <Button preset="submit" loading />
                    <Button preset="save" loading />
                    <Button preset="send" loading />
                    <Button preset="delete" loading />
                  </div>
                </div>
              </Collapse>
            </CollapseGroup>

          </div>
        </Collapse>


        {/* ==================================================
            Variants
        ================================================== */}

        <Collapse
          id="button-variants"
          title="Variants"
        >
          <div className="playground-section">

            <div className="playground-section__header">
              <h2>
                Variants
              </h2>

              <p>
                Button supports multiple visual
                variants for different actions.
              </p>
            </div>

            <CollapseGroup
              activeIds={variantActiveIds}
              multiple
              onChange={setVariantActiveIds}
              focusId={
                innerFocusId &&
                variantIds.includes(innerFocusId)
                  ? innerFocusId
                  : undefined
              }
            >

              {/* Primary */}

              <Collapse
                id="button-variant-primary"
                title="Primary"
              >
                <div className="playground-section">

                  <Button variant="primary">
                    Primary Button
                  </Button>

                </div>
              </Collapse>


              {/* Secondary */}

              <Collapse
                id="button-variant-secondary"
                title="Secondary"
              >
                <div className="playground-section">

                  <Button variant="secondary">
                    Secondary Button
                  </Button>

                </div>
              </Collapse>


              {/* Outline */}

              <Collapse
                id="button-variant-outline"
                title="Outline"
              >
                <div className="playground-section">

                  <Button variant="outline">
                    Outline Button
                  </Button>

                </div>
              </Collapse>


              {/* Ghost */}

              <Collapse
                id="button-variant-ghost"
                title="Ghost"
              >
                <div className="playground-section">

                  <Button variant="ghost">
                    Ghost Button
                  </Button>

                </div>
              </Collapse>


              {/* Danger */}

              <Collapse
                id="button-variant-danger"
                title="Danger"
              >
                <div className="playground-section">

                  <Button variant="danger">
                    Delete
                  </Button>

                </div>
              </Collapse>


              {/* Success */}

              <Collapse
                id="button-variant-success"
                title="Success"
              >
                <div className="playground-section">

                  <Button variant="success">
                    Success
                  </Button>

                </div>
              </Collapse>


              {/* Warning */}

              <Collapse
                id="button-variant-warning"
                title="Warning"
              >
                <div className="playground-section">

                  <Button variant="warning">
                    Warning
                  </Button>

                </div>
              </Collapse>

            </CollapseGroup>

          </div>
        </Collapse>


        {/* ==================================================
            Sizes
        ================================================== */}

        <Collapse
          id="button-sizes"
          title="Sizes"
        >
          <div className="playground-section">

            <div className="playground-section__header">
              <h2>
                Sizes
              </h2>

              <p>
                Button supports five predefined
                sizes from extra small to extra large.
              </p>
            </div>

            <CollapseGroup
              activeIds={sizeActiveIds}
              multiple
              onChange={setSizeActiveIds}
              focusId={
                innerFocusId &&
                sizeIds.includes(innerFocusId)
                  ? innerFocusId
                  : undefined
              }
            >

              {/* Extra Small */}

              <Collapse
                id="button-size-xs"
                title="Extra Small"
              >
                <div className="playground-section">

                  <Button size="xs">
                    Extra Small
                  </Button>

                </div>
              </Collapse>


              {/* Small */}

              <Collapse
                id="button-size-sm"
                title="Small"
              >
                <div className="playground-section">

                  <Button size="sm">
                    Small
                  </Button>

                </div>
              </Collapse>


              {/* Medium */}

              <Collapse
                id="button-size-md"
                title="Medium"
              >
                <div className="playground-section">

                  <Button size="md">
                    Medium
                  </Button>

                </div>
              </Collapse>


              {/* Large */}

              <Collapse
                id="button-size-lg"
                title="Large"
              >
                <div className="playground-section">

                  <Button size="lg">
                    Large
                  </Button>

                </div>
              </Collapse>


              {/* Extra Large */}

              <Collapse
                id="button-size-xl"
                title="Extra Large"
              >
                <div className="playground-section">

                  <Button size="xl">
                    Extra Large
                  </Button>

                </div>
              </Collapse>

            </CollapseGroup>

          </div>
        </Collapse>


        {/* ==================================================
            States
        ================================================== */}

        <Collapse
          id="button-states"
          title="States"
        >
          <div className="playground-section">

            <div className="playground-section__header">
              <h2>
                States
              </h2>

              <p>
                Common Button states used in
                FlowForge applications.
              </p>
            </div>

            <CollapseGroup
              activeIds={stateActiveIds}
              multiple
              onChange={setStateActiveIds}
              focusId={
                innerFocusId &&
                stateIds.includes(innerFocusId)
                  ? innerFocusId
                  : undefined
              }
            >

              {/* Default */}

              <Collapse
                id="button-state-default"
                title="Default"
              >
                <div className="playground-section">

                  <Button>
                    Default Button
                  </Button>

                </div>
              </Collapse>


              {/* Disabled */}

              <Collapse
                id="button-state-disabled"
                title="Disabled"
              >
                <div className="playground-section">

                  <Button disabled>
                    Disabled Button
                  </Button>

                </div>
              </Collapse>


              {/* Loading */}

              <Collapse
                id="button-state-loading"
                title="Loading"
              >
                <div className="playground-section">

                  <Button loading loadingLabel="Saving...">
                    Save
                  </Button>

                </div>
              </Collapse>


              {/* Full Width */}

              <Collapse
                id="button-state-full-width"
                title="Full Width"
              >
                <div className="playground-section">

                  <Button fullWidth>
                    Full Width Button
                  </Button>

                </div>
              </Collapse>

            </CollapseGroup>

          </div>
        </Collapse>


        {/* ==================================================
            Icons
        ================================================== */}

        <Collapse
          id="button-icons"
          title="Icons"
        >
          <div className="playground-section">

            <div className="playground-section__header">
              <h2>
                Icons
              </h2>

              <p>
                Buttons can display FlowForge
                icons before or after their label.
              </p>
            </div>

            <div className="button-icons-demo">

              <Button
                size="md"
                leftIcon={
                  <Icon
                    name="add"
                    size={18}
                  />
                }
              >
                Add Item
              </Button>

              <Button
                size="md"
                rightIcon={
                  <Icon
                    name="search"
                    size={18}
                  />
                }
              >
                Search
              </Button>

              <Button
                size="md"
                leftIcon={
                  <Icon
                    name="check"
                    size={18}
                  />
                }
              >
                Save
              </Button>

              <Button
                size="md"
                leftIcon={
                  <Icon
                    name="remove"
                    size={18}
                  />
                }
                variant="danger"
              >
                Remove
              </Button>

            </div>

          </div>
        </Collapse>

      </CollapseGroup>

    </div>
  );
}


/* ==========================================================
   Basic Button Example
========================================================== */

function BasicButtonExample() {
  return (
    <Button>
      Click Me
    </Button>
  );
}