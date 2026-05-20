const VERIFY_STORAGE_PREFIX = 'email-verify:';

export function getVerifyStorageKey(token: string): string {
  return `${VERIFY_STORAGE_PREFIX}${token}`;
}

export function getVerifyAttemptStatus(token: string): string | null {
  return sessionStorage.getItem(getVerifyStorageKey(token));
}

export function markVerifyInFlight(token: string): void {
  sessionStorage.setItem(getVerifyStorageKey(token), 'in-flight');
}

export function markVerifyComplete(token: string): void {
  sessionStorage.setItem(getVerifyStorageKey(token), 'done');
}

export function clearVerifyAttempt(token: string): void {
  sessionStorage.removeItem(getVerifyStorageKey(token));
}
