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

export const ContactValidation = {
  createContactSchema,
};
