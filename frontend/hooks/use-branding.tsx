'use client'

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import {
  ServerBrandingSettings,
  DEFAULT_BRANDING,
  getBrandingSettings,
} from '@/serverdata/branding-settings'

interface BrandingContextType {
  branding: ServerBrandingSettings
  loading: boolean
  refreshBranding: () => Promise<void>
  updateBrandingState: (data: Partial<ServerBrandingSettings>) => void
}

const BrandingContext = createContext<BrandingContextType>({
  branding: DEFAULT_BRANDING,
  loading: true,
  refreshBranding: async () => {},
  updateBrandingState: () => {},
})

export function BrandingProvider({ children }: { children: React.ReactNode }) {
  const [branding, setBranding] = useState<ServerBrandingSettings>(DEFAULT_BRANDING)
  const [loading, setLoading] = useState<boolean>(true)

  const refreshBranding = useCallback(async () => {
    try {
      const data = await getBrandingSettings()
      if (data && data.siteName) {
        setBranding(data)
      }
    } catch (err) {
      console.error('Error refreshing branding settings:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshBranding()
  }, [refreshBranding])

  // Update browser document title and favicon dynamically
  useEffect(() => {
    if (typeof window === 'undefined') return

    // Dynamic Title
    if (branding.siteTitle) {
      document.title = branding.siteTitle
    } else if (branding.siteName) {
      document.title = `${branding.siteName} — Management System`
    }

    // Dynamic Favicon
    if (branding.faviconUrl) {
      let iconLink = document.querySelector("link[rel*='icon']") as HTMLLinkElement | null
      if (!iconLink) {
        iconLink = document.createElement('link')
        iconLink.rel = 'shortcut icon'
        document.head.appendChild(iconLink)
      }
      iconLink.href = branding.faviconUrl

      // Also update apple-touch-icon if present
      let appleIconLink = document.querySelector("link[rel='apple-touch-icon']") as HTMLLinkElement | null
      if (!appleIconLink) {
        appleIconLink = document.createElement('link')
        appleIconLink.rel = 'apple-touch-icon'
        document.head.appendChild(appleIconLink)
      }
      appleIconLink.href = branding.faviconUrl
    }
  }, [branding.siteTitle, branding.siteName, branding.faviconUrl])

  const updateBrandingState = useCallback((partial: Partial<ServerBrandingSettings>) => {
    setBranding((prev) => ({ ...prev, ...partial }))
  }, [])

  return (
    <BrandingContext.Provider
      value={{
        branding,
        loading,
        refreshBranding,
        updateBrandingState,
      }}
    >
      {children}
    </BrandingContext.Provider>
  )
}

export function useBranding() {
  const context = useContext(BrandingContext)
  if (!context) {
    throw new Error('useBranding must be used within a BrandingProvider')
  }
  return context
}
