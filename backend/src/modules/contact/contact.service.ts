import prisma from '../../app/shared/prisma';
import { IContactMessageFilters } from './contact.interface';
import { sendContactAdminEmail, sendReplyEmailToUser } from '../../app/shared/sendEmail';
import { sendTelegramNotification } from '../../app/shared/sendTelegram';
import { ContactMessageStatus } from '@prisma/client';

const createContactMessageInDb = async (payload: {
  fullName?: string;
  name?: string;
  email: string;
  subject: string;
  message: string;
}) => {
  const fullName = payload.fullName || payload.name || 'Anonymous';

  // Save into PostgreSQL database
  const result = await prisma.contactMessage.create({
    data: {
      fullName,
      email: payload.email,
      subject: payload.subject,
      message: payload.message,
      status: ContactMessageStatus.PENDING,
    },
  });

  // Attempt to send Email notification (isolated in try/catch)
  try {
    await sendContactAdminEmail({
      fullName: result.fullName,
      email: result.email,
      subject: result.subject,
      message: result.message,
      createdAt: result.createdAt,
    });
  } catch (emailError) {
    console.error('Failed to send email notification:', emailError);
  }

  // Attempt to send Telegram notification (isolated in try/catch)
  try {
    await sendTelegramNotification({
      fullName: result.fullName,
      email: result.email,
      subject: result.subject,
      message: result.message,
      createdAt: result.createdAt,
    });
  } catch (telegramError) {
    console.error('Failed to send Telegram notification:', telegramError);
  }

  return result;
};

const getAllContactMessagesFromDb = async (
  filters: IContactMessageFilters,
  query: Record<string, unknown>
) => {
  const page = Number(query?.page) || 1;
  const limit = Number(query?.limit) || 10;
  const skip = (page - 1) * limit;

  const andConditions: any[] = [];

  if (filters.searchTerm) {
    andConditions.push({
      OR: [
        { fullName: { contains: filters.searchTerm, mode: 'insensitive' } },
        { email: { contains: filters.searchTerm, mode: 'insensitive' } },
        { subject: { contains: filters.searchTerm, mode: 'insensitive' } },
      ],
    });
  }

  if (filters.isRead !== undefined) {
    andConditions.push({ isRead: filters.isRead });
  }

  if (filters.status) {
    andConditions.push({ status: filters.status });
  }

  const where = andConditions.length > 0 ? { AND: andConditions } : {};

  const [result, total, unreadCount] = await Promise.all([
    prisma.contactMessage.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        replies: {
          orderBy: { createdAt: 'desc' },
        },
      },
    }),
    prisma.contactMessage.count({ where }),
    prisma.contactMessage.count({ where: { isRead: false } }),
  ]);

  return {
    meta: { page, limit, total, unreadCount },
    data: result,
  };
};

const getUnreadCountFromDb = async () => {
  const count = await prisma.contactMessage.count({
    where: { isRead: false },
  });
  return { unreadCount: count };
};

const getSingleContactMessageFromDb = async (id: string) => {
  const result = await prisma.contactMessage.findUniqueOrThrow({
    where: { id },
    include: {
      replies: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  // Automatically mark as read when viewed
  if (!result.isRead) {
    await prisma.contactMessage.update({
      where: { id },
      data: { isRead: true },
    });
    result.isRead = true;
  }

  return result;
};

const replyToContactMessageInDb = async (
  id: string,
  payload: { replySubject: string; replyBody: string },
  adminUser?: any
) => {
  const contactMessage = await prisma.contactMessage.findUniqueOrThrow({
    where: { id },
  });

  const senderName = adminUser.name || 'DOHS Coaching Center Admin';
  const senderEmail = adminUser.email || 'admin@dohsedu.com';

  // 1. Send Email to user via Nodemailer Gmail SMTP
  await sendReplyEmailToUser({
    toEmail: contactMessage.email,
    toName: contactMessage.fullName,
    replySubject: payload.replySubject,
    replyHtml: payload.replyBody,
    adminName: senderName,
  });

  // 2. Save reply history into PostgreSQL
  const replyRecord = await prisma.contactReply.create({
    data: {
      contactMessageId: id,
      senderName,
      senderEmail,
      replySubject: payload.replySubject,
      replyBody: payload.replyBody,
    },
  });

  // 3. Update ContactMessage status, isRead, and repliedAt timestamp
  const updatedMessage = await prisma.contactMessage.update({
    where: { id },
    data: {
      status: ContactMessageStatus.REPLIED,
      isRead: true,
      repliedAt: new Date(),
    },
    include: {
      replies: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  return {
    message: updatedMessage,
    reply: replyRecord,
  };
};

const markAsReadInDb = async (id: string) => {
  const result = await prisma.contactMessage.update({
    where: { id },
    data: { isRead: true },
  });
  return result;
};

const deleteContactMessageFromDb = async (id: string) => {
  const result = await prisma.contactMessage.delete({
    where: { id },
  });
  return result;
};

export const ContactService = {
  createContactMessageInDb,
  getAllContactMessagesFromDb,
  getUnreadCountFromDb,
  getSingleContactMessageFromDb,
  replyToContactMessageInDb,
  markAsReadInDb,
  deleteContactMessageFromDb,
};
