/* @vitest-environment jsdom */

import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, cleanup, fireEvent, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { Form } from "../index";
import { useFormStatus } from "../useFormStatus";
import { Input, Checkbox } from "../../components";
import { FormServiceRegistry } from "../../registries/FormServiceRegistry";

afterEach(() => {
  cleanup();
});

describe("Phase 4: Modernized Form Core (Without FormField)", () => {
  it("renders child inputs directly and binds initial values to native FieldWrapper", () => {
    render(
      <Form initialValues={{ username: "flowforge_user" }}>
        <Input name="username" label="Username" data-testid="username-input" />
      </Form>
    );

    const input = screen.getByTestId("username-input") as HTMLInputElement;
    expect(input.value).toBe("flowforge_user");
    expect(screen.getByText("Username")).toBeInTheDocument();
  });

  it("updates field state independently on change without re-rendering sibling fields", () => {
    render(
      <Form initialValues={{ firstName: "John", lastName: "Doe" }}>
        <Input name="firstName" label="First Name" data-testid="first-name-input" />
        <Input name="lastName" label="Last Name" data-testid="last-name-input" />
      </Form>
    );

    const firstNameInput = screen.getByTestId("first-name-input") as HTMLInputElement;
    const lastNameInput = screen.getByTestId("last-name-input") as HTMLInputElement;

    fireEvent.change(firstNameInput, { target: { value: "Jane" } });

    expect(firstNameInput.value).toBe("Jane");
    expect(lastNameInput.value).toBe("Doe");
  });

  it("extracts boolean values from Checkbox components correctly", () => {
    render(
      <Form initialValues={{ agree: false }}>
        <Checkbox name="agree" label="Terms" data-testid="agree-checkbox" />
      </Form>
    );

    const checkbox = screen.getByTestId("agree-checkbox") as HTMLInputElement;
    expect(checkbox.checked).toBe(false);

    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);
  });

  it("prioritizes initialValues over field defaultValue", () => {
    render(
      <Form initialValues={{ role: "admin" }}>
        <Input name="role" defaultValue="guest" data-testid="role-input" />
      </Form>
    );

    const input = screen.getByTestId("role-input") as HTMLInputElement;
    expect(input.value).toBe("admin");
  });

  it("falls back to field defaultValue when initialValues does not supply the key", () => {
    render(
      <Form initialValues={{}}>
        <Input name="role" defaultValue="guest" data-testid="role-input" />
      </Form>
    );

    const input = screen.getByTestId("role-input") as HTMLInputElement;
    expect(input.value).toBe("guest");
  });

  it("validates required fields on blur and blocks submission if invalid", async () => {
    const handleSubmit = vi.fn();

    render(
      <Form onSubmit={handleSubmit}>
        <Input name="email" label="Email" required data-testid="email-input" />
        <button type="submit" data-testid="submit-btn">
          Submit
        </button>
      </Form>
    );

    const input = screen.getByTestId("email-input");
    const submitBtn = screen.getByTestId("submit-btn");

    // Trigger blur on empty required field
    fireEvent.blur(input);

    await waitFor(() => {
      expect(screen.getByText("This field is required.")).toBeInTheDocument();
    });

    fireEvent.click(submitBtn);

    // Form submission must be blocked
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it("executes beforeSubmit, merges submitParam, and submits valid data", async () => {
    const handleSubmit = vi.fn();
    const beforeSubmit = vi.fn((context, values) => ({
      ...values,
      ...(context.submitParam ?? {}),
      trimmedName: String(values.name ?? "").trim(),
    }));

    render(
      <Form
        initialValues={{ name: "  FlowForge Engine  " }}
        submitParam={{ tenantId: "tenant-100" }}
        beforeSubmit={beforeSubmit}
        onSubmit={handleSubmit}
      >
        <Input name="name" data-testid="name-input" />
        <button type="submit" data-testid="submit-btn">
          Submit
        </button>
      </Form>
    );

    fireEvent.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(beforeSubmit).toHaveBeenCalled();
      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          submitParam: { tenantId: "tenant-100" },
          submittedValues: expect.objectContaining({
            name: "  FlowForge Engine  ",
            trimmedName: "FlowForge Engine",
            tenantId: "tenant-100",
          }),
        }),
        expect.objectContaining({
          name: "  FlowForge Engine  ",
          trimmedName: "FlowForge Engine",
          tenantId: "tenant-100",
        })
      );
    });
  });

  it("submits using an injectable FormServiceRegistry instance", async () => {
    const serviceRegistry = new FormServiceRegistry();
    const serviceHandler = vi.fn().mockResolvedValue({ success: true, id: 99 });
    serviceRegistry.register("documents.save", serviceHandler);

    const onSuccess = vi.fn();

    render(
      <Form
        initialValues={{ title: "Spec Document" }}
        submitService="documents.save"
        serviceRegistry={serviceRegistry}
        onSubmitSuccess={onSuccess}
      >
        <Input name="title" data-testid="title-input" />
        <button type="submit" data-testid="submit-btn">
          Submit
        </button>
      </Form>
    );

    fireEvent.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(serviceHandler).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Spec Document" }),
        expect.objectContaining({
          action: "service",
          serviceName: "documents.save",
          submittedValues: expect.objectContaining({ title: "Spec Document" }),
        })
      );

      expect(onSuccess).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "service",
          serviceName: "documents.save",
        }),
        { success: true, id: 99 }
      );
    });
  });

  it("tracks submission state using useFormStatus without value re-renders", async () => {
    let resolveSubmit: (val: any) => void = () => {};
    const deferredSubmit = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveSubmit = resolve;
        })
    );

    function SubmitButton() {
      const { isSubmitting } = useFormStatus();
      return (
        <button type="submit" data-testid="submit-status-btn" disabled={isSubmitting}>
          {isSubmitting ? "Submitting..." : "Save"}
        </button>
      );
    }

    render(
      <Form onSubmit={deferredSubmit}>
        <Input name="item" data-testid="item-input" />
        <SubmitButton />
      </Form>
    );

    const submitBtn = screen.getByTestId("submit-status-btn");
    expect(submitBtn).toHaveTextContent("Save");
    expect(submitBtn).not.toBeDisabled();

    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(submitBtn).toHaveTextContent("Submitting...");
      expect(submitBtn).toBeDisabled();
    });

    resolveSubmit({ ok: true });

    await waitFor(() => {
      expect(submitBtn).toHaveTextContent("Save");
      expect(submitBtn).not.toBeDisabled();
    });
  });
});