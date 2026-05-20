import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';

export interface SmtpSettings {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
  from: string;
}

export function loadSmtpSettings(configService: ConfigService): SmtpSettings {
  const port = configService.get<number>('SMTP_PORT', 587);
  const pass =
    configService.get<string>('SMTP_PASS') ??
    configService.get<string>('SMTP_PASSWORD');
  const from =
    configService.get<string>('MAIL_FROM') ??
    configService.get<string>('SMTP_FROM');

  if (!pass) {
    throw new Error('SMTP_PASS or SMTP_PASSWORD must be set in environment');
  }

  if (!from) {
    throw new Error('MAIL_FROM or SMTP_FROM must be set in environment');
  }

  return {
    host: configService.getOrThrow<string>('SMTP_HOST'),
    port,
    secure: port === 465,
    auth: {
      user: configService.getOrThrow<string>('SMTP_USER'),
      pass,
    },
    from,
  };
}

export function createMailTransporter(configService: ConfigService): {
  transporter: Transporter;
  from: string;
  smtp: SmtpSettings;
} {
  const smtp = loadSmtpSettings(configService);

  return {
    smtp,
    from: smtp.from,
    transporter: nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.secure,
      auth: smtp.auth,
    }),
  };
}
