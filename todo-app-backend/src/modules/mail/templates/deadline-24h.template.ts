import { bodyParagraph, infoBox, renderEmailLayout } from './layout.template';
import { escapeHtml, formatEmailDate } from './utils';

export interface Deadline24hTemplateParams {
  title: string;
  dueDate: Date;
  appUrl: string;
}

import type { EmailTemplateResult } from './types';

export function renderDeadline24hTemplate(
  params: Deadline24hTemplateParams,
): EmailTemplateResult {
  const safeTitle = escapeHtml(params.title);
  const formatted = escapeHtml(formatEmailDate(params.dueDate));

  const html = renderEmailLayout({
    preheader: `"${safeTitle}" is due in about 24 hours`,
    headline: 'Deadline tomorrow',
    bodyHtml: `
      ${bodyParagraph('This is a friendly reminder that one of your todos is due in about <strong>24 hours</strong>.')}
      ${infoBox(`<strong style="color: #0f172a;">${safeTitle}</strong><br /><span style="color: #64748b;">Due: ${formatted}</span>`, 'warning')}
      ${bodyParagraph('Plan ahead so you can finish on time — open the app to review or update this task.')}
    `,
    cta: { label: 'View todos', url: params.appUrl },
  });

  const text = `Deadline tomorrow\n\nReminder: "${params.title}" is due in about 24 hours.\nDue: ${formatEmailDate(params.dueDate)}\n\nOpen the app: ${params.appUrl}`;

  return { html, text };
}
