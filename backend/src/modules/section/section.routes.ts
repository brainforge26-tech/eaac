import express from 'express';
import { SectionController } from './section.controller';
import auth, { optionalAuth } from '../../app/middleWares/auth';
import { validateRequest } from '../../app/middleWares/validationRequest';
import { Role } from '@prisma/client';
import { SectionValidation } from './section.validation';

const router = express.Router();

router.get(
  '/course/:courseId',
  optionalAuth,
  SectionController.getSectionsByCourse,
);

router.post(
  '/',
  auth(Role.ADMIN, Role.TEACHER),
  validateRequest(SectionValidation.createSectionZodSchema),
  SectionController.createSection,
);

router.patch(
  '/reorder',
  auth(Role.ADMIN, Role.TEACHER),
  validateRequest(SectionValidation.reorderSectionsZodSchema),
  SectionController.reorderSections,
);

router.patch(
  '/:id',
  auth(Role.ADMIN, Role.TEACHER),
  validateRequest(SectionValidation.updateSectionZodSchema),
  SectionController.updateSection,
);

router.delete(
  '/:id',
  auth(Role.ADMIN, Role.TEACHER),
  SectionController.deleteSection,
);

export const SectionRoutes = router;
