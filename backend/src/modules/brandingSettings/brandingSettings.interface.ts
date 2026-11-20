export interface IBrandingSettings {
  id: string;
  siteName: string;
  siteTitle: string;
  tagline?: string | null;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  loadingLogoUrl?: string | null;
  loadingText?: string | null;
  loadingSubtitle?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUpdateBrandingSettingsPayload {
  siteName?: string;
  siteTitle?: string;
  tagline?: string | null;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  loadingLogoUrl?: string | null;
  loadingText?: string | null;
  loadingSubtitle?: string | null;
}
