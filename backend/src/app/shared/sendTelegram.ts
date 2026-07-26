import config from '../config';

export interface ITelegramNotificationPayload {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  createdAt?: Date | string;
}

export const sendTelegramNotification = async (payload: ITelegramNotificationPayload): Promise<void> => {
  const token = config.telegram_bot_token;
  const chatId = config.telegram_chat_id;

  if (!token || !chatId) {
    console.warn('Telegram bot token or chat ID is missing in environment variables.');
    return;
  }

  const timeString = payload.createdAt
    ? new Date(payload.createdAt).toLocaleString('en-US', { timeZone: 'Asia/Dhaka' })
    : new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' });

  const text = `📩 *New Contact Message from Website*\n\n👤 *Name:* ${payload.fullName}\n📧 *Email:* ${payload.email}\n📌 *Subject:* ${payload.subject}\n💬 *Message:* ${payload.message}\n⏰ *Time:* ${timeString}`;

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'Markdown',
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Telegram API error:', response.status, errText);
    }
  } catch (error) {
    console.error('Failed to send Telegram notification:', error);
  }
};
