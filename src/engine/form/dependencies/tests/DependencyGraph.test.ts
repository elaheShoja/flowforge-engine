import { describe, it, expect, vi } from "vitest";
import { DependencyGraph } from "../DependencyGraph";
import { createFormStore } from "../../core/FormStore";

describe("Phase 4: DependencyGraph Reactive Orchestration", () => {
  it("dynamically hides target field and purges value when clearOnHide is true", () => {
    const store = createFormStore({
      initialValues: { hasTaxId: false, taxId: "TAX-12345" },
      clearOnHide: true,
    });

    // Register fields in store with clean default values
    store.registerField("hasTaxId", { defaultValue: false });
    store.registerField("taxId", { defaultValue: "" });

    const graph = new DependencyGraph(store);

    graph.register({
      targetField: "taxId",
      rule: { field: "hasTaxId", operator: "equals", value: true },
    });

    // Initial state: hasTaxId is false -> taxId should be hidden and cleared to defaultValue ("")
    expect(store.getFieldState("taxId")?.visible).toBe(false);
    expect(store.getFieldValue("taxId")).toBe("");

    // Toggle hasTaxId to true -> taxId becomes visible
    store.setFieldValue("hasTaxId", true);
    expect(store.getFieldState("taxId")?.visible).toBe(true);

    // User types into taxId
    store.setFieldValue("taxId", "TAX-99999");
    expect(store.getFieldValue("taxId")).toBe("TAX-99999");

    // Toggle hasTaxId back to false -> taxId purges value back to defaultValue ("")
    store.setFieldValue("hasTaxId", false);
    expect(store.getFieldState("taxId")?.visible).toBe(false);
    expect(store.getFieldValue("taxId")).toBe("");

    graph.destroy();
  });

  it("dynamically toggles disabled state on target fields", () => {
    const store = createFormStore({
      initialValues: { lockAccount: false, username: "john" },
    });

    store.registerField("lockAccount", { defaultValue: false });
    store.registerField("username", { defaultValue: "john" });

    const graph = new DependencyGraph(store);

    graph.register({
      targetField: "username",
      rule: [
        {
          type: "disabled",
          when: { field: "lockAccount", operator: "equals", value: true },
        },
      ],
    });

    expect(store.getFieldState("username")?.disabled).toBe(false);

    store.setFieldValue("lockAccount", true);
    expect(store.getFieldState("username")?.disabled).toBe(true);

    store.setFieldValue("lockAccount", false);
    expect(store.getFieldState("username")?.disabled).toBe(false);

    graph.destroy();
  });

  it("cascades option updates and resets child value when parent changes without reentrancy recursion", () => {
    const store = createFormStore({
      initialValues: { country: "DE", city: "Berlin" },
    });

    store.registerField("country", { defaultValue: "DE" });
    store.registerField("city", { defaultValue: "" });

    const graph = new DependencyGraph(store);
    const onOptionsChange = vi.fn();

    const optionsMap = {
      DE: [
        { value: "Berlin", label: "Berlin" },
        { value: "Hamburg", label: "Hamburg" },
      ],
      FR: [
        { value: "Paris", label: "Paris" },
        { value: "Lyon", label: "Lyon" },
      ],
    };

    graph.register({
      targetField: "city",
      rule: [
        {
          type: "filterOptions",
          parentField: "country",
          optionsMap,
          resetOnChange: true,
        },
      ],
      onDynamicOptionsChange: onOptionsChange,
    });

    // Initial check passes DE options
    expect(onOptionsChange).toHaveBeenCalledWith(optionsMap.DE);

    // User selects a city
    store.setFieldValue("city", "Berlin");
    expect(store.getFieldValue("city")).toBe("Berlin");

    // Change country to FR -> triggers options update and resets child city selection to defaultValue ("")
    store.setFieldValue("country", "FR");

    expect(onOptionsChange).toHaveBeenCalledWith(optionsMap.FR);
    expect(store.getFieldValue("city")).toBe("");

    graph.destroy();
  });
});