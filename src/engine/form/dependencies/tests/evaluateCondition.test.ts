import { describe, it, expect } from "vitest";
import {
  evaluateCondition,
  isEmptyValue,
  extractConditionFields,
} from "../evaluateCondition";

describe("evaluateCondition Predicate Evaluator", () => {
  describe("isEmptyValue helper", () => {
    it("recognizes empty values correctly", () => {
      expect(isEmptyValue(undefined)).toBe(true);
      expect(isEmptyValue(null)).toBe(true);
      expect(isEmptyValue("")).toBe(true);
      expect(isEmptyValue("   ")).toBe(true);
      expect(isEmptyValue([])).toBe(true);
      expect(isEmptyValue({})).toBe(true);

      expect(isEmptyValue("content")).toBe(false);
      expect(isEmptyValue(0)).toBe(false);
      expect(isEmptyValue(false)).toBe(false);
      expect(isEmptyValue(["item"])).toBe(false);
    });
  });

  describe("Atomic Operators", () => {
    it("evaluates equals & notEquals", () => {
      const values = { role: "admin", status: "active" };

      expect(evaluateCondition({ field: "role", operator: "equals", value: "admin" }, values)).toBe(true);
      expect(evaluateCondition({ field: "role", operator: "equals", value: "guest" }, values)).toBe(false);
      expect(evaluateCondition({ field: "role", operator: "notEquals", value: "guest" }, values)).toBe(true);
    });

    it("evaluates isEmpty & isNotEmpty", () => {
      const values = { emptyField: "", filledField: "hello" };

      expect(evaluateCondition({ field: "emptyField", operator: "isEmpty" }, values)).toBe(true);
      expect(evaluateCondition({ field: "emptyField", operator: "isNotEmpty" }, values)).toBe(false);
      expect(evaluateCondition({ field: "filledField", operator: "isNotEmpty" }, values)).toBe(true);
    });

    it("evaluates in & notIn", () => {
      const values = { country: "DE" };

      expect(evaluateCondition({ field: "country", operator: "in", value: ["DE", "FR", "IT"] }, values)).toBe(true);
      expect(evaluateCondition({ field: "country", operator: "in", value: ["US", "CA"] }, values)).toBe(false);
      expect(evaluateCondition({ field: "country", operator: "notIn", value: ["US", "CA"] }, values)).toBe(true);
    });

    it("evaluates numeric comparisons", () => {
      const values = { age: 25 };

      expect(evaluateCondition({ field: "age", operator: "greaterThan", value: 18 }, values)).toBe(true);
      expect(evaluateCondition({ field: "age", operator: "greaterThan", value: 30 }, values)).toBe(false);
      expect(evaluateCondition({ field: "age", operator: "greaterThanOrEqual", value: 25 }, values)).toBe(true);
      expect(evaluateCondition({ field: "age", operator: "lessThan", value: 30 }, values)).toBe(true);
      expect(evaluateCondition({ field: "age", operator: "lessThanOrEqual", value: 25 }, values)).toBe(true);
    });

    it("evaluates contains & notContains", () => {
      const values = { email: "user@flowforge.dev", tags: ["dev", "ui"] };

      expect(evaluateCondition({ field: "email", operator: "contains", value: "@flowforge" }, values)).toBe(true);
      expect(evaluateCondition({ field: "email", operator: "notContains", value: "@gmail" }, values)).toBe(true);
      expect(evaluateCondition({ field: "tags", operator: "contains", value: "dev" }, values)).toBe(true);
    });
  });

  describe("Complex Conditions (and, or)", () => {
    const values = { role: "admin", age: 30, country: "DE" };

    it("evaluates nested logical AND", () => {
      const condition = {
        and: [
          { field: "role", operator: "equals" as const, value: "admin" },
          { field: "age", operator: "greaterThan" as const, value: 18 },
        ],
      };

      expect(evaluateCondition(condition, values)).toBe(true);

      const failingCondition = {
        and: [
          { field: "role", operator: "equals" as const, value: "admin" },
          { field: "age", operator: "greaterThan" as const, value: 50 },
        ],
      };

      expect(evaluateCondition(failingCondition, values)).toBe(false);
    });

    it("evaluates nested logical OR", () => {
      const condition = {
        or: [
          { field: "country", operator: "equals" as const, value: "US" },
          { field: "role", operator: "equals" as const, value: "admin" },
        ],
      };

      expect(evaluateCondition(condition, values)).toBe(true);
    });
  });

  describe("extractConditionFields", () => {
    it("extracts all unique observed source fields", () => {
      const condition = {
        and: [
          { field: "country", operator: "equals" as const, value: "DE" },
          {
            or: [
              { field: "role", operator: "equals" as const, value: "admin" },
              { field: "age", operator: "greaterThan" as const, value: 21 },
            ],
          },
        ],
      };

      const fields = extractConditionFields(condition);
      expect(fields.sort()).toEqual(["age", "country", "role"]);
    });
  });
});