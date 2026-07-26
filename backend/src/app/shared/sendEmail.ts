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
