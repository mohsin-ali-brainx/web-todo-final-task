import { bodyParagraph, infoBox, renderEmailLayout } from './layout.template';
import { escapeHtml } from './utils';

export interface PasswordResetTemplateParams {
  resetUrl: string;
  expiryLabel: string;
}

import type { EmailTemplateResult } from './types';

export function renderPasswordResetTemplate(
  params: PasswordResetTemplateParams,
): EmailTemplateResult {
  const safeUrl = escapeHtml(params.resetUrl);
  const safeExpiry = escapeHtml(params.expiryLabel);

  const html = renderEmailLayout({
    preheader: 'Reset your Todo App password',
    headline: 'Reset your password',
    bodyHtml: `
      ${bodyParagraph('We received a request to reset the password for your account. Click the button below to choose a new password.')}
      ${infoBox(`This link expires in <strong>${safeExpiry}</strong>. If you did not request a password reset, you can ignore this email — your password will stay the same.`, 'warning')}
    `,
    cta: { label: 'Reset password', url: params.resetUrl },
    footerNote:
      'If the button does not work, copy and paste this link into your browser:<br /><span style="word-break: break-all;">' +
      safeUrl +
      '</span>',
  });

  const text = `Reset your password\n\nWe received a request to reset your password. Open the link below (expires in ${params.expiryLabel}):\n\n${params.resetUrl}\n\nIf you did not request this, ignore this email.`;

  return { html, text };
}
