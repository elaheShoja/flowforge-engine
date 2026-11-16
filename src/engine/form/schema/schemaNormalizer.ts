import type { FormComponentRegistry } from "../registries/FormComponentRegistry";
import type { FormSchema, SchemaNode, FieldSchemaNode } from "./schemaTypes";

/**
 * Normalizes field nodes by resolving defaults from the component registry
 * and ensuring deterministic keys across nested trees without artificial wrappers.
 */
export function normalizeSchema(
  schema: FormSchema,
  registry: FormComponentRegistry
): FormSchema {
  let autoIdCounter = 0;

  function traverseNode(node: SchemaNode): SchemaNode {
    const id = node.id ?? `node-${++autoIdCounter}`;

    if (node.type === "field") {
      const fieldNode = node as FieldSchemaNode;
      const adapter = registry.get(fieldNode.component);

      return {
        ...fieldNode,
        id,
        defaultValue:
          fieldNode.defaultValue !== undefined
            ? fieldNode.defaultValue
            : adapter?.defaultValue ?? "",
      };
    }

    if (node.type === "layout") {
      return {
        ...node,
        id,
        children: node.children.map(traverseNode),
      };
    }

    if (node.type === "section") {
      return {
        ...node,
        id,
        children: node.children.map(traverseNode),
      };
    }

    return node;
  }

  return {
    ...schema,
    children: schema.children.map(traverseNode),
  };
}