/* @vitest-environment jsdom */


import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import {
  Form,
} from "../../index";
import {
  Input,
  Checkbox,
  Switch,
  createConnectedField,
} from "../../components";
import { Layout } from "@/engine/components";

afterEach(() => {
  cleanup();
});

describe("Phase 2: Connected Controls & Custom Field API", () => {
  it("renders Input directly in Layout without FormField and binds initial values", () => {
    render(
      <Form initialValues={{ username: "flowforge_dev" }}>
        <Layout columns={12}>
          <Input name="username" label="Username" helperText="Your username" />
        </Layout>
      </Form>
    );

    const input = screen.getByLabelText("Username") as HTMLInputElement;
    expect(input).toBeInTheDocument();
    expect(input.value).toBe("flowforge_dev");
    expect(screen.getByText("Your username")).toBeInTheDocument();
  });

  it("handles Checkbox and Switch boolean state mutations seamlessly", async () => {
    const handleSubmit = vi.fn();

    render(
      <Form
        initialValues={{ agreed: false, notifications: true }}
        onSubmit={handleSubmit}
      >
        <Layout columns={12}>
          <Checkbox name="agreed" label="I Agree" />
          <Switch name="notifications" label="Enable Notifications" />
          <button type="submit" data-testid="submit-btn">
            Submit
          </button>
        </Layout>
      </Form>
    );

    const checkbox = screen.getByLabelText("I Agree") as HTMLInputElement;
    const switchInput = screen.getByLabelText("Enable Notifications") as HTMLInputElement;

    expect(checkbox.checked).toBe(false);
    expect(switchInput.checked).toBe(true);

    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);

    fireEvent.click(switchInput);
    expect(switchInput.checked).toBe(false);

    fireEvent.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          submittedValues: expect.objectContaining({
            agreed: true,
            notifications: false,
          }),
        }),
        expect.objectContaining({
          agreed: true,
          notifications: false,
        })
      );
    });
  });

  it("validates required fields using built-in FieldWrapper error presentation", async () => {
    const handleSubmit = vi.fn();

    render(
      <Form onSubmit={handleSubmit}>
        <Layout columns={12}>
          <Input name="email" label="Email Address" required />
          <button type="submit" data-testid="submit-btn">
            Submit
          </button>
        </Layout>
      </Form>
    );

    const input = screen.getByLabelText(/Email Address/i);

    fireEvent.blur(input);

    await waitFor(() => {
      expect(screen.getByText("This field is required.")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(handleSubmit).not.toHaveBeenCalled();
    });
  });

  it("creates custom connected fields via createConnectedField with full store integration", async () => {
    function RatingWidget({
      value = 0,
      onChange,
      error,
    }: {
      name?: string;
      value?: number;
      onChange?: (val: number) => void;
      error?: string;
    }) {
      return (
        <div data-testid="rating-widget">
          <button
            type="button"
            data-testid="star-5"
            onClick={() => onChange?.(5)}
          >
            5 Stars
          </button>
          <span data-testid="rating-val">{value}</span>
          {error && <span data-testid="rating-error">{error}</span>}
        </div>
      );
    }

    const FormRating = createConnectedField(RatingWidget, {
      defaultValue: 0,
      valueExtractor: (val) => Number(val),
    });

    const handleSubmit = vi.fn();

    render(
      <Form initialValues={{ score: 1 }} onSubmit={handleSubmit}>
        <FormRating name="score" />
        <button type="submit" data-testid="submit-btn">
          Save
        </button>
      </Form>
    );

    expect(screen.getByTestId("rating-val")).toHaveTextContent("1");

    fireEvent.click(screen.getByTestId("star-5"));
    expect(screen.getByTestId("rating-val")).toHaveTextContent("5");

    fireEvent.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          submittedValues: expect.objectContaining({ score: 5 }),
        }),
        expect.objectContaining({ score: 5 })
      );
    });
  });
});

describe("Form Compound API & Nested Form.Layout", () => {
  it("renders compound Form.* controls inside nested Form.Layout grids and submits updated values", async () => {
    const handleSubmit = vi.fn();

    render(
      <Form
        initialValues={{
          firstName: "Elahe",
          region: "de",
          newsletter: false,
          tier: "pro",
        }}
        onSubmit={handleSubmit}
      >
        <Form.Layout columns={12} gap="md">
          <Form.Layout.Item colSpan={{ base: 12, md: 6 }}>
            <Form.Layout columns={2} gap="sm" bordered>
              <Form.Layout.Item colSpan={1}>
                <Form.Input name="firstName" label="First Name" required />
              </Form.Layout.Item>
              <Form.Layout.Item colSpan={1}>
                <Form.InputType
                  name="email"
                  type="email"
                  label="Work Email"
                  rules={[{ type: "email" }]}
                />
              </Form.Layout.Item>
              <Form.Layout.Item colSpan={2}>
                <Form.Select
                  name="region"
                  label="Region"
                  options={[
                    { value: "de", label: "Germany" },
                    { value: "us", label: "United States" },
                  ]}
                />
              </Form.Layout.Item>
            </Form.Layout>
          </Form.Layout.Item>

          <Form.Layout.Item colSpan={{ base: 12, md: 6 }}>
            <Form.Layout columns={1} gap="sm" bordered>
              <Form.Layout.Item colSpan={1}>
                <Form.Switch name="newsletter" label="Subscribe to Updates" />
              </Form.Layout.Item>
              <Form.Layout.Item colSpan={1}>
                <Form.Checkbox name="accepted" label="Accept Terms" />
              </Form.Layout.Item>
              <Form.Layout.Item colSpan={1}>
                <Form.Radio name="priorityTier" label="Priority Tier" />
              </Form.Layout.Item>
              <Form.Layout.Item colSpan={1}>
                <Form.Textarea name="notes" label="Notes" rows={2} />
              </Form.Layout.Item>
            </Form.Layout>
          </Form.Layout.Item>
        </Form.Layout>

        <button type="submit" data-testid="compound-submit-btn">
          Submit Compound Form
        </button>
      </Form>
    );

    const firstNameInput = screen.getByLabelText(/First Name/i) as HTMLInputElement;
    expect(firstNameInput.value).toBe("Elahe");

    fireEvent.change(firstNameInput, { target: { value: "Updated Name" } });
    fireEvent.change(screen.getByLabelText("Work Email"), {
      target: { value: "team@flowforge.dev" },
    });
    fireEvent.click(screen.getByLabelText("Subscribe to Updates"));
    fireEvent.click(screen.getByLabelText("Accept Terms"));
    fireEvent.change(screen.getByLabelText("Notes"), {
      target: { value: "Nested layout verified" },
    });

    fireEvent.click(screen.getByTestId("compound-submit-btn"));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          submittedValues: expect.objectContaining({
            firstName: "Updated Name",
            email: "team@flowforge.dev",
            region: "de",
            newsletter: true,
            accepted: true,
            notes: "Nested layout verified",
          }),
        }),
        expect.objectContaining({
          firstName: "Updated Name",
          email: "team@flowforge.dev",
          region: "de",
          newsletter: true,
          accepted: true,
          notes: "Nested layout verified",
        })
      );
    });
  });

  it("supports Form.createField inside nested Form.Layout with shared FormStore state", async () => {
    function PrioritySelector({
      value = "normal",
      onChange,
    }: {
      name?: string;
      value?: string;
      onChange?: (val: string) => void;
    }) {
      return (
        <div>
          <span data-testid="priority-value">{value}</span>
          <button
            type="button"
            data-testid="set-high-priority"
            onClick={() => onChange?.("high")}
          >
            Set High
          </button>
        </div>
      );
    }

    const FormPriority = Form.createField(PrioritySelector, {
      defaultValue: "normal",
    });

    const handleSubmit = vi.fn();

    render(
      <Form onSubmit={handleSubmit}>
        <Form.Layout columns={12} gap="md">
          <Form.Layout.Item colSpan={12}>
            <Form.Layout columns={2} gap="sm">
              <Form.Layout.Item colSpan={1}>
                <Form.Input name="ticketTitle" label="Ticket Title" />
              </Form.Layout.Item>
              <Form.Layout.Item colSpan={1}>
                <FormPriority name="priority" />
              </Form.Layout.Item>
            </Form.Layout>
          </Form.Layout.Item>
        </Form.Layout>
        <button type="submit" data-testid="priority-submit-btn">
          Save Ticket
        </button>
      </Form>
    );

    fireEvent.change(screen.getByLabelText("Ticket Title"), {
      target: { value: "Grid alignment fix" },
    });
    fireEvent.click(screen.getByTestId("set-high-priority"));
    expect(screen.getByTestId("priority-value")).toHaveTextContent("high");

    fireEvent.click(screen.getByTestId("priority-submit-btn"));

    await waitFor(() => {
      expect(handleSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          submittedValues: expect.objectContaining({
            ticketTitle: "Grid alignment fix",
            priority: "high",
          }),
        }),
        expect.objectContaining({
          ticketTitle: "Grid alignment fix",
          priority: "high",
        })
      );
    });
  });
});

