import { Injectable } from '@nestjs/common';
import {
  renderCollaborationInviteTemplate,
  renderDeadline1hTemplate,
  renderDeadline24hTemplate,
  renderPasswordResetTemplate,
  renderVerifyEmailTemplate,
  renderWelcomeEmailTemplate,
} from './templates';
import type {
  CollaborationInviteTemplateParams,
  Deadline1hTemplateParams,
  Deadline24hTemplateParams,
  EmailTemplateResult,
  PasswordResetTemplateParams,
  VerifyEmailTemplateParams,
  WelcomeEmailTemplateParams,
} from './templates';

@Injectable()
export class EmailTemplateService {
  verifyEmail(params: VerifyEmailTemplateParams): EmailTemplateResult {
    return renderVerifyEmailTemplate(params);
  }

  welcome(params: WelcomeEmailTemplateParams): EmailTemplateResult {
    return renderWelcomeEmailTemplate(params);
  }

  passwordReset(params: PasswordResetTemplateParams): EmailTemplateResult {
    return renderPasswordResetTemplate(params);
  }

  deadline24h(params: Deadline24hTemplateParams): EmailTemplateResult {
    return renderDeadline24hTemplate(params);
  }

  deadline1h(params: Deadline1hTemplateParams): EmailTemplateResult {
    return renderDeadline1hTemplate(params);
  }

  collaborationInvite(
    params: CollaborationInviteTemplateParams,
  ): EmailTemplateResult {
    return renderCollaborationInviteTemplate(params);
  }
}
