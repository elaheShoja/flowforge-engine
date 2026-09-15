# Validation

FlowForge Validation is a standalone, rule-based validation engine for evaluating field values against declarative validation rules.

It provides a structured way to define validation behavior independently from UI components. Validation rules are registered in a central registry, executed in a predictable order, and reported through a consistent validation result and error model.

The system is designed to support both individual field validation and complete form-level validation through validation schemas.

---

## What Validation Provides

FlowForge Validation provides the core building blocks required to define and execute validation logic:

- Declarative validation rules
- Field-level validation
- Schema-level validation
- Configurable execution modes
- Rule configuration validation
- Custom validation messages
- Centralized rule registration
- Structured validation errors
- Deterministic rule execution order

Validation logic is kept separate from React components and UI state, allowing the same validation engine to be used independently of the presentation layer.

---

## Validation Architecture

The validation system is organized around three main concepts:

```text
Validation Schema
       │
       ├── Fields
       │    └── Validation Rules
       │
       ▼
Validation Executor
       │
       ├── Rule Resolution
       ├── Configuration Validation
       ├── Value Validation
       └── Execution Mode
       │
       ▼
Validation Result
       │
       └── Validation Errors
```

A validation schema describes what should be validated. The executor determines how the rules are evaluated, while the validation result provides a consistent representation of the outcome.

---

## Execution Modes

Validation can operate in two modes:

### `allErrors`

All applicable rules are evaluated and emitted errors are preserved in execution order.

This mode is useful when the consumer needs to display multiple validation problems at the same time.

### `firstError`

Validation stops after the first emitted error.

This mode is useful when only the first validation problem should be reported.

Field-level execution can define its own mode, while a schema-level mode can provide the default for fields that do not specify one.

---

## Validation Rules

Validation behavior is defined through registered rules.

FlowForge currently provides built-in rules for:

- Required values
- String length and content
- Patterns and email addresses
- Numeric values
- Integer and decimal values
- Positive and negative values
- Numeric ranges
- Multiples
- Equality and inequality
- String formatting

Rules can be enabled or disabled individually and can define configuration values and custom error messages where supported.

See the [Rules](/docs/validation/rules) documentation for the complete built-in rule reference.

---

## Configuration and Value Validation

FlowForge distinguishes between an invalid rule configuration and an invalid field value.

For example, a rule may have an invalid configuration before the field value is evaluated. These configuration problems are reported as configuration errors rather than being treated as ordinary value validation failures.

This separation makes validation failures easier to understand and allows consumers to distinguish problems in their validation schema from problems in user input.

See [Errors](/docs/validation/errors) for the validation error model and configuration error behavior.

---

## Using Validation

The validation package exposes standalone functions for different validation scenarios:

- `validate` for executing a set of rules against a validation context.
- `validateField` for validating a configured field.
- `validateSchema` for validating multiple fields using a validation schema.

The validation package does not automatically invoke validation from FlowForge form components. Consumers decide when validation should run and how validation results should be connected to their form state or UI.

See [API Reference](/docs/validation/api) for the complete public API.

---

## Validation Documentation

Use the following pages to explore the validation system in detail:

- [Core Concepts](/docs/validation/concepts) — Understand schemas, rules, configuration, contexts, and results.
- [Schema](/docs/validation/schema) — Learn how to define validation schemas and field configurations.
- [Execution](/docs/validation/execution) — Understand validation flow, execution modes, rule ordering, and error handling.
- [Rules](/docs/validation/rules) — Reference all built-in validation rules and their behavior.
- [Errors](/docs/validation/errors) — Understand validation errors, configuration errors, and value handling.
- [API Reference](/docs/validation/api) — Reference the public validation functions, registry, types, and definitions.
- [Examples](/docs/validation/examples) — Explore practical examples of field, schema, and rule validation.

---

## Design Principles

FlowForge Validation follows several principles:

- **Declarative** — Validation behavior is described through configuration rather than embedded directly in UI components.
- **Reusable** — The validation engine can be used independently of specific form components.
- **Predictable** — Rule declaration order and execution modes define deterministic validation behavior.
- **Extensible** — Validation rules are resolved through a central registry.
- **Separation of concerns** — Validation logic is separated from presentation and form state management.
- **Structured errors** — Validation failures are returned through a consistent error model.

These principles allow the validation engine to serve as a reusable foundation for form validation without coupling validation logic to a specific UI implementation.