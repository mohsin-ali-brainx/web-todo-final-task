export const DEADLINE = {
  NOTIFY_24H_MS: 24 * 60 * 60 * 1000,
  NOTIFY_1H_MS: 1 * 60 * 60 * 1000,
  WINDOW_BUFFER_MS: 30 * 60 * 1000,
  NOTIFY_24H_HOURS: 24,
  NOTIFY_1H_HOURS: 1,
  RECENT_NOTIFICATION_HOURS: 2,
} as const;

export const CRON_EXPRESSIONS = {
  EVERY_HOUR: '0 * * * *',
  EVERY_MIDNIGHT: '0 0 * * *',
  EVERY_MINUTE: '* * * * *',
} as const;
