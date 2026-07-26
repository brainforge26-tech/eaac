import { z } from 'zod';

const updateHomeSettingsSchema = z.object({
  body: z.object({
    aboutTitle: z.string().min(1, 'About title is required').optional(),
    aboutSubtitle: z.string().optional(),
    aboutDescription: z.string().min(1, 'About description is required').optional(),
    mission: z.string().optional(),
    vision: z.string().optional(),
    youtubeUrl: z.string().min(1, 'YouTube URL is required').optional(),
    videoThumbnail: z.string().optional(),
  }),
});

export const HomeSettingsValidation = {
  updateHomeSettingsSchema,
};
