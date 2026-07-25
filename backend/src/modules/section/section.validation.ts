import { z } from 'zod';

const createSectionZodSchema = z.object({
  body: z.object({
    courseId: z.string({ required_error: 'Course ID is required' }),
    title: z.string({ required_error: 'Title is required' }).min(1, 'Title cannot be empty'),
    order: z.number().optional(),
  }),
});

const updateSectionZodSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title cannot be empty').optional(),
    order: z.number().optional(),
  }),
});

const reorderSectionsZodSchema = z.object({
  body: z.object({
    sections: z.array(
      z.object({
        id: z.string({ required_error: 'Section ID is required' }),
        order: z.number({ required_error: 'Order is required' }),
      }),
    ),
  }),
});

export const SectionValidation = {
  createSectionZodSchema,
  updateSectionZodSchema,
  reorderSectionsZodSchema,
};
