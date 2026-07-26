import { catchAsync } from '../../app/helper/catchAsync';
import { sendResponse } from '../../app/shared/sendResponse';
import { ContactService } from './contact.service';
import httpStatus from 'http-status';

export const handleSendEmail = catchAsync(async (req, res) => {
  const { name, email, subject, message } = req.body;

  if (!name || !email || !message) {
    return res.status(httpStatus.BAD_REQUEST).json({
      success: false,
      message: 'Missing required fields',
    });
  }

  // Use DB service (stores in PostgreSQL + sends email & Telegram notifications)
  const result = await ContactService.createContactMessageInDb({
    fullName: name,
    email,
    subject: subject || 'New Contact Message',
    message,
  });

  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Your message has been sent successfully!',
    data: result,
  });
});

const createContactMessage = catchAsync(async (req, res) => {
  const result = await ContactService.createContactMessageInDb(req.body);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.CREATED,
    message: 'Your message has been sent successfully!',
    data: result,
  });
});

const getAllContactMessages = catchAsync(async (req, res) => {
  const filters: Record<string, any> = {};
  if (req.query.searchTerm) {
    filters.searchTerm = req.query.searchTerm;
  }
  if (req.query.isRead !== undefined) {
    filters.isRead = req.query.isRead === 'true';
  }
  if (req.query.status) {
    filters.status = req.query.status;
  }

  const result = await ContactService.getAllContactMessagesFromDb(filters, req.query);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Contact messages retrieved successfully',
    data: result.data,
    meta: result.meta,
  });
});

const getUnreadCount = catchAsync(async (req, res) => {
  const result = await ContactService.getUnreadCountFromDb();
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Unread count retrieved successfully',
    data: result,
  });
});

const getSingleContactMessage = catchAsync(async (req, res) => {
  const id = req.params.id as string;
  const result = await ContactService.getSingleContactMessageFromDb(id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Contact message retrieved successfully',
    data: result,
  });
});

const replyToContactMessage = catchAsync(async (req, res) => {
  const id = req.params.id as string;
  const adminUser = req.user || {};
  const result = await ContactService.replyToContactMessageInDb(id, req.body, adminUser);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Reply email sent successfully to user!',
    data: result,
  });
});

const markAsRead = catchAsync(async (req, res) => {
  const id = req.params.id as string;
  const result = await ContactService.markAsReadInDb(id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Contact message marked as read',
    data: result,
  });
});

const deleteContactMessage = catchAsync(async (req, res) => {
  const id = req.params.id as string;
  const result = await ContactService.deleteContactMessageFromDb(id);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus.OK,
    message: 'Contact message deleted successfully',
    data: result,
  });
});

export const ContactController = {
  createContactMessage,
  getAllContactMessages,
  getUnreadCount,
  getSingleContactMessage,
  replyToContactMessage,
  markAsRead,
  deleteContactMessage,
};
