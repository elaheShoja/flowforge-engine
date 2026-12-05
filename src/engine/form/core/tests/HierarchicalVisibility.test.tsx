/* @vitest-environment jsdom */

import { describe, it, expect, afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { createFormStore } from "../FormStore";
import { FormProvider } from "../FormContext";
import { SectionProvider } from "../../context/SectionContext";
import { useField } from "../useField";

afterEach(() => {
  cleanup();
});

function TestInput({
  name,
  label,
  defaultValue,
  clearOnHide,
}: {
  name: string;
  label: string;
  defaultValue?: string;
  clearOnHide?: boolean;
}) {
  const field = useField<string>(name, { defaultValue, clearOnHide });
  if (!field.visible) return null;

  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        data-testid={`input-${name}`}
        value={field.value}
        onChange={(e) => field.setValue(e.target.value)}
      />
    </div>
  );
}

describe("Hierarchical Visibility & clearOnHide Engine", () => {
  it("cascades section hiding and purges child values when clearOnHide is true (default)", () => {
    const store = createFormStore({
      initialValues: { sectionAField: "secret data" },
      clearOnHide: true,
    });

    const { rerender } = render(
      <FormProvider store={store}>
        <SectionProvider visible={true}>
          <TestInput name="sectionAField" label="Section A Field" defaultValue="" />
        </SectionProvider>
      </FormProvider>
    );

    // Initial state: rendered and populated
    const input = screen.getByTestId("input-sectionAField") as HTMLInputElement;
    expect(input.value).toBe("secret data");
    expect(store.getState().values.sectionAField).toBe("secret data");

    // Parent Section becomes hidden
    rerender(
      <FormProvider store={store}>
        <SectionProvider visible={false}>
          <TestInput name="sectionAField" label="Section A Field" defaultValue="" />
        </SectionProvider>
      </FormProvider>
    );

    // Field unmounts from DOM
    expect(screen.queryByTestId("input-sectionAField")).not.toBeInTheDocument();

    // Value purged back to default in store
    expect(store.getFieldState("sectionAField")?.effectiveVisible).toBe(false);
    expect(store.getFieldState("sectionAField")?.value).toBe("");
    expect(store.getState().values.sectionAField).toBeUndefined();
  });

  it("preserves child values when parent section declares clearOnHide: false", () => {
    const store = createFormStore({
      initialValues: { preservedField: "keep me safe" },
      clearOnHide: true, // Form default is true
    });

    const { rerender } = render(
      <FormProvider store={store}>
        <SectionProvider visible={true} clearOnHide={false}>
          <TestInput name="preservedField" label="Preserved Field" defaultValue="" />
        </SectionProvider>
      </FormProvider>
    );

    expect(screen.getByTestId("input-preservedField")).toBeInTheDocument();

    // Parent Section becomes hidden, but clearOnHide: false on section
    rerender(
      <FormProvider store={store}>
        <SectionProvider visible={false} clearOnHide={false}>
          <TestInput name="preservedField" label="Preserved Field" defaultValue="" />
        </SectionProvider>
      </FormProvider>
    );

    // Field unmounts from DOM
    expect(screen.queryByTestId("input-preservedField")).not.toBeInTheDocument();

    // Value is PRESERVED in store state
    expect(store.getFieldState("preservedField")?.effectiveVisible).toBe(false);
    expect(store.getFieldState("preservedField")?.value).toBe("keep me safe");
    // Included in values because clearOnHide was disabled
    expect(store.getState().values.preservedField).toBe("keep me safe");
  });

  it("prioritizes field-level clearOnHide: false over section-level clearOnHide: true", () => {
    const store = createFormStore({
      initialValues: { fieldOverride: "retain value" },
    });

    const { rerender } = render(
      <FormProvider store={store}>
        <SectionProvider visible={true} clearOnHide={true}>
          <TestInput
            name="fieldOverride"
            label="Field Override"
            defaultValue=""
            clearOnHide={false}
          />
        </SectionProvider>
      </FormProvider>
    );

    // Section becomes hidden
    rerender(
      <FormProvider store={store}>
        <SectionProvider visible={false} clearOnHide={true}>
          <TestInput
            name="fieldOverride"
            label="Field Override"
            defaultValue=""
            clearOnHide={false}
          />
        </SectionProvider>
      </FormProvider>
    );

    // Field is unmounted, but value is retained due to field-level override
    expect(store.getFieldState("fieldOverride")?.value).toBe("retain value");
  });

  it("preserves field's own condition when parent section is restored", () => {
    const store = createFormStore();

    // Field has selfVisible: false, parentVisible: true
    store.registerField("conditionalField", {
      defaultValue: "",
      visible: false, // Intrinsic condition evaluates to false
      parentVisible: true,
    });

    expect(store.getFieldState("conditionalField")?.effectiveVisible).toBe(false);

    // Ancestor section is hidden
    store.setFieldParentVisibility("conditionalField", false);
    expect(store.getFieldState("conditionalField")?.parentVisible).toBe(false);
    expect(store.getFieldState("conditionalField")?.effectiveVisible).toBe(false);

    // Ancestor section is restored to visible
    store.setFieldParentVisibility("conditionalField", true);
    expect(store.getFieldState("conditionalField")?.parentVisible).toBe(true);
    // Intrinsic selfVisible was false, so it REMAINS false
    expect(store.getFieldState("conditionalField")?.selfVisible).toBe(false);
    expect(store.getFieldState("conditionalField")?.effectiveVisible).toBe(false);
  });
});