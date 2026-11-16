# Component & Service Registries

FlowForge Form Engine maintains decoupled registries for UI field adapters and backend submission endpoints[cite: 1].

---

## FormComponentRegistry

Manages the resolution of component names in metadata schemas (`component: "input"`)[cite: 1].

### Registering a Custom Component
```typescript
import { formComponentRegistry } from "@/engine/form";
import { ColorPicker } from "./ColorPicker";

formComponentRegistry.register("color-picker", {
  component: ColorPicker,
  defaultValue: "#000000",
  valueExtractor: (e) => (e?.target ? e.target.value : e),
});
```

---

## FormServiceRegistry

Abstracts transport layers (Supabase, Fetch, Axios, RTK Query) by mapping service string identifiers to dispatch handlers[cite: 1]:

```typescript
import { formServiceRegistry } from "@/engine/form";

formServiceRegistry.register("organization.create", async (payload, context) => {
  const response = await fetch("/api/organizations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return response.json();
});
```

---

## Submission Serialization Pipeline

The pipeline supports three serialization modes[cite: 1]:
* **`auto`**: Scans the payload for browser `Blob` or `File` instances[cite: 1]. If found, outputs `FormData`; otherwise emits clean JSON[cite: 1].
* **`json`**: Forces JSON serialization[cite: 1].
* **`formData`**: Multipart serialization handling binary files, file arrays, stringified structures, and deleted-file identifiers (`_delete`)[cite: 1].

External context parameters passed to `submitParam` merge into the payload, overriding duplicate keys[cite: 1]:
$$\text{payload} = \{ \dots\text{formValues}, \dots\text{submitParam} \}$$