# Reactive Dependencies & Conditional Logic

The Form Engine includes an evaluation engine for dynamic visibility, field locking, and option cascading[cite: 1].

---

## Collapse vs. Logical Visibility

* **Collapse (Accordion Drawer)**: Folding or expanding a `<Collapse>` is an aesthetic spatial drawer state[cite: 1, 12]. Closing a drawer **never** clears field values or removes them from submission[cite: 1].
* **Logical Conditional Visibility**: Evaluated strictly through predicate conditions[cite: 1]. When a condition evaluates to `false`, the target becomes logically hidden, triggering `clearOnHide`[cite: 1].

---

## Hierarchical Visibility & clearOnHide Cascade

When fields are nested inside sections, visibility and value clearing resolve through a deterministic hierarchy[cite: 1]:

$$\text{effectiveVisible} = \text{selfVisible} \land \text{parentVisible}$$

$$\text{effectiveClearOnHide} = \text{selfClearOnHide} \mathbin{??} \text{inheritedClearOnHide} \mathbin{??} \text{formClearOnHide} \mathbin{??} \text{true}$$

1. **Idempotent Purging**: Value purging occurs strictly on the falling edge (`true` $\rightarrow$ `false`)[cite: 1].
2. **Intrinsic Condition Preservation**: When a parent section transitions from hidden back to visible, nested fields evaluate their own intrinsic conditions[cite: 1]. If a field's own condition remains unmet, it stays hidden[cite: 1].
3. **Field Overrides**: A field declaring `clearOnHide: false` preserves its value even if its parent section is conditionally hidden[cite: 1].

---

## Cascading Option Filtering (`filterOptions`)

Option lists dynamically update based on parent field values[cite: 1]:

```json
{
  "type": "field",
  "name": "office",
  "component": "select",
  "label": "Office Location",
  "condition": [
    {
      "type": "filterOptions",
      "parentField": "country",
      "optionsMap": {
        "DE": [{ "value": "berlin", "label": "Berlin HQ" }],
        "US": [{ "value": "sf", "label": "San Francisco" }]
      },
      "resetOnChange": true
    }
  ]
}
```
When `country` changes from `"DE"` to `"US"`, `office` automatically updates its options and resets its selection to default[cite: 1].