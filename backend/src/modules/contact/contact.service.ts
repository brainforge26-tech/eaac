import prisma from '../../app/shared/prisma';
import { IContactMessageFilters } from './contact.interface';
import { sendContactAdminEmail } from '../../app/shared/sendEmail';
import { sendTelegramNotification } from '../../app/shared/sendTelegram';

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
    },
  });

  // Attempt to send Email notification (isolated in try/catch so failure doesn't roll back DB transaction)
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

  const where = andConditions.length > 0 ? { AND: andConditions } : {};

  const [result, total, unreadCount] = await Promise.all([
    prisma.contactMessage.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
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
  });
  return result;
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
  markAsReadInDb,
  deleteContactMessageFromDb,
};
