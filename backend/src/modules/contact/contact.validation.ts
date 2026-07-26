import { z } from 'zod';

const createContactSchema = z.object({
  body: z
    .object({
      fullName: z.string().optional(),
      name: z.string().optional(),
      email: z.string().email('Valid email address is required'),
      subject: z.string().min(1, 'Subject is required'),
      message: z.string().min(1, 'Message is required'),
    })
    .refine((data) => !!(data.fullName || data.name), {
      message: 'Name is required',
      path: ['fullName'],
    }),
});

const replyContactSchema = z.object({
  body: z.object({
    replySubject: z.string().min(1, 'Reply subject is required'),
    replyBody: z.string().min(1, 'Reply message content is required'),
  }),
});

export const ContactValidation = {
  createContactSchema,
  replyContactSchema,
};
