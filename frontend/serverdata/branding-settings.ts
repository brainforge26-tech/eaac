import { apiGet, apiPatch, apiPost } from './api'

export interface ServerBrandingSettings {
  id: string
  siteName: string
  siteTitle: string
  tagline?: string | null
  logoUrl?: string | null
  faviconUrl?: string | null
  loadingLogoUrl?: string | null
  loadingText?: string | null
  loadingSubtitle?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface UpdateBrandingSettingsPayload {
  siteName?: string
  siteTitle?: string
  tagline?: string | null
  logoUrl?: string | null
  faviconUrl?: string | null
  loadingLogoUrl?: string | null
  loadingText?: string | null
  loadingSubtitle?: string | null
}

export const DEFAULT_BRANDING: ServerBrandingSettings = {
  id: '',
  siteName: 'Sikhon Academy',
  siteTitle: 'Sikhon Academy — Coaching & Management System',
  tagline: 'আধুনিক শিক্ষা ও মেধা বিকাশের নির্ভরযোগ্য প্রতিষ্ঠান',
  logoUrl: null,
  faviconUrl: null,
  loadingLogoUrl: null,
  loadingText: 'Sikhon Academy',
  loadingSubtitle: 'Excellence in Education',
}

/**
 * GET /api/branding-settings — Public
 */
export async function getBrandingSettings(): Promise<ServerBrandingSettings> {
  try {
    const res = await apiGet<ServerBrandingSettings>('/branding-settings')
    return res.data || DEFAULT_BRANDING
  } catch (error) {
    console.error('Failed to fetch branding settings, using defaults:', error)
    return DEFAULT_BRANDING
  }
}

/**
 * PATCH /api/branding-settings — Admin only
 */
export async function updateBrandingSettings(
  payload: UpdateBrandingSettingsPayload
): Promise<ServerBrandingSettings> {
  const res = await apiPatch<ServerBrandingSettings>('/branding-settings', payload)
  return res.data
}

/**
 * POST /api/branding-settings/reset — Admin only
 */
export async function resetBrandingSettings(): Promise<ServerBrandingSettings> {
  const res = await apiPost<ServerBrandingSettings>('/branding-settings/reset', {})
  return res.data
}
