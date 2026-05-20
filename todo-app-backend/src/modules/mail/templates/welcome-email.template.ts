import { bodyParagraph, renderEmailLayout } from './layout.template';
import { escapeHtml } from './utils';

export interface WelcomeEmailTemplateParams {
  name: string;
  appUrl: string;
}

import type { EmailTemplateResult } from './types';

export function renderWelcomeEmailTemplate(
  params: WelcomeEmailTemplateParams,
): EmailTemplateResult {
  const safeName = escapeHtml(params.name);

  const html = renderEmailLayout({
    preheader: 'Your email is verified — welcome aboard!',
    headline: `Welcome, ${safeName}!`,
    bodyHtml: `
      ${bodyParagraph('Your email has been verified successfully. You are all set to create todos, assign categories, collaborate with others, and stay on top of deadlines.')}
      ${bodyParagraph('Open Todo App to create your first task or explore invitations and notifications from your dashboard.')}
    `,
    cta: { label: 'Open Todo App', url: params.appUrl },
  });

  const text = `Welcome, ${params.name}!\n\nYour email is verified. Start organizing your todos at:\n\n${params.appUrl}`;

  return { html, text };
}
