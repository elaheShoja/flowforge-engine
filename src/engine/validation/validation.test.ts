import { describe, expect, it } from "vitest";

import {
  validate,
  validateField,
  validateSchema,
  validationRegistry,
} from "./index";

describe("Field validation", () => {
  it("should validate a field from its configuration", () => {
    const result = validateField(
      "username",
      "Elahe",
      {
        rules: [
          { type: "required" },
          { type: "minLength", value: 5 },
        ],
      },
      validationRegistry
    );

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  it("should return field errors", () => {
    const result = validateField(
      "username",
      "Ela",
      {
        rules: [
          { type: "required" },
          { type: "minLength", value: 5 },
        ],
      },
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);

    expect(result.errors[0]).toMatchObject({
      field: "username",
      path: "username",
      rule: "minLength",
      code: "minLength",
    });
  });

  it("should use the field validation mode", () => {
    const result = validateField(
      "username",
      "",
      {
        mode: "firstError",
        rules: [
          { type: "required" },
          { type: "minLength", value: 5 },
        ],
      },
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].code).toBe("required");
  });

  it("should skip a disabled field", () => {
    const result = validateField(
      "username",
      "",
      {
        enabled: false,
        rules: [
          { type: "required" },
        ],
      },
      validationRegistry
    );

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });
});

describe("Schema validation", () => {
  it("should validate all configured fields", () => {
    const result = validateSchema(
      {
        fields: {
          username: {
            rules: [
              { type: "required" },
              { type: "minLength", value: 5 },
            ],
          },
          email: {
            rules: [
              { type: "required" },
              { type: "email" },
            ],
          },
        },
      },
      {
        username: "Elahe",
        email: "invalid",
      },
      validationRegistry
    );

    expect(result.valid).toBe(false);

    expect(result.fields.username.valid).toBe(true);
    expect(result.fields.email.valid).toBe(false);

    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatchObject({
      field: "email",
      path: "email",
      rule: "email",
      code: "email",
    });
  });

  it("should return a valid result when all fields are valid", () => {
    const result = validateSchema(
      {
        fields: {
          username: {
            rules: [
              { type: "required" },
              { type: "minLength", value: 5 },
            ],
          },
          email: {
            rules: [
              { type: "required" },
              { type: "email" },
            ],
          },
        },
      },
      {
        username: "Elahe",
        email: "elahe@example.com",
      },
      validationRegistry
    );

    expect(result.valid).toBe(true);
    expect(result.errors).toHaveLength(0);

    expect(result.fields.username.valid).toBe(true);
    expect(result.fields.email.valid).toBe(true);
  });

  it("should pass all form values to field validation", () => {
    const result = validateField(
      "email",
      "elahe@example.com",
      {
        rules: [
          { type: "email" },
        ],
      },
      validationRegistry,
      {
        username: "Elahe",
        email: "elahe@example.com",
      }
    );

    expect(result.valid).toBe(true);
  });

  it("should inherit firstError mode from the schema", () => {
    const result = validateSchema(
      {
        mode: "firstError",
        fields: {
          name: {
            rules: [
              { type: "minLength", value: 5 },
              { type: "maxLength", value: 2 },
            ],
          },
        },
      },
      { name: "abc" },
      validationRegistry
    );

    expect(result.fields.name.errors).toHaveLength(1);
    expect(result.fields.name.errors[0].code).toBe("minLength");
  });

  it("should inherit allErrors mode from the schema", () => {
    const result = validateSchema(
      {
        mode: "allErrors",
        fields: {
          name: {
            rules: [
              { type: "minLength", value: 5 },
              { type: "maxLength", value: 2 },
            ],
          },
        },
      },
      { name: "abc" },
      validationRegistry
    );

    expect(result.fields.name.errors).toHaveLength(2);
    expect(result.fields.name.errors.map((error) => error.code)).toEqual([
      "minLength",
      "maxLength",
    ]);
  });

  it("should let field allErrors mode override schema firstError mode", () => {
    const result = validateSchema(
      {
        mode: "firstError",
        fields: {
          name: {
            mode: "allErrors",
            rules: [
              { type: "minLength", value: 5 },
              { type: "maxLength", value: 2 },
            ],
          },
        },
      },
      { name: "abc" },
      validationRegistry
    );

    expect(result.fields.name.errors).toHaveLength(2);
  });

  it("should let field firstError mode override schema allErrors mode", () => {
    const result = validateSchema(
      {
        mode: "allErrors",
        fields: {
          name: {
            mode: "firstError",
            rules: [
              { type: "minLength", value: 5 },
              { type: "maxLength", value: 2 },
            ],
          },
        },
      },
      { name: "abc" },
      validationRegistry
    );

    expect(result.fields.name.errors).toHaveLength(1);
    expect(result.fields.name.errors[0].code).toBe("minLength");
  });

  it("should preserve the default allErrors mode without a schema mode", () => {
    const result = validateSchema(
      {
        fields: {
          name: {
            rules: [
              { type: "minLength", value: 5 },
              { type: "maxLength", value: 2 },
            ],
          },
        },
      },
      { name: "abc" },
      validationRegistry
    );

    expect(result.fields.name.errors).toHaveLength(2);
  });

  it("should resolve schema mode independently for each field", () => {
    const result = validateSchema(
      {
        mode: "firstError",
        fields: {
          inherited: {
            rules: [
              { type: "minLength", value: 5 },
              { type: "maxLength", value: 2 },
            ],
          },
          overridden: {
            mode: "allErrors",
            rules: [
              { type: "minLength", value: 5 },
              { type: "maxLength", value: 2 },
            ],
          },
        },
      },
      { inherited: "abc", overridden: "abc" },
      validationRegistry
    );

    expect(result.fields.inherited.errors).toHaveLength(1);
    expect(result.fields.overridden.errors).toHaveLength(2);
  });
});

describe("Validation", () => {
  describe("required", () => {
    it("should reject undefined", () => {
      const result = validate(
        {
          value: undefined,
          field: "name",
        },
        [{ type: "required" }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("required");
    });

    it("should reject null", () => {
      const result = validate(
        {
          value: null,
          field: "name",
        },
        [{ type: "required" }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
    });

    it("should reject an empty string", () => {
      const result = validate(
        {
          value: "",
          field: "name",
        },
        [{ type: "required" }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
    });

    it("should reject whitespace-only strings", () => {
      const result = validate(
        {
          value: "   ",
          field: "name",
        },
        [{ type: "required" }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
    });

    it("should accept a normal string", () => {
      const result = validate(
        {
          value: "Elahe",
          field: "name",
        },
        [{ type: "required" }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should treat false as a valid value", () => {
      const result = validate(
        {
          value: false,
          field: "active",
        },
        [{ type: "required" }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });

    it("should treat zero as a valid value", () => {
      const result = validate(
        {
          value: 0,
          field: "count",
        },
        [{ type: "required" }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });

    it("should reject an empty array", () => {
      const result = validate(
        {
          value: [],
          field: "items",
        },
        [{ type: "required" }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
    });

    it("should accept a non-empty array", () => {
      const result = validate(
        {
          value: ["a"],
          field: "items",
        },
        [{ type: "required" }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });
  });

  describe("minLength", () => {
    it("should accept a string meeting the minimum length", () => {
      const result = validate(
        {
          value: "Elahe",
          field: "name",
        },
        [{ type: "minLength", value: 5 }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });

    it("should reject a string shorter than the minimum", () => {
      const result = validate(
        {
          value: "Ela",
          field: "name",
        },
        [{ type: "minLength", value: 5 }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("minLength");
    });

    it("should ignore empty values", () => {
      const result = validate(
        {
          value: "",
          field: "name",
        },
        [{ type: "minLength", value: 5 }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });

    it("should include length metadata", () => {
      const result = validate(
        {
          value: "Ela",
          field: "name",
        },
        [{ type: "minLength", value: 5 }],
        validationRegistry
      );

      expect(result.errors[0].metadata).toEqual({
        minLength: 5,
        actualLength: 3,
      });
    });
  });

  describe("maxLength", () => {
    it("should accept a string within the maximum length", () => {
      const result = validate(
        {
          value: "Elahe",
          field: "name",
        },
        [{ type: "maxLength", value: 10 }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });

    it("should reject a string longer than the maximum", () => {
      const result = validate(
        {
          value: "12345678901",
          field: "name",
        },
        [{ type: "maxLength", value: 10 }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("maxLength");
    });

    it("should ignore empty values", () => {
      const result = validate(
        {
          value: "",
          field: "name",
        },
        [{ type: "maxLength", value: 10 }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });
  });

  describe("min", () => {
    it("should accept a value equal to the minimum", () => {
      const result = validate(
        {
          value: 18,
          field: "age",
        },
        [{ type: "min", value: 18 }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });

    it("should accept a value greater than the minimum", () => {
      const result = validate(
        {
          value: 25,
          field: "age",
        },
        [{ type: "min", value: 18 }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });

    it("should reject a value below the minimum", () => {
      const result = validate(
        {
          value: 17,
          field: "age",
        },
        [{ type: "min", value: 18 }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("min");
    });
  });

  describe("max", () => {
    it("should accept a value equal to the maximum", () => {
      const result = validate(
        {
          value: 18,
          field: "age",
        },
        [{ type: "max", value: 18 }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });

    it("should accept a value below the maximum", () => {
      const result = validate(
        {
          value: 17,
          field: "age",
        },
        [{ type: "max", value: 18 }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });

    it("should reject a value above the maximum", () => {
      const result = validate(
        {
          value: 19,
          field: "age",
        },
        [{ type: "max", value: 18 }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("max");
    });
  });

  describe("email", () => {
  it("should accept a valid email", () => {
    const result = validate(
      { value: "elahe@example.com", field: "email" },
      [{ type: "email" }],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("should reject an invalid email", () => {
    const result = validate(
      { value: "elahe@", field: "email" },
      [{ type: "email" }],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("email");
  });

  it("should ignore an empty value", () => {
    const result = validate(
      { value: "", field: "email" },
      [{ type: "email" }],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("should reject incomplete single-character TLDs and malformed email domains", () => {
    const invalidEmails = [
      "elaheshoja@gmail.c",
      "user@domain",
      "user@.com",
      "user@domain..com",
      ".user@gmail.com",
      "user.@gmail.com",
    ];

    for (const invalidEmail of invalidEmails) {
      const result = validate(
        {
          value: invalidEmail,
          field: "email",
        },
        [{ type: "email" }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors[0]?.code).toBe("email");
    }

    const validResult = validate(
      {
        value: "elaheshoja.p@gmail.com",
        field: "email",
      },
      [{ type: "email" }],
      validationRegistry
    );

    expect(validResult.valid).toBe(true);
  });
});

  describe("pattern", () => {
    const pattern = "^[A-Z]+[0-9]+$";

    it("should accept a matching value", () => {
      const result = validate(
        {
          value: "ABC123",
          field: "code",
        },
        [{ type: "pattern", value: pattern }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    });

    it("should reject a non-matching value", () => {
      const result = validate(
        {
          value: "abc123",
          field: "code",
        },
        [{ type: "pattern", value: pattern }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("pattern");
    });

    it("should report an invalid regular expression", () => {
      const result = validate(
        {
          value: "ABC123",
          field: "code",
        },
        [{ type: "pattern", value: "[" }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("invalidPattern");
    });
  });

  describe("string rules", () => {
  it("contains should accept a string containing the expected text", () => {
    const result = validate(
      {
        value: "Hello FlowForge",
      },
      [
        {
          type: "contains",
          value: "FlowForge",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("contains should reject a string missing the expected text", () => {
    const result = validate(
      {
        value: "Hello World",
      },
      [
        {
          type: "contains",
          value: "FlowForge",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("contains");
  });

  it("notContains should accept a string without the forbidden text", () => {
    const result = validate(
      {
        value: "Hello World",
      },
      [
        {
          type: "notContains",
          value: "FlowForge",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("notContains should reject a string containing the forbidden text", () => {
    const result = validate(
      {
        value: "Hello FlowForge",
      },
      [
        {
          type: "notContains",
          value: "FlowForge",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("notContains");
  });

  it("startsWith should validate the prefix", () => {
    const result = validate(
      {
        value: "FlowForge Engine",
      },
      [
        {
          type: "startsWith",
          value: "FlowForge",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("endsWith should validate the suffix", () => {
    const result = validate(
      {
        value: "FlowForge Engine",
      },
      [
        {
          type: "endsWith",
          value: "Engine",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("alpha should accept alphabetic characters only", () => {
    const result = validate(
      {
        value: "FlowForge",
      },
      [
        {
          type: "alpha",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("alpha should reject numbers and symbols", () => {
    const result = validate(
      {
        value: "FlowForge123",
      },
      [
        {
          type: "alpha",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("alpha");
  });

  it("numeric should accept digits only", () => {
    const result = validate(
      {
        value: "123456",
      },
      [
        {
          type: "numeric",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("numeric should reject non-numeric characters", () => {
    const result = validate(
      {
        value: "123abc",
      },
      [
        {
          type: "numeric",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("numeric");
  });

  it("alphaNumeric should accept letters and numbers", () => {
    const result = validate(
      {
        value: "FlowForge123",
      },
      [
        {
          type: "alphaNumeric",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("alphaNumeric should reject spaces and symbols", () => {
    const result = validate(
      {
        value: "FlowForge 123",
      },
      [
        {
          type: "alphaNumeric",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("alphaNumeric");
  });

  it("trimmed should accept a trimmed string", () => {
    const result = validate(
      {
        value: "FlowForge",
      },
      [
        {
          type: "trimmed",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("trimmed should reject leading or trailing whitespace", () => {
    const result = validate(
      {
        value: " FlowForge ",
      },
      [
        {
          type: "trimmed",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("trimmed");
  });

  it("length should accept the exact length", () => {
    const result = validate(
      {
        value: "Flow",
      },
      [
        {
          type: "length",
          value: 4,
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("length should reject a different length", () => {
    const result = validate(
      {
        value: "FlowForge",
      },
      [
        {
          type: "length",
          value: 4,
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("length");
  });

  it("new string rules should ignore empty values", () => {
    const rules = [
      "contains",
      "notContains",
      "startsWith",
      "endsWith",
      "alpha",
      "numeric",
      "alphaNumeric",
      "trimmed",
      "length",
    ] as const;

    for (const type of rules) {
      const result = validate(
        {
          value: "",
        },
        [
          {
            type,
            value: type === "length" ? 5 : "test",
          },
        ],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    }
  });
});

describe("number rules", () => {
  it("integer should accept an integer", () => {
    const result = validate(
      {
        value: 10,
      },
      [
        {
          type: "integer",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("integer should reject a decimal value", () => {
    const result = validate(
      {
        value: 10.5,
      },
      [
        {
          type: "integer",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("integer");
  });

  it("decimal should accept a decimal value", () => {
    const result = validate(
      {
        value: 10.5,
      },
      [
        {
          type: "decimal",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("decimal should reject an integer value", () => {
    const result = validate(
      {
        value: 10,
      },
      [
        {
          type: "decimal",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("decimal");
  });

  it("positive should accept a value greater than zero", () => {
    const result = validate(
      {
        value: 5,
      },
      [
        {
          type: "positive",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("positive should reject zero and negative values", () => {
    const result = validate(
      {
        value: 0,
      },
      [
        {
          type: "positive",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("positive");
  });

  it("negative should accept a value less than zero", () => {
    const result = validate(
      {
        value: -5,
      },
      [
        {
          type: "negative",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("negative should reject zero and positive values", () => {
    const result = validate(
      {
        value: 0,
      },
      [
        {
          type: "negative",
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("negative");
  });

  it("multipleOf should accept a valid multiple", () => {
    const result = validate(
      {
        value: 12,
      },
      [
        {
          type: "multipleOf",
          value: 3,
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("multipleOf should reject a value that is not a multiple", () => {
    const result = validate(
      {
        value: 10,
      },
      [
        {
          type: "multipleOf",
          value: 3,
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("multipleOf");
  });

  it("between should accept a value inside the range", () => {
    const result = validate(
      {
        value: 5,
      },
      [
        {
          type: "between",
          value: [1, 10],
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("between should accept the range boundaries", () => {
    const minimum = validate(
      {
        value: 1,
      },
      [
        {
          type: "between",
          value: [1, 10],
        },
      ],
      validationRegistry
    );

    const maximum = validate(
      {
        value: 10,
      },
      [
        {
          type: "between",
          value: [1, 10],
        },
      ],
      validationRegistry
    );

    expect(minimum.valid).toBe(true);
    expect(maximum.valid).toBe(true);
  });

  it("between should reject a value outside the range", () => {
    const result = validate(
      {
        value: 15,
      },
      [
        {
          type: "between",
          value: [1, 10],
        },
      ],
      validationRegistry
    );

    expect(result.valid).toBe(false);
    expect(result.errors[0].code).toBe("between");
  });

  it("new number rules should ignore empty values", () => {
    const rules = [
      {
        type: "integer" as const,
      },
      {
        type: "decimal" as const,
      },
      {
        type: "positive" as const,
      },
      {
        type: "negative" as const,
      },
      {
        type: "multipleOf" as const,
        value: 2,
      },
      {
        type: "between" as const,
        value: [1, 10],
      },
    ];

    for (const rule of rules) {
      const result = validate(
        {
          value: "",
        },
        [rule],
        validationRegistry
      );

      expect(result.valid).toBe(true);
    }
  });
});

    describe("comparison rules", () => {
  it("should accept an equal value", () => {
    const result = validate(
      { value: "hello" },
      [{ type: "equals", value: "hello" }],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("should reject a different value for equals", () => {
    const result = validate(
      { value: "hello" },
      [{ type: "equals", value: "world" }],
      validationRegistry
    );

    expect(result.valid).toBe(false);
  });

  it("should accept a different value for notEquals", () => {
    const result = validate(
      { value: "hello" },
      [{ type: "notEquals", value: "world" }],
      validationRegistry
    );

    expect(result.valid).toBe(true);
  });

  it("should reject an equal value for notEquals", () => {
    const result = validate(
      { value: "hello" },
      [{ type: "notEquals", value: "hello" }],
      validationRegistry
    );

    expect(result.valid).toBe(false);
  });

  it("should support custom messages", () => {
    const result = validate(
      { value: "hello" },
      [{
        type: "equals",
        value: "world",
        message: "Values must match.",
      }],
      validationRegistry
    );

    expect(result.errors[0].message).toBe(
      "Values must match."
    );
  });
});

  describe("pipeline", () => {
    const rules = [
      {
        type: "required" as const,
      },
      {
        type: "minLength" as const,
        value: 5,
      },
    ];

    it("should stop after the first error", () => {
      const result = validate(
        {
          value: "",
          field: "username",
        },
        rules,
        validationRegistry,
        "firstError"
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("required");
    });

    it("should collect all errors", () => {
      const result = validate(
        {
          value: "",
          field: "username",
        },
        rules,
        validationRegistry,
        "allErrors"
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
    });

    it("should skip disabled rules", () => {
      const result = validate(
        {
          value: "",
          field: "username",
        },
        [
          {
            type: "required",
            enabled: false,
          },
        ],
        validationRegistry
      );

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should report an unknown rule", () => {
      const result = validate(
        { value: "test" },
        [{ type: "unknownRule" as "required" }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({
        rule: "unknownRule",
        code: "unknownRule",
        metadata: {
          ruleType: "unknownRule",
        },
      });
    });

    it("should continue after an unknown rule in allErrors mode", () => {
      const result = validate(
        { value: "test" },
        [
          { type: "required" },
          { type: "unknownRule" as "required" },
        ],
        validationRegistry,
        "allErrors"
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("unknownRule");
    });

    it("should preserve a known failure before an unknown rule", () => {
      const result = validate(
        { value: "" },
        [
          { type: "required" },
          { type: "unknownRule" as "required" },
        ],
        validationRegistry,
        "allErrors"
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(2);
      expect(result.errors.map((error) => error.code)).toEqual([
        "required",
        "unknownRule",
      ]);
    });

    it("should stop at an unknown rule in firstError mode", () => {
      const result = validate(
        { value: "" },
        [
          { type: "unknownRule" as "required" },
          { type: "required" },
        ],
        validationRegistry,
        "firstError"
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("unknownRule");
    });

    it("should stop after a known failure before an unknown rule in firstError mode", () => {
      const result = validate(
        { value: "" },
        [
          { type: "required" },
          { type: "unknownRule" as "required" },
        ],
        validationRegistry,
        "firstError"
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("required");
    });
  });

  describe("rule configuration", () => {
    it.each([
      "minLength",
      "maxLength",
      "length",
      "pattern",
      "contains",
      "notContains",
      "startsWith",
      "endsWith",
      "min",
      "max",
      "multipleOf",
      "between",
      "equals",
      "notEquals",
    ] as const)("should reject missing configuration for %s", (type) => {
      const result = validate(
        { value: "acceptable" },
        [{ type }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({
        rule: type,
        code: "invalidConfiguration",
        metadata: {
          property: "value",
          reason: "missing",
        },
      });
    });

    it.each([
      ["minLength", "5"],
      ["maxLength", "5"],
      ["length", "5"],
      ["min", "10"],
      ["max", "10"],
      ["multipleOf", "2"],
    ] as const)("should reject invalid numeric configuration for %s", (type, value) => {
      const result = validate(
        { value: 10 },
        [{ type, value }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({
        rule: type,
        code: "invalidConfiguration",
        metadata: {
          property: "value",
          reason: "invalidType",
          expectedType: "number",
        },
      });
    });

    it("should reject an invalid between configuration shape", () => {
      const result = validate(
        { value: 10 },
        [{ type: "between", value: [1] }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors[0]).toMatchObject({
        rule: "between",
        code: "invalidConfiguration",
        metadata: {
          expectedType: "array of two numbers",
        },
      });
    });

    it.each([
      [[1, 10], 5],
      [[10, 10], 10],
      [[-10, 10], 0],
    ] as const)("should accept a valid between range %j", (range, value) => {
      const result = validate(
        { value },
        [{ type: "between", value: range }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it.each([
      5,
      0,
      20,
      undefined,
      null,
      "",
    ])("should reject a reversed between range regardless of field value", (value) => {
      const result = validate(
        { value },
        [{ type: "between", value: [10, 1] }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({
        rule: "between",
        code: "invalidConfiguration",
        metadata: {
          property: "value",
          reason: "invalidRange",
          lowerBound: 10,
          upperBound: 1,
        },
      });
    });

    it("should reject a reversed negative between range", () => {
      const result = validate(
        { value: 0 },
        [{ type: "between", value: [5, -5] }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors[0]).toMatchObject({
        rule: "between",
        code: "invalidConfiguration",
        metadata: {
          reason: "invalidRange",
        },
      });
    });

    it("should stop at a reversed between configuration in firstError mode", () => {
      const result = validate(
        { value: 5 },
        [
          { type: "between", value: [10, 1] },
          { type: "required" },
        ],
        validationRegistry,
        "firstError"
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("invalidConfiguration");
    });

    it("should collect a reversed between configuration with other errors in allErrors mode", () => {
      const result = validate(
        { value: undefined },
        [
          { type: "between", value: [10, 1] },
          { type: "required" },
        ],
        validationRegistry,
        "allErrors"
      );

      expect(result.valid).toBe(false);
      expect(result.errors.map((error) => error.code)).toEqual([
        "invalidConfiguration",
        "required",
      ]);
    });

    it.each([
      [10, 20],
      [10, 10],
      [-10, 10],
      [-10, -5],
    ] as const)("should accept compatible min and max bounds %j", (min, max) => {
      const result = validate(
        { value: 10 },
        [
          { type: "min", value: min },
          { type: "max", value: max },
        ],
        validationRegistry
      );

      expect(result.errors.some((error) => error.metadata?.reason === "invalidRange")).toBe(false);
    });

    it.each([
      [10, 1],
      [5, -5],
    ] as const)("should reject contradictory min and max bounds %j", (min, max) => {
      const result = validate(
        { value: 5 },
        [
          { type: "min", value: min },
          { type: "max", value: max },
        ],
        validationRegistry,
        "firstError"
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({
        rule: "min",
        code: "invalidConfiguration",
        metadata: {
          property: "value",
          reason: "invalidRange",
          lowerBound: min,
          upperBound: max,
        },
      });
    });

    it.each([0, 1, 10, undefined, null, ""])(
      "should reject contradictory bounds regardless of field value",
      (value) => {
        const result = validate(
          { value },
          [
            { type: "min", value: 10 },
            { type: "max", value: 1 },
          ],
          validationRegistry
        );

        expect(result.valid).toBe(false);
        expect(result.errors[0]).toMatchObject({
          code: "invalidConfiguration",
          metadata: {
            reason: "invalidRange",
          },
        });
      }
    );

    it("should keep single min and max bounds valid configurations", () => {
      const minResult = validate(
        { value: 10 },
        [{ type: "min", value: 10 }],
        validationRegistry
      );
      const maxResult = validate(
        { value: 1 },
        [{ type: "max", value: 1 }],
        validationRegistry
      );

      expect(minResult.errors.some((error) => error.metadata?.reason === "invalidRange")).toBe(false);
      expect(maxResult.errors.some((error) => error.metadata?.reason === "invalidRange")).toBe(false);
    });

    it("should isolate min and max bounds by field", () => {
      const result = validateSchema(
        {
          fields: {
            fieldA: {
              rules: [{ type: "min", value: 10 }],
            },
            fieldB: {
              rules: [{ type: "max", value: 1 }],
            },
          },
        },
        { fieldA: 10, fieldB: 1 },
        validationRegistry
      );

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should stop at a contradictory min and max configuration in firstError mode", () => {
      const result = validate(
        { value: 5 },
        [
          { type: "min", value: 10 },
          { type: "max", value: 1 },
          { type: "required" },
        ],
        validationRegistry,
        "firstError"
      );

      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("invalidConfiguration");
    });

    it("should collect a contradictory min and max configuration in allErrors mode", () => {
      const result = validate(
        { value: undefined },
        [
          { type: "min", value: 10 },
          { type: "max", value: 1 },
          { type: "required" },
        ],
        validationRegistry,
        "allErrors"
      );

      expect(result.errors.map((error) => error.code)).toEqual([
        "invalidConfiguration",
        "required",
      ]);
    });

    it("should preserve firstError rule order before contradictory bounds", () => {
      const requiredResult = validate(
        { value: undefined },
        [
          { type: "required" },
          { type: "min", value: 10 },
          { type: "max", value: 1 },
        ],
        validationRegistry,
        "firstError"
      );

      const unknownResult = validate(
        { value: 5 },
        [
          { type: "unknownRule" as "required" },
          { type: "min", value: 10 },
          { type: "max", value: 1 },
        ],
        validationRegistry,
        "firstError"
      );

      expect(requiredResult.errors).toHaveLength(1);
      expect(requiredResult.errors[0].code).toBe("required");
      expect(unknownResult.errors).toHaveLength(1);
      expect(unknownResult.errors[0].code).toBe("unknownRule");
    });

    it.each([
      0,
      2,
      -2,
      2.5,
    ] as const)("should classify multipleOf configuration %j", (multiple) => {
      const result = validate(
        { value: 10 },
        [{ type: "multipleOf", value: multiple }],
        validationRegistry
      );

      if (multiple === 0) {
        expect(result.valid).toBe(false);
        expect(result.errors[0]).toMatchObject({
          rule: "multipleOf",
          code: "invalidConfiguration",
          metadata: {
            reason: "invalidValue",
          },
        });
      } else {
        expect(result.valid).toBe(true);
      }
    });

    it("should validate a non-multiple with a valid divisor", () => {
      const result = validate(
        { value: 10 },
        [{ type: "multipleOf", value: 3 }],
        validationRegistry
      );

      expect(result.valid).toBe(false);
      expect(result.errors[0].code).toBe("multipleOf");
    });

    it("should preserve valid rule configurations", () => {
      const results = [
        validate(
          { value: "hello" },
          [{ type: "minLength", value: 5 }],
          validationRegistry
        ),
        validate(
          { value: 10 },
          [{ type: "min", value: 10 }],
          validationRegistry
        ),
        validate(
          { value: "hello" },
          [{ type: "contains", value: "ell" }],
          validationRegistry
        ),
        validate(
          { value: 5 },
          [{ type: "between", value: [1, 10] }],
          validationRegistry
        ),
        validate(
          { value: 5 },
          [{ type: "equals", value: 5 }],
          validationRegistry
        ),
      ];

      expect(results.every((result) => result.valid)).toBe(true);
    });

    it("should preserve empty-value behavior for valid configuration", () => {
      const result = validate(
        { value: "" },
        [{ type: "minLength", value: 5 }],
        validationRegistry
      );

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it("should include configuration errors in allErrors mode", () => {
      const result = validate(
        { value: "abc" },
        [
          { type: "minLength" },
          { type: "maxLength", value: 2 },
        ],
        validationRegistry,
        "allErrors"
      );

      expect(result.valid).toBe(false);
      expect(result.errors.map((error) => error.code)).toEqual([
        "invalidConfiguration",
        "maxLength",
      ]);
    });

    it("should stop at a configuration error in firstError mode", () => {
      const result = validate(
        { value: "abc" },
        [
          { type: "minLength" },
          { type: "maxLength", value: 2 },
        ],
        validationRegistry,
        "firstError"
      );

      expect(result.valid).toBe(false);
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0].code).toBe("invalidConfiguration");
    });
  });

  describe("error", () => {
    it("should preserve field and path", () => {
      const result = validate(
        {
          value: "",
          field: "profile.firstName",
          path: "profile.firstName",
        },
        [{ type: "required" }],
        validationRegistry
      );

      expect(result.errors[0]).toMatchObject({
        field: "profile.firstName",
        path: "profile.firstName",
        rule: "required",
        code: "required",
      });
    });

    it("should use a custom message", () => {
      const result = validate(
        {
          value: "",
          field: "name",
        },
        [
          {
            type: "required",
            message: "Please enter your name.",
          },
        ],
        validationRegistry
      );

      expect(result.errors[0].message).toBe(
        "Please enter your name."
      );
    });
  });

  describe("registry", () => {
    it("should contain all registered validation rules", () => {
        expect(validationRegistry.has("required")).toBe(true);
        expect(validationRegistry.has("minLength")).toBe(true);
        expect(validationRegistry.has("maxLength")).toBe(true);
        expect(validationRegistry.has("min")).toBe(true);
        expect(validationRegistry.has("max")).toBe(true);
        expect(validationRegistry.has("pattern")).toBe(true);
        expect(validationRegistry.has("email")).toBe(true);

        expect(validationRegistry.has("contains")).toBe(true);
        expect(validationRegistry.has("notContains")).toBe(true);
        expect(validationRegistry.has("startsWith")).toBe(true);
        expect(validationRegistry.has("endsWith")).toBe(true);
        expect(validationRegistry.has("alpha")).toBe(true);
        expect(validationRegistry.has("numeric")).toBe(true);
        expect(validationRegistry.has("alphaNumeric")).toBe(true);
        expect(validationRegistry.has("trimmed")).toBe(true);
        expect(validationRegistry.has("length")).toBe(true);

        expect(validationRegistry.has("integer")).toBe(true);
        expect(validationRegistry.has("decimal")).toBe(true);
        expect(validationRegistry.has("positive")).toBe(true);
        expect(validationRegistry.has("negative")).toBe(true);
        expect(validationRegistry.has("multipleOf")).toBe(true);
        expect(validationRegistry.has("between")).toBe(true);
        expect(validationRegistry.has("equals")).toBe(true);
        expect(validationRegistry.has("notEquals")).toBe(true);
    });

    it("should expose all registered rules", () => {
        expect(validationRegistry.getAll()).toHaveLength(24);
    });

    it("should expose rule configuration metadata", () => {
        const minLength = validationRegistry.get("minLength");
        const pattern = validationRegistry.get("pattern");
        const email = validationRegistry.get("email");

        expect(minLength?.configuration).toMatchObject({
        type: "number",
        label: "Minimum Length",
        });

        expect(pattern?.configuration).toMatchObject({
        type: "text",
        label: "Pattern",
        });

        expect(email?.configuration).toBeUndefined();
    });
    });
});