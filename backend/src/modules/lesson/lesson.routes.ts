import express from 'express';
import { LessonController } from './lesson.controller';
import auth, { optionalAuth } from '../../app/middleWares/auth';
import { validateRequest } from '../../app/middleWares/validationRequest';
import { Role } from '@prisma/client';
import { LessonValidation } from './lesson.validation';
import { lessonFileUpload } from './lesson.multer';

const router = express.Router();

router.get(
  '/:id',
  optionalAuth,
  LessonController.getLessonById,
);

router.post(
  '/',
  auth(Role.ADMIN, Role.TEACHER),
  lessonFileUpload.single('file'),
  validateRequest(LessonValidation.createLessonZodSchema),
  LessonController.createLesson,
);

router.patch(
  '/reorder',
  auth(Role.ADMIN, Role.TEACHER),
  validateRequest(LessonValidation.reorderLessonsZodSchema),
  LessonController.reorderLessons,
);

router.patch(
  '/:id',
  auth(Role.ADMIN, Role.TEACHER),
  lessonFileUpload.single('file'),
  validateRequest(LessonValidation.updateLessonZodSchema),
  LessonController.updateLesson,
);

router.delete(
  '/:id',
  auth(Role.ADMIN, Role.TEACHER),
  LessonController.deleteLesson,
);

export const LessonRoutes = router;
