import { describe, it, expect } from "vitest";
import { serializePayload, isBinaryObject, containsBinary } from "../serializer";

describe("serializePayload", () => {
  it("returns a clean object in mode: 'json' with external parameters overriding form values", () => {
    const formValues = {
      username: "john_doe",
      role: "viewer",
    };
    const submitParam = {
      role: "admin", // override
      tenantId: "tenant_999",
    };

    const result = serializePayload(formValues, submitParam, { mode: "json" });

    expect(result).toEqual({
      username: "john_doe",
      role: "admin",
      tenantId: "tenant_999",
    });
    expect(result instanceof FormData).toBe(false);
  });

  it("automatically selects mode: 'json' when no binary data is present in mode: 'auto'", () => {
    const formValues = { name: "Test Item", count: 42 };
    const result = serializePayload(formValues, undefined, { mode: "auto" });

    expect(result).toEqual({ name: "Test Item", count: 42 });
    expect(result instanceof FormData).toBe(false);
  });

  it("automatically switches to FormData when binary objects are present in mode: 'auto'", () => {
    const file = new File(["sample content"], "document.pdf", {
      type: "application/pdf",
    });

    const formValues = {
      title: "Quarterly Report",
      attachment: file,
    };

    const result = serializePayload(formValues, undefined, { mode: "auto" });

    expect(result instanceof FormData).toBe(true);
    const fd = result as FormData;
    expect(fd.get("title")).toBe("Quarterly Report");
    expect(fd.get("attachment")).toStrictEqual(file);
  });

  it("handles arrays of files, JSON-serializes deleted-files arrays, and omits null/undefined in FormData", () => {
    const file1 = new File(["content 1"], "img1.png", { type: "image/png" });
    const file2 = new File(["content 2"], "img2.png", { type: "image/png" });

    const formValues = {
      gallery: [file1, file2],
      documents_delete: ["id_101", "id_102"],
      omittedNull: null,
      omittedUndefined: undefined,
      description: "My Gallery",
    };

    const result = serializePayload(formValues, undefined, { mode: "formData" });

    expect(result instanceof FormData).toBe(true);
    const fd = result as FormData;

    expect(fd.getAll("gallery")).toHaveLength(2);
    expect(fd.get("documents_delete")).toBe(JSON.stringify(["id_101", "id_102"]));
    expect(fd.has("omittedNull")).toBe(false);
    expect(fd.has("omittedUndefined")).toBe(false);
    expect(fd.get("description")).toBe("My Gallery");
  });

  it("detects binary objects correctly via isBinaryObject and containsBinary", () => {
    const blob = new Blob(["blob content"]);
    expect(isBinaryObject(blob)).toBe(true);
    expect(isBinaryObject("text")).toBe(false);

    expect(containsBinary({ nested: { file: blob } })).toBe(true);
    expect(containsBinary([1, 2, "three"])).toBe(false);
  });
});