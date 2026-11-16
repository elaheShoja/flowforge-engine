import { evaluateCondition, extractConditionFields } from "./evaluateCondition";
import type { DependencyAction, DependencyRule } from "./types";
import type { FormStore, FormValues } from "../core/types";

export interface TargetDependencyRegistration {
  targetField: string;
  rule: DependencyRule;
  onDynamicOptionsChange?: (options: Array<{ value: string; label: string }>) => void;
}

export class DependencyGraph<TValues extends FormValues = FormValues> {
  private store: FormStore<TValues>;
  private dependencies = new Map<string, Set<TargetDependencyRegistration>>();
  private previousValues: Record<string, unknown> = {};
  private unsubscribeFromStore?: () => void;
  private isEvaluating = false;

  constructor(store: FormStore<TValues>) {
    this.store = store;
    this.previousValues = { ...store.getState().values };

    this.unsubscribeFromStore = this.store.subscribeForm((formState) => {
      this.handleFormValuesChange(formState.values);
    });
  }

  register(registration: TargetDependencyRegistration): () => void {
    const { rule } = registration;
    const sources = this.extractSourceFields(rule);

    sources.forEach((source) => {
      let targets = this.dependencies.get(source);
      if (!targets) {
        targets = new Set();
        this.dependencies.set(source, targets);
      }
      targets.add(registration);
    });

    this.evaluateTarget(registration, this.store.getState().values);

    return () => {
      sources.forEach((source) => {
        const targets = this.dependencies.get(source);
        if (targets) {
          targets.delete(registration);
          if (targets.size === 0) {
            this.dependencies.delete(source);
          }
        }
      });
    };
  }

  evaluateTarget(
    registration: TargetDependencyRegistration,
    currentValues: Record<string, unknown>
  ): void {
    const { targetField, rule, onDynamicOptionsChange } = registration;

    if (Array.isArray(rule)) {
      rule.forEach((action) => {
        this.applyAction(targetField, action, currentValues, onDynamicOptionsChange);
      });
    } else {
      const isVisible = evaluateCondition(rule, currentValues);
      this.store.setFieldVisibility(targetField, isVisible);
    }
  }

  private applyAction(
    targetField: string,
    action: DependencyAction,
    currentValues: Record<string, unknown>,
    onDynamicOptionsChange?: (options: Array<{ value: string; label: string }>) => void
  ): void {
    switch (action.type) {
      case "visible": {
        const isVisible = evaluateCondition(action.when, currentValues);
        this.store.setFieldVisibility(targetField, isVisible);
        break;
      }

      case "disabled": {
        const isDisabled = evaluateCondition(action.when, currentValues);
        this.store.setFieldDisabled(targetField, isDisabled);
        break;
      }

      case "filterOptions": {
        const parentVal = currentValues[action.parentField] as string;
        const previousParentVal = this.previousValues[action.parentField];

        const options =
          parentVal && action.optionsMap[parentVal]
            ? action.optionsMap[parentVal]
            : [];

        onDynamicOptionsChange?.(options);

        // Reset child selection if parent value has actively changed
        if (
          action.resetOnChange !== false &&
          previousParentVal !== undefined &&
          parentVal !== previousParentVal
        ) {
          const targetState = this.store.getFieldState(targetField);
          if (targetState && targetState.value !== targetState.defaultValue) {
            this.store.setFieldValue(targetField, targetState.defaultValue, false);
          }
        }
        break;
      }
    }
  }

  private handleFormValuesChange(currentValues: Record<string, unknown>): void {
    if (this.isEvaluating) return;

    const dirtySources: string[] = [];
    for (const source of this.dependencies.keys()) {
      if (this.previousValues[source] !== currentValues[source]) {
        dirtySources.push(source);
      }
    }

    if (dirtySources.length === 0) return;

    this.isEvaluating = true;
    try {
      const affectedTargets = new Set<TargetDependencyRegistration>();
      dirtySources.forEach((source) => {
        const targets = this.dependencies.get(source);
        targets?.forEach((t) => affectedTargets.add(t));
      });

      affectedTargets.forEach((targetReg) => {
        this.evaluateTarget(targetReg, currentValues);
      });

      this.previousValues = { ...currentValues };
    } finally {
      this.isEvaluating = false;
    }
  }

  private extractSourceFields(rule: DependencyRule): string[] {
    if (Array.isArray(rule)) {
      const sources: string[] = [];
      rule.forEach((action) => {
        if (action.type === "filterOptions") {
          sources.push(action.parentField);
        } else {
          sources.push(...extractConditionFields(action.when));
        }
      });
      return Array.from(new Set(sources));
    }
    return extractConditionFields(rule);
  }

  destroy(): void {
    this.unsubscribeFromStore?.();
    this.dependencies.clear();
    this.previousValues = {};
  }
}