import type {
  ValidationRuleDefinition,
  ValidationRuleType,
} from "../types/validation.types";

export class ValidationRuleRegistry {
  private readonly rules = new Map<
    ValidationRuleType,
    ValidationRuleDefinition
  >();

  register(rule: ValidationRuleDefinition): void {
    this.rules.set(rule.type, rule);
  }

  registerMany(
    rules: ValidationRuleDefinition[]
  ): void {
    for (const rule of rules) {
      this.register(rule);
    }
  }

  get(
    type: ValidationRuleType
  ): ValidationRuleDefinition | undefined {
    return this.rules.get(type);
  }

  has(type: ValidationRuleType): boolean {
    return this.rules.has(type);
  }

  getAll(): ValidationRuleDefinition[] {
    return Array.from(this.rules.values());
  }

  unregister(type: ValidationRuleType): boolean {
    return this.rules.delete(type);
  }

  clear(): void {
    this.rules.clear();
  }
}