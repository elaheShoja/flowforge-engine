
/* @vitest-environment jsdom */

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { FormRenderer } from "../FormRenderer";
import type { FormSchema } from "../schemaTypes";
import { FormServiceRegistry } from "../../registries/FormServiceRegistry";

beforeEach(() => {
  cleanup();
});

describe("FormRenderer (Metadata-to-JSX Compiler)", () => {
  it("compiles a container-centric schema into FlowForge Layout and Form controls directly", () => {
    const schema: FormSchema = {
      title: "Company Registration",
      layout: { columns: 12, gap: "md" },
      children: [
        {
          type: "field",
          name: "companyName",
          component: "input",
          label: "Company Name",
          colSpan: 8,
          placeholder: "Acme Corp",
        },
        {
          type: "field",
          name: "country",
          component: "select",
          label: "Country",
          colSpan: 4,
          props: {
            options: [
              { value: "de", label: "Germany" },
              { value: "us", label: "USA" },
            ],
          },
        },
      ],
    };

    render(<FormRenderer schema={schema} initialValues={{ companyName: "Initech" }} />);

    expect(screen.getByText("Company Registration")).toBeInTheDocument();
    expect(screen.getByLabelText("Company Name")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Initech")).toBeInTheDocument();
    expect(screen.getByText("Country")).toBeInTheDocument();
  });

  it("handles multi-level nested layouts and column spans without extra wrapper nodes", () => {
    const schema: FormSchema = {
      layout: { columns: 12, gap: "lg" },
      children: [
        {
          type: "layout",
          colSpan: 12,
          layout: { columns: 6, gap: "sm" },
          children: [
            {
              type: "field",
              name: "street",
              component: "input",
              label: "Street",
              colSpan: 4,
            },
            {
              type: "field",
              name: "zip",
              component: "input",
              label: "ZIP",
              colSpan: 2,
            },
          ],
        },
      ],
    };

    const { container } = render(<FormRenderer schema={schema} />);

    expect(container.querySelector(".ff-layout--cols-12")).toBeInTheDocument();
    expect(container.querySelector(".ff-layout--cols-6")).toBeInTheDocument();
    expect(screen.getByLabelText("Street")).toBeInTheDocument();
    expect(screen.getByLabelText("ZIP")).toBeInTheDocument();
  });

  it("renders collapsible sections and toggles visibility via logical condition", async () => {
    const schema: FormSchema = {
      layout: { columns: 12 },
      children: [
        {
          type: "field",
          name: "hasTaxId",
          component: "checkbox",
          label: "Has Tax ID",
          colSpan: 12,
        },
        {
          type: "section",
          title: "Tax Information",
          collapsible: true,
          colSpan: 12,
          condition: { field: "hasTaxId", operator: "equals", value: true },
          children: [
            {
              type: "field",
              name: "taxNumber",
              component: "input",
              label: "Tax Number",
            },
          ],
        },
      ],
    };

    render(<FormRenderer schema={schema} initialValues={{ hasTaxId: false }} />);

    // Tax information section should be logically hidden initially
    expect(screen.queryByText("Tax Information")).not.toBeInTheDocument();

    // Check the box
    const checkbox = screen.getByLabelText("Has Tax ID");
    fireEvent.click(checkbox);

    // Section appears
    await waitFor(() => {
      expect(screen.getByText("Tax Information")).toBeInTheDocument();
      expect(screen.getByLabelText("Tax Number")).toBeInTheDocument();
    });
  });

  it("submits schema metadata through an injected FormServiceRegistry", async () => {
    const serviceRegistry = new FormServiceRegistry();
    const mockHandler = vi.fn().mockResolvedValue({ status: 200 });
    serviceRegistry.register("agency.register", mockHandler);

    const schema: FormSchema = {
      submitService: "agency.register",
      submitParam: { tenant: "org-1" },
      children: [
        {
          type: "field",
          name: "email",
          component: "input",
          label: "Email",
          defaultValue: "contact@acme.com",
        },
      ],
    };

    render(
      <FormRenderer
        schema={schema}
        serviceRegistry={serviceRegistry}
        actions={
          <button type="submit" data-testid="submit-btn">
            Submit
          </button>
        }
      />
    );

    fireEvent.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(mockHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          email: "contact@acme.com",
          submitParam: { tenant: "org-1" },
        }),
        expect.objectContaining({
          action: "service",
          serviceName: "agency.register",
          submittedValues: expect.objectContaining({
            email: "contact@acme.com",
            submitParam: { tenant: "org-1" },
          }),
        })
      );
    });
  });
});
