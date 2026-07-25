import express from 'express';
import { LessonProgressController } from './lessonProgress.controller';
import auth from '../../app/middleWares/auth';
import { Role } from '@prisma/client';

const router = express.Router();

router.post(
  '/toggle/:lessonId',
  auth(Role.STUDENT, Role.ADMIN),
  LessonProgressController.toggleLessonProgress,
);

router.post(
  '/position/:lessonId',
  auth(Role.STUDENT, Role.ADMIN),
  LessonProgressController.updateWatchPosition,
);

router.get(
  '/course/:courseId',
  auth(Role.STUDENT, Role.ADMIN, Role.TEACHER),
  LessonProgressController.getCourseProgress,
);

export const LessonProgressRoutes = router;
