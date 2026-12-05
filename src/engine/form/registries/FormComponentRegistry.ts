import type { ComponentType } from "react";
import { registerDefaultComponents } from "./defaultComponents";

export interface FieldComponentAdapterProps<TValue = any> {
  id?: string;
  name?: string;
  value?: TValue;
  checked?: boolean;
  onChange?: (value: any) => void;
  onBlur?: (event?: any) => void;
  error?: string;
  disabled?: boolean;
  required?: boolean;
  label?: string;
  helperText?: string;
  placeholder?: string;
  fullWidth?: boolean;
  withWrapper?: boolean;
  [key: string]: unknown;
}

export interface FieldRegistration<TProps = any> {
  component: ComponentType<TProps>;
  valueExtractor?: (eventOrValue: unknown) => unknown;
  defaultValue?: unknown;
  withWrapper?: boolean;
}

export class FormComponentRegistry {
  private registry = new Map<string, FieldRegistration>();

  constructor(initialRegistrations?: Record<string, FieldRegistration>) {
    if (initialRegistrations) {
      Object.entries(initialRegistrations).forEach(([name, reg]) => {
        this.register(name, reg);
      });
    }
  }

  register(name: string, registration: FieldRegistration): void {
    if (!name || typeof name !== "string") {
      throw new Error("[FormComponentRegistry] Component name must be a non-empty string.");
    }
    this.registry.set(name.toLowerCase().trim(), registration);
  }

  get(name: string): FieldRegistration | undefined {
    if (!name || typeof name !== "string") return undefined;
    return this.registry.get(name.toLowerCase().trim());
  }

  has(name: string): boolean {
    if (!name || typeof name !== "string") return false;
    return this.registry.has(name.toLowerCase().trim());
  }

  unregister(name: string): boolean {
    if (!name || typeof name !== "string") return false;
    return this.registry.delete(name.toLowerCase().trim());
  }

  getNames(): string[] {
    return Array.from(this.registry.keys());
  }

  clear(): void {
    this.registry.clear();
  }
}

export const formComponentRegistry = new FormComponentRegistry();
registerDefaultComponents(formComponentRegistry);