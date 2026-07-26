import { apiGet, apiPatch } from './api'

export interface ServerHomeSettings {
  id: string
  aboutTitle: string
  aboutSubtitle?: string | null
  aboutDescription: string
  mission?: string | null
  vision?: string | null
  youtubeUrl: string
  videoThumbnail?: string | null
  createdAt: string
  updatedAt: string
}

export interface UpdateHomeSettingsPayload {
  aboutTitle?: string
  aboutSubtitle?: string
  aboutDescription?: string
  mission?: string
  vision?: string
  youtubeUrl?: string
  videoThumbnail?: string
}

/**
 * GET /api/home-settings — Public
 */
export async function getHomeSettings(): Promise<ServerHomeSettings> {
  const res = await apiGet<ServerHomeSettings>('/home-settings')
  return res.data
}

/**
 * PATCH /api/home-settings — ADMIN only.
 */
export async function updateHomeSettings(
  payload: UpdateHomeSettingsPayload
): Promise<ServerHomeSettings> {
  const res = await apiPatch<ServerHomeSettings>('/home-settings', payload)
  return res.data
}
