# API Reference

Complete TypeScript reference for components, hooks, and types in `@/engine/form`.

---

## Components

### `<Form>`
Root provider managing `FormStore`, validation, and submission[cite: 1].
* `initialValues?: Record<string, unknown>`[cite: 1]
* `validationSchema?: ValidationSchema`[cite: 1]
* `validationMode?: 'onChange' | 'onBlur' | 'onSubmit'`[cite: 1]
* `clearOnHide?: boolean` (Default: `true`)[cite: 1]
* `submitParam?: Record<string, unknown>`[cite: 1]
* `submitService?: string`[cite: 1]
* `onSubmit?: (payload: any, context: FormSubmitContext) => Promise<void> | void`[cite: 1]

### Connected Form Controls
Direct JSX controls imported from `@/engine/form`:
* `<Input name="..." label="..." required ... />`
* `<InputType type="email" name="..." label="..." />`
* `<Textarea name="..." label="..." rows={3} />`
* `<Select name="..." label="..." options={[...]} />`
* `<Checkbox name="..." label="..." />`
* `<Switch name="..." label="..." />`
* `<Radio name="..." label="..." />`
* `<GroupInput name="..." items={[...]} />`

---

## Hooks

### `useField<T>(name: string, options?: UseFieldOptions<T>): UseFieldReturn<T>`
Headless subscription hook for connecting any control to `FormStore`[cite: 1].
* `value: T`[cite: 1]
* `error?: string`[cite: 1]
* `touched: boolean`[cite: 1]
* `dirty: boolean`[cite: 1]
* `disabled: boolean`[cite: 1]
* `visible: boolean` (Reflects `effectiveVisible`)[cite: 1]
* `setValue: (val: T) => void`[cite: 1]
* `setTouched: (touched?: boolean) => void`[cite: 1]

### `useFormStatus(): { isSubmitting: boolean; isSubmitSuccessful: boolean; submitCount: number }`
Subscribes to submission flags without re-rendering when field values change[cite: 1].

### `useCondition(predicate?: DependencyPredicate): boolean`
React hook evaluating reactive condition rules in JSX forms[cite: 1].