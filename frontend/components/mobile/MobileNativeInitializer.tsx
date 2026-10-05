'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import {
  hideSplashScreen,
  configureStatusBar,
  setupHardwareBackButton,
  requestPushPermissions,
  registerPushListeners,
  isNativePlatform,
} from '@/lib/capacitor-native'
import { App } from '@capacitor/app'

export function MobileNativeInitializer() {
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // 1. Hide splash screen and set status bar
    hideSplashScreen()
    configureStatusBar(false)

    // 2. Hardware Back Button Handler (Android)
    const cleanupBack = setupHardwareBackButton(() => {
      if (pathname === '/' || pathname.startsWith('/dashboard')) {
        return false // Exits app if on home or root dashboard
      } else {
        router.back()
        return true
      }
    })

    // 3. Deep Linking Listener
    let deepLinkCleanup: (() => void) | undefined
    if (isNativePlatform()) {
      const handle = App.addListener('appUrlOpen', (data) => {
        try {
          const url = new URL(data.url)
          const path = url.pathname + url.search
          if (path) {
            router.push(path)
          }
        } catch {
          // invalid deep link
        }
      })
      deepLinkCleanup = () => {
        handle.then((h) => h.remove())
      }
    }

    // 4. Register Push Notifications
    requestPushPermissions().then((granted) => {
      if (granted) {
        registerPushListeners(
          (token) => {
            console.log('Mobile Push Token:', token)
          },
          (notification) => {
            console.log('Push Received:', notification)
          }
        )
      }
    })

    return () => {
      if (cleanupBack) cleanupBack()
      if (deepLinkCleanup) deepLinkCleanup()
    }
  }, [router, pathname])

  return null
}
