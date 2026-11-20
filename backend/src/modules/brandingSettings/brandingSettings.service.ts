import prisma from '../../app/shared/prisma';
import { IUpdateBrandingSettingsPayload } from './brandingSettings.interface';

const DEFAULT_BRANDING = {
  siteName: 'Sikhon Academy',
  siteTitle: 'Sikhon Academy — Coaching & Management System',
  tagline: 'আধুনিক শিক্ষা ও মেধা বিকাশের নির্ভরযোগ্য প্রতিষ্ঠান',
  logoUrl: null,
  faviconUrl: null,
  loadingLogoUrl: null,
  loadingText: 'Sikhon Academy',
  loadingSubtitle: 'Excellence in Education',
};

const getBrandingSettingsFromDb = async () => {
  let settings = await (prisma as any).brandingSettings.findFirst();

  if (!settings) {
    settings = await (prisma as any).brandingSettings.create({
      data: DEFAULT_BRANDING,
    });
  }

  return settings;
};

const updateBrandingSettingsInDb = async (payload: IUpdateBrandingSettingsPayload) => {
  let settings = await (prisma as any).brandingSettings.findFirst();

  const updateData: Record<string, any> = {};
  if (payload.siteName !== undefined) updateData.siteName = payload.siteName;
  if (payload.siteTitle !== undefined) updateData.siteTitle = payload.siteTitle;
  if (payload.tagline !== undefined) updateData.tagline = payload.tagline;
  if (payload.logoUrl !== undefined) updateData.logoUrl = payload.logoUrl;
  if (payload.faviconUrl !== undefined) updateData.faviconUrl = payload.faviconUrl;
  if (payload.loadingLogoUrl !== undefined) updateData.loadingLogoUrl = payload.loadingLogoUrl;
  if (payload.loadingText !== undefined) updateData.loadingText = payload.loadingText;
  if (payload.loadingSubtitle !== undefined) updateData.loadingSubtitle = payload.loadingSubtitle;

  if (!settings) {
    return await (prisma as any).brandingSettings.create({
      data: {
        ...DEFAULT_BRANDING,
        ...updateData,
      },
    });
  }

  return await (prisma as any).brandingSettings.update({
    where: { id: settings.id },
    data: updateData,
  });
};

const resetBrandingSettingsInDb = async () => {
  let settings = await (prisma as any).brandingSettings.findFirst();

  if (!settings) {
    return await (prisma as any).brandingSettings.create({
      data: DEFAULT_BRANDING,
    });
  }

  return await (prisma as any).brandingSettings.update({
    where: { id: settings.id },
    data: DEFAULT_BRANDING,
  });
};

export const BrandingSettingsService = {
  getBrandingSettingsFromDb,
  updateBrandingSettingsInDb,
  resetBrandingSettingsInDb,
};
