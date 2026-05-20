import { bodyParagraph, infoBox, renderEmailLayout } from './layout.template';
import { escapeHtml } from './utils';

export interface CollaborationInviteTemplateParams {
  inviterName: string;
  todoTitle: string;
  inviteUrl: string;
}

import type { EmailTemplateResult } from './types';

export function renderCollaborationInviteTemplate(
  params: CollaborationInviteTemplateParams,
): EmailTemplateResult {
  const safeInviter = escapeHtml(params.inviterName);
  const safeTitle = escapeHtml(params.todoTitle);

  const html = renderEmailLayout({
    preheader: `${safeInviter} invited you to collaborate on a todo`,
    headline: 'Collaboration invitation',
    bodyHtml: `
      ${bodyParagraph(`<strong>${safeInviter}</strong> has invited you to collaborate on a todo. You can accept or decline the invitation from your dashboard.`)}
      ${infoBox(`<span style="color: #64748b; font-size: 13px;">Todo</span><br /><strong style="color: #0f172a; font-size: 16px;">${safeTitle}</strong>`, 'primary')}
      ${bodyParagraph('Once accepted, you will be able to view and work on this task according to your assigned role.')}
    `,
    cta: { label: 'View invitation', url: params.inviteUrl },
  });

  const text = `Collaboration invitation\n\n${params.inviterName} invited you to collaborate on "${params.todoTitle}".\n\nView invitation: ${params.inviteUrl}`;

  return { html, text };
}
