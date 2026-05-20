import { z } from 'zod';

export const PASSWORD_MIN_LENGTH = 8;

const PASSWORD_COMPLEXITY_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;

export const passwordFieldSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters`)
  .regex(
    PASSWORD_COMPLEXITY_REGEX,
    'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  );

export function passwordsMatchRefinement<T extends { password: string; confirmPassword: string }>(
  data: T,
): boolean {
  return data.password === data.confirmPassword;
}

export const passwordsMatchMessage = 'Passwords do not match';
