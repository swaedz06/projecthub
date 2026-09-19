import nodemailer from 'nodemailer';
import { config } from '../config/env.js';

let transporter: nodemailer.Transporter | null = null;

if (config.email.user && config.email.password) {
  transporter = nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.port === 465,
    auth: {
      user: config.email.user,
      pass: config.email.password,
    },
  });
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}): Promise<{ sent: boolean; messageId?: string; reason?: string }> {
  if (!transporter) {
    console.log(`[Email Service - Unconfigured] Simulated sending email to: ${to} | Subject: ${subject}`);
    return {
      sent: false,
      reason: 'SMTP credentials not configured. In-app notifications utilized.',
    };
  }

  try {
    const info = await transporter.sendMail({
      from: config.email.from,
      to,
      subject,
      text: text || subject,
      html,
    });
    console.log(`[Email Service] Email sent successfully to ${to}: ${info.messageId}`);
    return { sent: true, messageId: info.messageId };
  } catch (error: any) {
    console.error(`[Email Service] Failed to send email to ${to}:`, error.message);
    return { sent: false, reason: error.message };
  }
}

export function generateInvitationEmailHtml(projectName: string, inviterName: string, inviteLink: string) {
  return `
    <div style="font-family: Arial, sans-serif; background-color: #07090D; color: #E2E8F0; padding: 40px 20px; border-radius: 8px; max-width: 600px; margin: 0 auto;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #6366F1; margin: 0; font-size: 28px; letter-spacing: -0.5px;">ProjectHub</h1>
        <p style="color: #94A3B8; font-size: 14px; margin-top: 4px;">Build. Collaborate. Track. Showcase.</p>
      </div>
      <div style="background-color: #0B0F15; border: 1px solid #202735; border-radius: 8px; padding: 24px; margin-bottom: 24px;">
        <h2 style="color: #F8FAFC; font-size: 18px; margin-top: 0;">You've been invited to join a project!</h2>
        <p style="color: #94A3B8; line-height: 1.6;">
          <strong style="color: #E2E8F0;">${inviterName}</strong> has invited you to collaborate on the project <strong style="color: #6366F1;">${projectName}</strong> on ProjectHub.
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${inviteLink}" style="background-color: #6366F1; color: #FFFFFF; text-decoration: none; padding: 12px 28px; border-radius: 6px; font-weight: 600; display: inline-block;">
            Review Invitation
          </a>
        </div>
        <p style="color: #64748B; font-size: 13px; margin: 0;">
          If you don't have a ProjectHub account yet, you can sign up with this email address to accept your invitation.
        </p>
      </div>
      <p style="text-align: center; color: #475569; font-size: 12px; margin: 0;">
        &copy; ${new Date().getFullYear()} ProjectHub College Platform. All rights reserved.
      </p>
    </div>
  `;
}
