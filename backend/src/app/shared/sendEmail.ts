import nodemailer from 'nodemailer';
import config from '../config';

export const sendEmail = async (
  to: string,
  html: string,
  subject: string = 'New Contact Message from Website',
  userEmail?: string,
  userName?: string
) => {
  const host = config.smtp_host || 'smtp.gmail.com';
  const port = Number(config.smtp_port || 587);
  const user = config.smtp_user || config.email_user;
  const pass = config.smtp_pass || config.email_pass;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });

  const fromName = userName || 'Website Contact Form';
  const from = `"${fromName}" <${user}>`;

  await transporter.sendMail({
    from,
    replyTo: userEmail || user,
    to,
    subject,
    html,
  });
};

export const sendContactAdminEmail = async (payload: {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  createdAt?: Date | string;
}) => {
  const timeString = payload.createdAt
    ? new Date(payload.createdAt).toLocaleString('en-US', { timeZone: 'Asia/Dhaka' })
    : new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' });

  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 8px;">
      <h2 style="color: #146373; border-bottom: 2px solid #146373; padding-bottom: 10px;">New Contact Message from Website</h2>
      <p style="font-size: 15px; margin: 8px 0;"><strong>Name:</strong> ${payload.fullName}</p>
      <p style="font-size: 15px; margin: 8px 0;"><strong>Email:</strong> ${payload.email}</p>
      <p style="font-size: 15px; margin: 8px 0;"><strong>Subject:</strong> ${payload.subject}</p>
      <div style="margin-top: 15px; background: #f9f9f9; padding: 15px; border-left: 4px solid #146373; border-radius: 4px;">
        <strong>Message:</strong>
        <p style="white-space: pre-wrap; font-size: 14px; margin-top: 5px;">${payload.message}</p>
      </div>
      <p style="font-size: 13px; color: #777; margin-top: 20px;"><strong>Time:</strong> ${timeString}</p>
    </div>
  `;

  const targetEmail = config.admin_email || config.owner_email || config.email_user;

  await sendEmail(
    targetEmail,
    html,
    'New Contact Message from Website',
    payload.email,
    payload.fullName
  );
};

export const sendReplyEmailToUser = async (payload: {
  toEmail: string;
  toName: string;
  replySubject: string;
  replyHtml: string;
  adminName?: string;
}) => {
  const host = config.smtp_host || 'smtp.gmail.com';
  const port = Number(config.smtp_port || 587);
  const user = config.smtp_user || config.email_user;
  const pass = config.smtp_pass || config.email_pass;
  const adminEmail = config.admin_email || config.owner_email || user;

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });

  const senderName = payload.adminName || 'DOHS Coaching Center Admin';
  const from = `"${senderName}" <${user}>`;

  const formattedBody = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 650px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 12px; background-color: #ffffff;">
      <div style="background: linear-gradient(135deg, #146373 0%, #0d4652 100%); padding: 18px 24px; border-radius: 8px 8px 0 0; color: #ffffff;">
        <h2 style="margin: 0; font-size: 20px; font-weight: 600;">DOHS Coaching Center</h2>
        <p style="margin: 4px 0 0 0; font-size: 13px; opacity: 0.85;">Response to your contact inquiry</p>
      </div>

      <div style="padding: 24px;">
        <p style="font-size: 15px; margin-top: 0;">Dear <strong>${payload.toName}</strong>,</p>
        
        <div style="margin: 20px 0; font-size: 15px; line-height: 1.6; color: #2d3748;">
          ${payload.replyHtml}
        </div>

        <div style="margin-top: 30px; padding-top: 18px; border-top: 1px solid #edf2f7; font-size: 13px; color: #718096;">
          <p style="margin: 0;">Best regards,</p>
          <p style="margin: 4px 0 0 0; font-weight: 600; color: #146373;">${senderName}</p>
          <p style="margin: 2px 0 0 0;">DOHS Coaching Center Support Team</p>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from,
    replyTo: adminEmail,
    to: payload.toEmail,
    subject: payload.replySubject,
    html: formattedBody,
  });
};
