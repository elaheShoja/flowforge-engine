import { ValidationRuleRegistry } from "./registry";

import {
  requiredRule,
  minLengthRule,
  maxLengthRule,
  minRule,
  maxRule,
  patternRule,
  emailRule,
  containsRule,
  notContainsRule,
  startsWithRule,
  endsWithRule,
  alphaRule,
  numericRule,
  alphaNumericRule,
  trimmedRule,
  lengthRule,
  integerRule,
  decimalRule,
  positiveRule,
  negativeRule,
  multipleOfRule,
  betweenRule,
  equalsRule,
  notEqualsRule,
} from "../rules";

export const validationRegistry =
  new ValidationRuleRegistry();

validationRegistry.registerMany([
  requiredRule,
  minLengthRule,
  maxLengthRule,
  minRule,
  maxRule,
  patternRule,
  emailRule,
  containsRule,
  notContainsRule,
  startsWithRule,
  endsWithRule,
  alphaRule,
  numericRule,
  alphaNumericRule,
  trimmedRule,
  lengthRule,
  integerRule,
  decimalRule,
  positiveRule,
  negativeRule,
  multipleOfRule,
  betweenRule,
  equalsRule,
  notEqualsRule,
]);

export {
  ValidationRuleRegistry,
} from "./registry";

export {
  validate,
  validateField,
  validateSchema,
} from "./executor";