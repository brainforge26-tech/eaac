import { z } from 'zod';
import { LessonType, VideoSource } from '@prisma/client';

const isValidYouTubeUrl = (url: string) => {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11;
};

const createLessonZodSchema = z.object({
  body: z.object({
    sectionId: z.string({ required_error: 'Section ID is required' }),
    title: z.string({ required_error: 'Title is required' }).min(1, 'Title cannot be empty'),
    description: z.string().optional(),
    lessonType: z.nativeEnum(LessonType, { required_error: 'Lesson type is required' }),
    videoSource: z
      .preprocess((val) => (val === '' || val === null ? undefined : val), z.nativeEnum(VideoSource).optional()),
    youtubeUrl: z
      .preprocess(
        (val) => (val === '' || val === null ? undefined : val),
        z.string().optional().refine((url) => !url || isValidYouTubeUrl(url), {
          message: 'Invalid YouTube URL format',
        }),
      ),
    fileUrl: z
      .preprocess((val) => (val === '' || val === null ? undefined : val), z.string().url('Invalid PDF URL').optional()),
    duration: z
      .preprocess((val) => (val === '' || val === null || val === undefined ? undefined : Number(val)), z.number().optional()),
    order: z
      .preprocess((val) => (val === '' || val === null || val === undefined ? undefined : Number(val)), z.number().optional()),
    isPreview: z
      .preprocess((val) => val === true || val === 'true', z.boolean().optional()),
    isDownloadable: z
      .preprocess((val) => (val === undefined ? undefined : val === true || val === 'true'), z.boolean().optional()),
  }),
});

const updateLessonZodSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title cannot be empty').optional(),
    description: z.string().optional(),
    videoSource: z
      .preprocess((val) => (val === '' || val === null ? undefined : val), z.nativeEnum(VideoSource).optional()),
    youtubeUrl: z
      .preprocess(
        (val) => (val === '' || val === null ? undefined : val),
        z.string().optional().refine((url) => !url || isValidYouTubeUrl(url), {
          message: 'Invalid YouTube URL format',
        }),
      ),
    fileUrl: z
      .preprocess((val) => (val === '' || val === null ? undefined : val), z.string().url('Invalid PDF URL').optional()),
    duration: z
      .preprocess((val) => (val === '' || val === null || val === undefined ? undefined : Number(val)), z.number().optional()),
    order: z
      .preprocess((val) => (val === '' || val === null || val === undefined ? undefined : Number(val)), z.number().optional()),
    isPreview: z
      .preprocess((val) => val === true || val === 'true', z.boolean().optional()),
    isDownloadable: z
      .preprocess((val) => (val === undefined ? undefined : val === true || val === 'true'), z.boolean().optional()),
  }),
});

const reorderLessonsZodSchema = z.object({
  body: z.object({
    lessons: z.array(
      z.object({
        id: z.string({ required_error: 'Lesson ID is required' }),
        order: z.number({ required_error: 'Order is required' }),
      }),
    ),
  }),
});

export const LessonValidation = {
  createLessonZodSchema,
  updateLessonZodSchema,
  reorderLessonsZodSchema,
  isValidYouTubeUrl,
};
