import { z } from 'zod';

const updateBrandingSettingsSchema = z.object({
  body: z.object({
    siteName: z.string().trim().min(1, 'Website name cannot be empty').optional(),
    siteTitle: z.string().trim().min(1, 'Browser page title cannot be empty').optional(),
    tagline: z.string().trim().nullable().optional(),
    logoUrl: z.string().trim().nullable().optional(),
    faviconUrl: z.string().trim().nullable().optional(),
    loadingLogoUrl: z.string().trim().nullable().optional(),
    loadingText: z.string().trim().nullable().optional(),
    loadingSubtitle: z.string().trim().nullable().optional(),
  }),
});

export const BrandingSettingsValidation = {
  updateBrandingSettingsSchema,
};
