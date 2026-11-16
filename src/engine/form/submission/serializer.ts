import type { SerializerOptions } from "./types";

/**
 * Checks whether a given value is a browser File or Blob instance,
 * resilient across Node.js, browser, and Vitest jsdom realms.
 */
export function isBinaryObject(value: unknown): boolean {
  if (!value || typeof value !== "object") {
    return false;
  }

  if (typeof Blob !== "undefined" && value instanceof Blob) {
    return true;
  }
  if (typeof File !== "undefined" && value instanceof File) {
    return true;
  }
  if (typeof window !== "undefined") {
    if (typeof window.Blob !== "undefined" && value instanceof window.Blob) {
      return true;
    }
    if (typeof window.File !== "undefined" && value instanceof window.File) {
      return true;
    }
  }

  const proto = Object.prototype.toString.call(value);
  if (proto === "[object File]" || proto === "[object Blob]") {
    return true;
  }

  return (
    typeof (value as any).arrayBuffer === "function" &&
    typeof (value as any).size === "number" &&
    typeof (value as any).type === "string"
  );
}

/**
 * Recursively scans an object or array to check if it contains any binary objects.
 */
export function containsBinary(value: unknown): boolean {
  if (isBinaryObject(value)) {
    return true;
  }
  if (Array.isArray(value)) {
    return value.some((item) => containsBinary(item));
  }
  if (value && typeof value === "object") {
    return Object.values(value).some((v) => containsBinary(v));
  }
  return false;
}

/**
 * Serializes form values merged with external submit parameters into JSON or FormData.
 */
export function serializePayload(
  formValues: Record<string, unknown>,
  submitParam?: Record<string, unknown>,
  options: SerializerOptions = {}
): FormData | Record<string, unknown> {
  const { mode = "auto", deletedFilesSuffix = "_delete" } = options;

  const mergedPayload: Record<string, unknown> = {
    ...formValues,
    ...submitParam,
  };

  const shouldUseFormData =
    mode === "formData" || (mode === "auto" && containsBinary(mergedPayload));

  if (!shouldUseFormData) {
    return mergedPayload;
  }

  const formData = new FormData();

  Object.entries(mergedPayload).forEach(([key, val]) => {
    if (val === undefined || val === null) {
      return;
    }

    // Single File / Blob
    if (isBinaryObject(val)) {
      const file = val as File;
      formData.append(key, file, file.name || "file");
      return;
    }

    // Array Handling
    if (Array.isArray(val)) {
      const hasFiles = val.some((item) => isBinaryObject(item));
      if (hasFiles) {
        val.forEach((item) => {
          if (isBinaryObject(item)) {
            const f = item as File;
            formData.append(key, f, f.name || "file");
          } else {
            formData.append(key, String(item));
          }
        });
      } else {
        if (key.endsWith(deletedFilesSuffix)) {
          formData.append(key, JSON.stringify(val));
        } else {
          formData.append(key, JSON.stringify(val));
        }
      }
      return;
    }

    // Nested Objects
    if (typeof val === "object") {
      formData.append(key, JSON.stringify(val));
      return;
    }

    // Primitives
    formData.append(key, String(val));
  });

  return formData;
}