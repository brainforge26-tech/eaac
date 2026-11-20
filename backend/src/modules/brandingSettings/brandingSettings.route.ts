import express from 'express';
import { BrandingSettingsController } from './brandingSettings.controller';
import { validateRequest } from '../../app/middleWares/validationRequest';
import { BrandingSettingsValidation } from './brandingSettings.validation';
import auth from '../../app/middleWares/auth';
import { Role } from '@prisma/client';

const router = express.Router();

// GET /api/branding-settings (Public)
router.get('/', BrandingSettingsController.getBrandingSettings);

// PATCH /api/branding-settings (Admin only)
router.patch(
  '/',
  auth(Role.ADMIN),
  validateRequest(BrandingSettingsValidation.updateBrandingSettingsSchema),
  BrandingSettingsController.updateBrandingSettings
);

// POST /api/branding-settings/reset (Admin only)
router.post(
  '/reset',
  auth(Role.ADMIN),
  BrandingSettingsController.resetBrandingSettings
);

export const BrandingSettingsRoutes = router;
