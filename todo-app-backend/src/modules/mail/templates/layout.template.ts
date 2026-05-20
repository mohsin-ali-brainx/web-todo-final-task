import { APP_CONFIG } from '../../../common/constants';

export interface EmailCta {
  label: string;
  url: string;
}

export interface EmailLayoutParams {
  preheader: string;
  headline: string;
  bodyHtml: string;
  cta?: EmailCta;
  footerNote?: string;
}

const BRAND = {
  primary: '#6366f1',
  primaryDark: '#4f46e5',
  bg: '#f1f5f9',
  surface: '#ffffff',
  text: '#0f172a',
  muted: '#64748b',
  border: '#e2e8f0',
  warning: '#f59e0b',
  danger: '#ef4444',
  success: '#10b981',
} as const;

export function renderEmailLayout(params: EmailLayoutParams): string {
  const appName = APP_CONFIG.APP_NAME;
  const year = new Date().getFullYear();
  const ctaBlock = params.cta
    ? `
        <tr>
          <td style="padding: 8px 32px 32px;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="border-radius: 10px; background: linear-gradient(135deg, ${BRAND.primary} 0%, ${BRAND.primaryDark} 100%);">
                  <a href="${params.cta.url}" target="_blank" style="display: inline-block; padding: 14px 28px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; font-weight: 600; color: #ffffff; text-decoration: none;">
                    ${params.cta.label}
                  </a>
                </td>
              </tr>
            </table>
          </td>
        </tr>`
    : '';

  const footerNote = params.footerNote
    ? `<p style="margin: 12px 0 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12px; line-height: 1.5; color: ${BRAND.muted};">${params.footerNote}</p>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${params.headline}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    @media only screen and (max-width: 620px) {
      .email-container { width: 100% !important; }
      .email-padding { padding-left: 20px !important; padding-right: 20px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: ${BRAND.bg}; -webkit-font-smoothing: antialiased;">
  <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all;">${params.preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${BRAND.bg};">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="max-width: 600px; width: 100%;">
          <tr>
            <td align="center" style="padding-bottom: 24px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="width: 40px; height: 40px; border-radius: 12px; background: linear-gradient(135deg, ${BRAND.primary} 0%, ${BRAND.primaryDark} 100%); text-align: center; vertical-align: middle;">
                    <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 20px; font-weight: 700; color: #ffffff; line-height: 40px;">✓</span>
                  </td>
                  <td style="padding-left: 12px;">
                    <span style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 22px; font-weight: 700; color: ${BRAND.text}; letter-spacing: -0.02em;">${appName}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: ${BRAND.surface}; border-radius: 16px; border: 1px solid ${BRAND.border}; box-shadow: 0 4px 6px -1px rgba(15, 23, 42, 0.08);">
                <tr>
                  <td class="email-padding" style="padding: 36px 32px 24px;">
                    <h1 style="margin: 0 0 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 24px; font-weight: 700; line-height: 1.3; color: ${BRAND.text}; letter-spacing: -0.02em;">
                      ${params.headline}
                    </h1>
                    ${params.bodyHtml}
                  </td>
                </tr>
                ${ctaBlock}
              </table>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding: 24px 16px 0;">
              <p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 12px; line-height: 1.5; color: ${BRAND.muted};">
                © ${year} ${appName}. You received this email because of your account activity.
              </p>
              ${footerNote}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function infoBox(
  content: string,
  accent: 'primary' | 'warning' | 'danger' | 'success' = 'primary',
): string {
  const accents = {
    primary: { bg: '#eef2ff', border: '#c7d2fe', text: BRAND.primaryDark },
    warning: { bg: '#fffbeb', border: '#fde68a', text: '#b45309' },
    danger: { bg: '#fef2f2', border: '#fecaca', text: BRAND.danger },
    success: { bg: '#ecfdf5', border: '#a7f3d0', text: '#047857' },
  };
  const style = accents[accent];

  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin: 20px 0;">
      <tr>
        <td style="padding: 16px 18px; background-color: ${style.bg}; border: 1px solid ${style.border}; border-radius: 12px;">
          <p style="margin: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.6; color: ${style.text};">
            ${content}
          </p>
        </td>
      </tr>
    </table>`;
}

export function bodyParagraph(text: string): string {
  return `<p style="margin: 0 0 12px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; font-size: 15px; line-height: 1.65; color: ${BRAND.text};">${text}</p>`;
}
