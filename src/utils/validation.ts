import { isValid, parseISO } from 'date-fns';

export function required(value: string, label: string) {
  return value.trim() ? '' : `${label} is required.`;
}

export function validateDate(value: string, label: string) {
  if (!value.trim()) {
    return `${label} is required.`;
  }

  const parsed = parseISO(value);
  return isValid(parsed) ? '' : `${label} must be a valid date.`;
}

export function validatePositiveNumber(value: string, label: string, allowZero = false) {
  if (!value.trim()) {
    return `${label} is required.`;
  }

  const parsed = Number(value);
  if (Number.isNaN(parsed)) {
    return `${label} must be a number.`;
  }

  if (allowZero ? parsed < 0 : parsed <= 0) {
    return `${label} must be ${allowZero ? 'zero or greater' : 'greater than zero'}.`;
  }

  return '';
}

export function validateLicense(value: string) {
  if (!value.trim()) {
    return 'License number is required.';
  }

  return /^[A-Z0-9-]{6,20}$/i.test(value)
    ? ''
    : 'License number must be 6-20 letters, numbers, or dashes.';
}

export function validatePhone(value: string) {
  if (!value.trim()) {
    return 'Phone number is required.';
  }

  return /^[0-9()+\-\s]{7,20}$/.test(value)
    ? ''
    : 'Phone number must contain valid digits and separators.';
}
