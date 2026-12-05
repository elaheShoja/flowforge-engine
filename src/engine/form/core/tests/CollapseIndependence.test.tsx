/* @vitest-environment jsdom */

import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup } from "@testing-library/react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { Form } from "../index";
import { Input } from "../../components";
import { Collapse, CollapseGroup } from "@/engine/components";

afterEach(() => {
  cleanup();
});

describe("Collapse vs. Visibility Independence Invariant", () => {
  it("never purges field values or triggers clearOnHide when a Collapse drawer is closed", async () => {
    const handleSubmit = vi.fn();

    render(
      <Form
        initialValues={{ orgName: "Acme Corp", taxId: "TAX-9988" }}
        clearOnHide={true} // Global clearOnHide is active
        onSubmit={handleSubmit}
      >
        <Collapse id="org-details" title="Organization Details" defaultOpen={true}>
          <Input name="orgName" label="Company Name" data-testid="org-name-input" />
          <Input name="taxId" label="Tax Identifier" data-testid="tax-id-input" />
        </Collapse>

        <button type="submit" data-testid="submit-btn">
          Submit Form
        </button>
      </Form>
    );

    const orgInput = screen.getByTestId("org-name-input") as HTMLInputElement;
    const taxInput = screen.getByTestId("tax-id-input") as HTMLInputElement;

    expect(orgInput.value).toBe("Acme Corp");
    expect(taxInput.value).toBe("TAX-9988");

    // Click the Collapse header button to fold the drawer closed
    const collapseHeader = screen.getByRole("button", { name: /Organization Details/i });
    fireEvent.click(collapseHeader);

    // Verify aria-expanded toggled to false
    expect(collapseHeader).toHaveAttribute("aria-expanded", "false");

    // The fields must NOT be cleared! They remain mounted in DOM and active in FormStore
    expect(orgInput.value).toBe("Acme Corp");
    expect(taxInput.value).toBe("TAX-9988");

    // Submit while collapsed
    fireEvent.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledTimes(1);
      const [, submittedValues] = handleSubmit.mock.calls[0];
      expect(submittedValues).toMatchObject({
        orgName: "Acme Corp",
        taxId: "TAX-9988",
      });
    });
  });

  it("preserves field values across multiple accordion switches in CollapseGroup", async () => {
    const handleSubmit = vi.fn();

    render(
      <Form
        initialValues={{ tab1Text: "Tab 1 Data", tab2Text: "Tab 2 Data" }}
        onSubmit={handleSubmit}
      >
        <CollapseGroup defaultActiveIds={["panel-1"]}>
          <Collapse id="panel-1" title="Panel 1">
            <Input name="tab1Text" label="Tab 1 Field" data-testid="tab1-input" />
          </Collapse>
          <Collapse id="panel-2" title="Panel 2">
            <Input name="tab2Text" label="Tab 2 Field" data-testid="tab2-input" />
          </Collapse>
        </CollapseGroup>

        <button type="submit" data-testid="submit-btn">
          Save
        </button>
      </Form>
    );

    const tab1Input = screen.getByTestId("tab1-input") as HTMLInputElement;
    const tab2Input = screen.getByTestId("tab2-input") as HTMLInputElement;

    expect(tab1Input.value).toBe("Tab 1 Data");
    expect(tab2Input.value).toBe("Tab 2 Data");

    // Modify Tab 1 value
    fireEvent.change(tab1Input, { target: { value: "Modified Tab 1" } });

    // Switch accordion to Panel 2 (closing Panel 1)
    const panel2Header = screen.getByRole("button", { name: /Panel 2/i });
    fireEvent.click(panel2Header);

    // Modify Tab 2 value
    fireEvent.change(tab2Input, { target: { value: "Modified Tab 2" } });

    // Switch back to Panel 1
    const panel1Header = screen.getByRole("button", { name: /Panel 1/i });
    fireEvent.click(panel1Header);

    // Both values must remain intact
    expect(tab1Input.value).toBe("Modified Tab 1");
    expect(tab2Input.value).toBe("Modified Tab 2");

    fireEvent.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledTimes(1);
      const [, submittedValues] = handleSubmit.mock.calls[0];
      expect(submittedValues).toMatchObject({
        tab1Text: "Modified Tab 1",
        tab2Text: "Modified Tab 2",
      });
    });
  });
});