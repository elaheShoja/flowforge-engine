/* @vitest-environment jsdom */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import {
  FormComponentRegistry,
  formComponentRegistry,
  defaultEventValueExtractor,
  booleanValueExtractor,
  registerDefaultComponents,
  FormServiceRegistry,
  formServiceRegistry,
} from "../index";

import { createConnectedField } from "../../components";

import { Form } from "../../core";

beforeEach(() => {
  cleanup();
});

describe("FormComponentRegistry Unit Tests", () => {
  it("initializes an empty registry when no registrations are provided", () => {
    const registry = new FormComponentRegistry();
    expect(registry.getNames()).toHaveLength(0);
  });

  it("registers and retrieves components with case-insensitive keys", () => {
    const registry = new FormComponentRegistry();
    const DummyComponent = () => <div data-testid="dummy">Dummy</div>;

    registry.register("CustomWidget", {
      component: DummyComponent,
      defaultValue: "custom-default",
      withWrapper: true,
    });

    expect(registry.has("customwidget")).toBe(true);
    expect(registry.has("CUSTOMWIDGET")).toBe(true);
    expect(registry.has("CustomWidget")).toBe(true);

    const adapter = registry.get("customwidget");
    expect(adapter).toBeDefined();
    expect(adapter?.defaultValue).toBe("custom-default");
    expect(adapter?.component).toBe(DummyComponent);
  });

  it("unregisters components cleanly", () => {
    const registry = new FormComponentRegistry();
    const DummyComponent = () => <div>Dummy</div>;

    registry.register("temp", { component: DummyComponent });
    expect(registry.has("temp")).toBe(true);

    const removed = registry.unregister("temp");
    expect(removed).toBe(true);
    expect(registry.has("temp")).toBe(false);
  });

  it("clears all components on clear()", () => {
    const registry = new FormComponentRegistry();
    const DummyComponent = () => <div>Dummy</div>;

    registry.register("comp1", { component: DummyComponent });
    registry.register("comp2", { component: DummyComponent });
    expect(registry.getNames()).toHaveLength(2);

    registry.clear();
    expect(registry.getNames()).toHaveLength(0);
    expect(registry.get("comp1")).toBeUndefined();
  });

  it("throws when registering with an invalid component name", () => {
    const registry = new FormComponentRegistry();
    const Dummy = () => <div />;

    expect(() => {
      registry.register("" as any, { component: Dummy });
    }).toThrow("[FormComponentRegistry]");

    expect(() => {
      registry.register(null as any, { component: Dummy });
    }).toThrow("[FormComponentRegistry]");
  });
});

describe("Value Extractors", () => {
  it("defaultEventValueExtractor extracts target.value from native change events", () => {
    const event = {
      target: {
        value: "user typed text",
        type: "text",
      },
    };
    expect(defaultEventValueExtractor(event)).toBe("user typed text");
  });

  it("defaultEventValueExtractor extracts target.checked for checkbox inputs", () => {
    const event = {
      target: {
        checked: true,
        type: "checkbox",
      },
    };
    expect(defaultEventValueExtractor(event)).toBe(true);
  });

  it("defaultEventValueExtractor returns direct primitive values unchanged", () => {
    expect(defaultEventValueExtractor("direct-string")).toBe("direct-string");
    expect(defaultEventValueExtractor(12345)).toBe(12345);
    expect(defaultEventValueExtractor(["tag1", "tag2"])).toEqual(["tag1", "tag2"]);
  });

  it("booleanValueExtractor correctly normalizes events and boolean values", () => {
    expect(booleanValueExtractor({ target: { checked: true, type: "checkbox" } })).toBe(true);
    expect(booleanValueExtractor({ target: { checked: false, type: "checkbox" } })).toBe(false);
    expect(booleanValueExtractor(true)).toBe(true);
    expect(booleanValueExtractor(false)).toBe(false);
    expect(booleanValueExtractor(null)).toBe(false);
  });
});

describe("Default FlowForge Component Registrations", () => {
  it("ambient formComponentRegistry contains all 8 FlowForge standard controls", () => {
    const expectedControls = [
      "input",
      "input-type",
      "textarea",
      "select",
      "checkbox",
      "switch",
      "radio",
      "groupinput",
    ];

    expectedControls.forEach((controlName) => {
      expect(formComponentRegistry.has(controlName)).toBe(true);
      const adapter = formComponentRegistry.get(controlName);
      expect(adapter).toBeDefined();
      expect(adapter?.component).toBeDefined();
    });
  });

  it("can seed a fresh FormComponentRegistry instance with standard components", () => {
    const isolatedRegistry = new FormComponentRegistry();
    expect(isolatedRegistry.has("input")).toBe(false);

    registerDefaultComponents(isolatedRegistry);
    expect(isolatedRegistry.has("input")).toBe(true);
    expect(isolatedRegistry.has("textarea")).toBe(true);
    expect(isolatedRegistry.has("select")).toBe(true);
  });
});

describe("FormComponentRegistry Integration with Form & FormField", () => {
  it("dynamically resolves and renders a registered custom component", async () => {
    const customRegistry = new FormComponentRegistry();

    interface CustomColorPickerProps {
      id?: string;
      name?: string;
      value?: string;
      onChange?: (val: string) => void;
    }

    const ColorPicker: React.FC<CustomColorPickerProps> = ({ id, value, onChange }) => (
      <input
        type="color"
        id={id}
        data-testid="color-picker"
        value={value || "#000000"}
        onChange={(e) => onChange?.(e.target.value)}
      />
    );

    const ConnectedColorPicker = createConnectedField(ColorPicker, {
      defaultValue: "#ff0000",
      valueExtractor: defaultEventValueExtractor,
    });

    customRegistry.register("color", {
      component: ConnectedColorPicker,
      defaultValue: "#ff0000",
      valueExtractor: defaultEventValueExtractor,
    });

    const adapter = customRegistry.get("color");
    expect(adapter).toBeDefined();
    const ResolvedComponent = adapter!.component;

    const handleSubmit = vi.fn();

    render(
      <Form initialValues={{ brandColor: "#ff0000" }} onSubmit={handleSubmit}>
        <ResolvedComponent name="brandColor" />
        <button type="submit" data-testid="submit-btn">
          Save
        </button>
      </Form>
    );

    const picker = screen.getByTestId("color-picker") as HTMLInputElement;
    expect(picker.value).toBe("#ff0000");

    fireEvent.change(picker, { target: { value: "#00ff00" } });
    expect(picker.value).toBe("#00ff00");

    fireEvent.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          submittedValues: expect.objectContaining({ brandColor: "#00ff00" }),
        }),
        expect.objectContaining({ brandColor: "#00ff00" })
      );
    });
  });
});

describe("FormServiceRegistry Unit Tests", () => {
  let registry: FormServiceRegistry;

  beforeEach(() => {
    registry = new FormServiceRegistry();
  });

  it("registers and retrieves service handlers case-insensitively", () => {
    const handler = vi.fn().mockResolvedValue({ success: true });

    registry.register("agency.create", handler);

    expect(registry.has("agency.create")).toBe(true);
    expect(registry.has("AGENCY.CREATE")).toBe(true);
    expect(registry.has("  Agency.Create  ")).toBe(true);

    const resolved = registry.get("agency.create");
    expect(resolved).toBe(handler);
  });

  it("unregisters service handlers cleanly", () => {
    const handler = vi.fn();
    registry.register("user.update", handler);

    expect(registry.has("user.update")).toBe(true);
    const removed = registry.unregister("user.update");

    expect(removed).toBe(true);
    expect(registry.has("user.update")).toBe(false);
    expect(registry.get("user.update")).toBeUndefined();
  });

  it("lists all registered service names", () => {
    registry.register("serviceA", vi.fn());
    registry.register("serviceB", vi.fn());

    expect(registry.getNames()).toEqual(["servicea", "serviceb"]);
  });

  it("clears all registered services on clear()", () => {
    registry.register("serviceA", vi.fn());
    registry.register("serviceB", vi.fn());

    registry.clear();
    expect(registry.getNames()).toHaveLength(0);
    expect(registry.has("serviceA")).toBe(false);
  });

  it("throws validation errors for invalid service names or handlers", () => {
    expect(() => {
      registry.register("" as any, vi.fn());
    }).toThrow("[FormServiceRegistry]");

    expect(() => {
      registry.register("invalid", "not-a-function" as any);
    }).toThrow("[FormServiceRegistry]");
  });

  it("provides an ambient default instance", () => {
    expect(formServiceRegistry).toBeInstanceOf(FormServiceRegistry);
  });
});

