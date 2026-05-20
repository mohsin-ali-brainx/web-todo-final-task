import { bodyParagraph, infoBox, renderEmailLayout } from './layout.template';
import { escapeHtml, formatEmailDate } from './utils';

export interface Deadline1hTemplateParams {
  title: string;
  dueDate: Date;
  appUrl: string;
}

import type { EmailTemplateResult } from './types';

export function renderDeadline1hTemplate(
  params: Deadline1hTemplateParams,
): EmailTemplateResult {
  const safeTitle = escapeHtml(params.title);
  const formatted = escapeHtml(formatEmailDate(params.dueDate));

  const html = renderEmailLayout({
    preheader: `Urgent: "${safeTitle}" is due in about 1 hour`,
    headline: 'Due in 1 hour',
    bodyHtml: `
      ${bodyParagraph('<strong style="color: #ef4444;">Urgent reminder</strong> — one of your todos is due in about <strong>1 hour</strong>.')}
      ${infoBox(`<strong style="color: #0f172a;">${safeTitle}</strong><br /><span style="color: #64748b;">Due: ${formatted}</span>`, 'danger')}
      ${bodyParagraph('Take action now if you have not completed this task yet.')}
    `,
    cta: { label: 'Open todo now', url: params.appUrl },
  });

  const text = `Due in 1 hour\n\nUrgent: "${params.title}" is due in about 1 hour.\nDue: ${formatEmailDate(params.dueDate)}\n\nOpen the app: ${params.appUrl}`;

  return { html, text };
}
