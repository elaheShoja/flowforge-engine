/* @vitest-environment jsdom */

import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import {
  Form,
  Input,
  Checkbox,
  Switch,
  createConnectedField,
} from "../../index";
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

  it("handles Checkbox and Switch boolean state mutations seamlessly", () => {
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

    expect(handleSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        agreed: true,
        notifications: false,
      }),
      expect.anything()
    );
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

    const input = screen.getByLabelText("Email Address *");

    fireEvent.blur(input);

    await waitFor(() => {
      expect(screen.getByText("This field is required.")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTestId("submit-btn"));
    expect(handleSubmit).not.toHaveBeenCalled();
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

    expect(handleSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ score: 5 }),
      expect.anything()
    );
  });
});