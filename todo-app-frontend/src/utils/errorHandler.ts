import type { AxiosError } from 'axios';
import { ERROR_MESSAGES } from '../constants/ui';
import type { AxiosBaseQueryError } from '../api/axiosBaseQuery';
import type { ApiErrorResponse } from '../types/api.types';

function formatApiMessage(message: string | string[] | undefined): string | null {
  if (Array.isArray(message)) {
    return message.join(', ');
  }
  if (typeof message === 'string') {
    return message;
  }
  return null;
}

export function extractErrorMessage(error: unknown): string {
  if (isRtkQueryError(error)) {
    const formatted = formatApiMessage(error.data?.message);
    if (formatted) {
      return formatted;
    }
  }

  if (isAxiosApiError(error)) {
    const formatted = formatApiMessage(error.response?.data.message);
    if (formatted) {
      return formatted;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return ERROR_MESSAGES.UNEXPECTED;
}

function isRtkQueryError(error: unknown): error is AxiosBaseQueryError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'data' in error &&
    typeof (error as AxiosBaseQueryError).data === 'object'
  );
}

function isAxiosApiError(
  error: unknown,
): error is AxiosError<ApiErrorResponse> {
  return (
    typeof error === 'object' &&
    error !== null &&
    'isAxiosError' in error &&
    (error as AxiosError).isAxiosError === true
  );
}
