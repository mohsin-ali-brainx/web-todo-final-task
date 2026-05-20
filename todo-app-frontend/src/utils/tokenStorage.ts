import { STORAGE_KEYS } from '../constants/storage';

const LEGACY_KEYS = {
  ACCESS_TOKEN: 'todo_access_token',
  REFRESH_TOKEN: 'todo_refresh_token',
} as const;

function migrateLegacyTokens(): void {
  const hasNewAccess = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  const hasNewRefresh = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);

  if (hasNewAccess && hasNewRefresh) {
    return;
  }

  const legacyAccess = localStorage.getItem(LEGACY_KEYS.ACCESS_TOKEN);
  const legacyRefresh = localStorage.getItem(LEGACY_KEYS.REFRESH_TOKEN);

  if (!legacyAccess && !legacyRefresh) {
    return;
  }

  if (!hasNewAccess && legacyAccess) {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, legacyAccess);
  }
  if (!hasNewRefresh && legacyRefresh) {
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, legacyRefresh);
  }

  localStorage.removeItem(LEGACY_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(LEGACY_KEYS.REFRESH_TOKEN);
}

migrateLegacyTokens();

export function getAccessToken(): string | null {
  return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
}

export function setTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
  localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  localStorage.removeItem(LEGACY_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(LEGACY_KEYS.REFRESH_TOKEN);
}

export function clearTokens(): void {
  localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(LEGACY_KEYS.ACCESS_TOKEN);
  localStorage.removeItem(LEGACY_KEYS.REFRESH_TOKEN);
}
