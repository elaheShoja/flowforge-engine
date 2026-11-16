/* @vitest-environment jsdom */

import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";

import { Form } from "../../core";
import { Input } from "../../components";
import type { ValidationSchema } from "@/engine/validation";

afterEach(() => {
  cleanup();
});

describe("Validation System Passthrough Delegation", () => {
  it("translates required={true} to standard requiredRule and emits native validation messages", async () => {
    render(
      <Form>
        <Input name="fullName" label="Full Name" required data-testid="name-input" />
      </Form>
    );

    const input = screen.getByTestId("name-input");

    // Trigger blur on empty required field
    fireEvent.blur(input);

    await waitFor(() => {
      // Must match the exact message from FlowForge's requiredRule in @/engine/validation
      expect(screen.getByText("This field is required.")).toBeInTheDocument();
    });
  });

  it("passes custom field-level rules directly to validationRegistry", async () => {
    render(
      <Form>
        <Input
          name="username"
          label="Username"
          rules={[
            { type: "minLength", value: 5, message: "Username must be at least 5 chars." },
          ]}
          data-testid="user-input"
        />
      </Form>
    );

    const input = screen.getByTestId("user-input");

    fireEvent.change(input, { target: { value: "abc" } });
    fireEvent.blur(input);

    await waitFor(() => {
      expect(screen.getByText("Username must be at least 5 chars.")).toBeInTheDocument();
    });
  });

  it("delegates form-level validationSchema to executeValidateSchema", async () => {
    const schema: ValidationSchema = {
      fields: {
        password: {
          rules: [
            { type: "required" },
            { type: "minLength", value: 8, message: "Password too short." },
          ],
        },
      },
    };

    const handleSubmit = vi.fn();

    render(
      <Form validationSchema={schema} onSubmit={handleSubmit}>
        <Input name="password" label="Password" type="password" data-testid="pwd-input" />
        <button type="submit" data-testid="submit-btn">
          Log In
        </button>
      </Form>
    );

    const pwdInput = screen.getByTestId("pwd-input");
    fireEvent.change(pwdInput, { target: { value: "1234" } });
    fireEvent.click(screen.getByTestId("submit-btn"));

    await waitFor(() => {
      expect(screen.getByText("Password too short.")).toBeInTheDocument();
      expect(handleSubmit).not.toHaveBeenCalled();
    });
  });
});