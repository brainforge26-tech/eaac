import { z } from 'zod';
import { CourseLevel, CourseType } from '@prisma/client';

const createCourseSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required'),
    slug: z.string().optional(),
    category: z.string().min(1, 'Category is required'),
    courseType: z.nativeEnum(CourseType).default(CourseType.REGULAR),
    thumbnail: z.string().optional().nullable(),
    description: z.string().min(1, 'Description is required'),
    duration: z.string().min(1, 'Duration is required'),
    price: z.preprocess((val) => Number(val), z.number().nonnegative('Price must be non-negative')),
    level: z.nativeEnum(CourseLevel).default(CourseLevel.Beginner),
    icon: z.string().optional().nullable(),
    seats: z.preprocess((val) => (val === undefined || val === null || val === '' ? 30 : Number(val)), z.number().int().positive().default(30)),
    rating: z.number().min(0).max(5).optional(),
    popular: z.boolean().optional(),
    teacherId: z.string().optional().nullable(),
  }),
});

const updateCourseSchema = z.object({
  body: z.object({
    title: z.string().min(1).optional(),
    slug: z.string().optional(),
    category: z.string().min(1).optional(),
    courseType: z.nativeEnum(CourseType).optional(),
    thumbnail: z.string().optional().nullable(),
    description: z.string().min(1).optional(),
    duration: z.string().min(1).optional(),
    price: z.preprocess((val) => (val === undefined || val === null || val === '' ? undefined : Number(val)), z.number().nonnegative().optional()),
    level: z.nativeEnum(CourseLevel).optional(),
    icon: z.string().optional().nullable(),
    seats: z.preprocess((val) => (val === undefined || val === null || val === '' ? undefined : Number(val)), z.number().int().positive().optional()),
    rating: z.number().min(0).max(5).optional(),
    popular: z.boolean().optional(),
    teacherId: z.string().optional().nullable(),
  }),
});

export const CourseValidation = {
  createCourseSchema,
  updateCourseSchema,
};


