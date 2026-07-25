import { z } from 'zod';

const registerUserSchema = z.object({
  body: z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(4, 'Password must be at least 4 characters'),
    phone: z.string().optional().nullable(),
    className: z.string().optional().nullable(),
    schoolName: z.string().optional().nullable(),
  }),
});

const loginUserSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

const changePasswordSchema = z.object({
  body: z.object({
    oldPassword: z.string().min(1, 'Old password is required'),
    newPassword: z.string().min(4, 'New password must be at least 4 characters'),
  }),
});

export const AuthValidation = {
  registerUserSchema,
  loginUserSchema,
  changePasswordSchema,
};
