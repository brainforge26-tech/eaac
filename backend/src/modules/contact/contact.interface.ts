import { ContactMessageStatus } from '@prisma/client';

export interface IContactReply {
  id?: string;
  contactMessageId: string;
  senderName: string;
  senderEmail: string;
  replySubject: string;
  replyBody: string;
  createdAt?: Date;
}

export interface IContactMessage {
  id?: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  isRead?: boolean;
  status?: ContactMessageStatus;
  repliedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
  replies?: IContactReply[];
}

export interface IContactMessageFilters {
  searchTerm?: string;
  isRead?: boolean;
  status?: ContactMessageStatus;
}
