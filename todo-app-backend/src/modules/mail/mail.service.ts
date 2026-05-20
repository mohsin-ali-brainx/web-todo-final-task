import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Transporter } from 'nodemailer';
import { EMAIL_SUBJECTS, TOKEN_EXPIRY } from '../../common/constants';
import { createMailTransporter } from '../../config/email.config';
import { EmailTemplateService } from './email-template.service';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;
  private readonly fromAddress: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly emailTemplateService: EmailTemplateService,
  ) {
    const { transporter, from, smtp } = createMailTransporter(configService);
    this.transporter = transporter;
    this.fromAddress = from;
    this.logger.log(
      `SMTP configured: ${smtp.host}:${smtp.port} (secure=${smtp.secure})`,
    );
  }

  async sendVerificationEmail(email: string, token: string): Promise<void> {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    const verifyUrl = `${frontendUrl}/verify-email?token=${token}`;
    const { html, text } = this.emailTemplateService.verifyEmail({ verifyUrl });

    await this.sendMail(email, EMAIL_SUBJECTS.VERIFY_EMAIL, text, html);
  }

  async sendWelcomeEmail(email: string, name: string): Promise<void> {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    const { html, text } = this.emailTemplateService.welcome({
      name,
      appUrl: frontendUrl,
    });

    await this.sendMail(email, EMAIL_SUBJECTS.WELCOME, text, html);
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    const resetUrl = `${frontendUrl}/reset-password?token=${token}`;
    const { html, text } = this.emailTemplateService.passwordReset({
      resetUrl,
      expiryLabel: TOKEN_EXPIRY.RESET_PASSWORD_LABEL,
    });

    await this.sendMail(email, EMAIL_SUBJECTS.PASSWORD_RESET, text, html);
  }

  async sendDeadline24hEmail(
    email: string,
    title: string,
    dueDate: Date,
  ): Promise<void> {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    const { html, text } = this.emailTemplateService.deadline24h({
      title,
      dueDate,
      appUrl: frontendUrl,
    });

    await this.sendMail(email, EMAIL_SUBJECTS.DEADLINE_24H(title), text, html);
  }

  async sendDeadline1hEmail(
    email: string,
    title: string,
    dueDate: Date,
  ): Promise<void> {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    const { html, text } = this.emailTemplateService.deadline1h({
      title,
      dueDate,
      appUrl: frontendUrl,
    });

    await this.sendMail(email, EMAIL_SUBJECTS.DEADLINE_1H(title), text, html);
  }

  async sendCollaborationInviteEmail(
    email: string,
    inviterName: string,
    todoTitle: string,
    todoId: string,
  ): Promise<void> {
    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    const inviteUrl = `${frontendUrl}/todos/${todoId}/collaboration`;
    const { html, text } = this.emailTemplateService.collaborationInvite({
      inviterName,
      todoTitle,
      inviteUrl,
    });

    await this.sendMail(
      email,
      EMAIL_SUBJECTS.COLLABORATION_INVITE(inviterName),
      text,
      html,
    );
  }

  private async sendMail(
    to: string,
    subject: string,
    text: string,
    html: string,
  ): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: this.fromAddress,
        to,
        subject,
        text,
        html,
      });
      this.logger.log(`Email sent: "${subject}" -> ${to}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error(`Failed to send email to ${to}: ${message}`);
    }
  }
}
