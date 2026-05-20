import { bodyParagraph, infoBox, renderEmailLayout } from './layout.template';
import { escapeHtml } from './utils';

export interface VerifyEmailTemplateParams {
  verifyUrl: string;
}

import type { EmailTemplateResult } from './types';

export function renderVerifyEmailTemplate(
  params: VerifyEmailTemplateParams,
): EmailTemplateResult {
  const safeUrl = escapeHtml(params.verifyUrl);

  const html = renderEmailLayout({
    preheader: 'Confirm your email to start using Todo App',
    headline: 'Verify your email',
    bodyHtml: `
      ${bodyParagraph('Thanks for signing up! Please confirm your email address to activate your account and start organizing your todos.')}
      ${infoBox('This link is valid for a limited time. If you did not create an account, you can safely ignore this email.', 'primary')}
    `,
    cta: { label: 'Verify email address', url: params.verifyUrl },
    footerNote:
      'If the button does not work, copy and paste this link into your browser:<br /><span style="word-break: break-all;">' +
      safeUrl +
      '</span>',
  });

  const text = `Verify your email\n\nThanks for signing up! Open the link below to verify your email address:\n\n${params.verifyUrl}\n\nIf you did not create an account, ignore this email.`;

  return { html, text };
}
