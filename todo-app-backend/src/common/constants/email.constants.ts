export const EMAIL_SUBJECTS = {
  VERIFY_EMAIL: 'Verify your TodoApp email',
  WELCOME: 'Welcome to TodoApp! 🎉',
  PASSWORD_RESET: 'Reset your TodoApp password',
  DEADLINE_24H: (title: string) => `⏰ Deadline tomorrow: "${title}"`,
  DEADLINE_1H: (title: string) => `🚨 Due in 1 hour: "${title}"`,
  COLLABORATION_INVITE: (inviterName: string) =>
    `${inviterName} invited you to collaborate on a task`,
} as const;

export const EMAIL_CONFIG = {
  MAX_RETRIES: 3,
  RETRY_DELAY_MS: 1000,
  FROM_DEFAULT: '"TodoApp" <noreply@todoapp.com>',
} as const;
