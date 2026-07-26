import express from 'express';
import { HomeSettingsController } from './homeSettings.controller';
import { validateRequest } from '../../app/middleWares/validationRequest';
import { HomeSettingsValidation } from './homeSettings.validation';
import auth from '../../app/middleWares/auth';
import { Role } from '@prisma/client';

const router = express.Router();

// GET /api/home-settings (Public)
router.get('/', HomeSettingsController.getHomeSettings);

// PATCH /api/home-settings (Admin authentication required)
router.patch(
  '/',
  auth(Role.ADMIN),
  validateRequest(HomeSettingsValidation.updateHomeSettingsSchema),
  HomeSettingsController.updateHomeSettings
);

export const HomeSettingsRoutes = router;
