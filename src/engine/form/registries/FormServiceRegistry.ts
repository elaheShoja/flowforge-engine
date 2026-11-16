import type { FormValues } from "../core/types";
import type { FormSubmitHandler } from "../submission/types";

export class FormServiceRegistry {
  private services = new Map<string, FormSubmitHandler<any, any, any>>();

  constructor(
    initialServices?: Record<string, FormSubmitHandler<any, any, any>>
  ) {
    if (initialServices) {
      Object.entries(initialServices).forEach(([name, handler]) => {
        this.register(name, handler);
      });
    }
  }

  /**
   * Register a submission service handler under a unique key.
   */
  register<TPayload = any, TResult = unknown, TValues extends FormValues = FormValues>(
    name: string,
    handler: FormSubmitHandler<TPayload, TResult, TValues>
  ): void {
    if (!name || typeof name !== "string") {
      throw new Error(
        "[FormServiceRegistry] Service name must be a non-empty string."
      );
    }
    if (typeof handler !== "function") {
      throw new Error(
        `[FormServiceRegistry] Service handler for "${name}" must be a function.`
      );
    }
    this.services.set(name.toLowerCase().trim(), handler);
  }

  get(name: string): FormSubmitHandler<any, any, any> | undefined {
    if (!name || typeof name !== "string") {
      return undefined;
    }
    return this.services.get(name.toLowerCase().trim());
  }

  has(name: string): boolean {
    if (!name || typeof name !== "string") {
      return false;
    }
    return this.services.has(name.toLowerCase().trim());
  }

  unregister(name: string): boolean {
    if (!name || typeof name !== "string") {
      return false;
    }
    return this.services.delete(name.toLowerCase().trim());
  }

  getNames(): string[] {
    return Array.from(this.services.keys());
  }

  clear(): void {
    this.services.clear();
  }
}

export const formServiceRegistry = new FormServiceRegistry();