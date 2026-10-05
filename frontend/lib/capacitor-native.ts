import { Capacitor } from '@capacitor/core'
import { SplashScreen } from '@capacitor/splash-screen'
import { StatusBar, Style } from '@capacitor/status-bar'
import { App } from '@capacitor/app'
import { Network, ConnectionStatus } from '@capacitor/network'
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera'
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { PushNotifications, PermissionStatus as PushPermissionStatus } from '@capacitor/push-notifications'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Share } from '@capacitor/share'
import { Browser } from '@capacitor/browser'
import { Device, DeviceInfo, BatteryInfo } from '@capacitor/device'
import { Clipboard } from '@capacitor/clipboard'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'

export const isNativePlatform = (): boolean => {
  return Capacitor.isNativePlatform()
}

export const getPlatform = (): 'android' | 'ios' | 'web' => {
  return Capacitor.getPlatform() as 'android' | 'ios' | 'web'
}

// ─── 1. Splash Screen ────────────────────────────────────────────────────────
export async function hideSplashScreen(): Promise<void> {
  if (isNativePlatform()) {
    try {
      await SplashScreen.hide()
    } catch (e) {
      console.warn('SplashScreen.hide failed:', e)
    }
  }
}

export async function showSplashScreen(): Promise<void> {
  if (isNativePlatform()) {
    try {
      await SplashScreen.show()
    } catch (e) {
      console.warn('SplashScreen.show failed:', e)
    }
  }
}

// ─── 2. Status Bar ────────────────────────────────────────────────────────────
export async function configureStatusBar(isDark: boolean = false): Promise<void> {
  if (isNativePlatform()) {
    try {
      await StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light })
      if (getPlatform() === 'android') {
        await StatusBar.setBackgroundColor({ color: '#2563EB' })
      }
    } catch (e) {
      console.warn('StatusBar configuration failed:', e)
    }
  }
}

// ─── 3. Hardware Back Button Listener ───────────────────────────────────────
export function setupHardwareBackButton(onBack: () => boolean): (() => void) | undefined {
  if (isNativePlatform() && getPlatform() === 'android') {
    const handle = App.addListener('backButton', (event) => {
      const handled = onBack()
      if (!handled && !event.canGoBack) {
        App.exitApp()
      }
    })
    return () => {
      handle.then((h) => h.remove())
    }
  }
  return undefined
}

// ─── 4. Network Status & Monitoring ──────────────────────────────────────────
export async function getCurrentNetworkStatus(): Promise<ConnectionStatus> {
  try {
    return await Network.getStatus()
  } catch {
    return {
      connected: typeof navigator !== 'undefined' ? navigator.onLine : true,
      connectionType: 'unknown',
    }
  }
}

export function onNetworkStatusChange(callback: (status: ConnectionStatus) => void) {
  try {
    const handle = Network.addListener('networkStatusChange', callback)
    return () => {
      handle.then((h) => h.remove())
    }
  } catch {
    const handleOnline = () => callback({ connected: true, connectionType: 'wifi' })
    const handleOffline = () => callback({ connected: false, connectionType: 'none' })
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }
}

// ─── 5. Camera & Gallery Picker ──────────────────────────────────────────────
export async function capturePhoto(): Promise<string | undefined> {
  if (isNativePlatform()) {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
      })
      return image.webPath
    } catch (e) {
      console.warn('Camera capture cancelled or failed:', e)
      return undefined
    }
  }
  // Web fallback using HTML input element
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.capture = 'environment'
    input.onchange = (e: any) => {
      const file = e.target.files?.[0]
      if (file) {
        resolve(URL.createObjectURL(file))
      } else {
        resolve(undefined)
      }
    }
    input.click()
  })
}

export async function pickGalleryImage(): Promise<string | undefined> {
  if (isNativePlatform()) {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: true,
        resultType: CameraResultType.Uri,
        source: CameraSource.Photos,
      })
      return image.webPath
    } catch (e) {
      console.warn('Gallery pick cancelled or failed:', e)
      return undefined
    }
  }
  return new Promise((resolve) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = (e: any) => {
      const file = e.target.files?.[0]
      if (file) {
        resolve(URL.createObjectURL(file))
      } else {
        resolve(undefined)
      }
    }
    input.click()
  })
}

// ─── 6. File System, Download & PDF Viewing ──────────────────────────────────
export async function downloadAndSaveFile(fileUrl: string, fileName: string): Promise<string> {
  if (isNativePlatform()) {
    try {
      const response = await fetch(fileUrl)
      const blob = await response.blob()
      const base64Data = await new Promise<string>((resolve) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve((reader.result as string).split(',')[1] ?? '')
        reader.readAsDataURL(blob)
      })

      const savedFile = await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Documents,
      })

      return savedFile.uri
    } catch (e) {
      console.error('Filesystem download error:', e)
      throw e
    }
  }
  // Web Fallback
  const link = document.createElement('a')
  link.href = fileUrl
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  return fileUrl
}

// ─── 7. In-App Browser ───────────────────────────────────────────────────────
export async function openInAppBrowser(url: string): Promise<void> {
  if (isNativePlatform()) {
    try {
      await Browser.open({ url, windowName: '_blank' })
      return
    } catch (e) {
      console.warn('Browser.open error:', e)
    }
  }
  window.open(url, '_blank')
}

// ─── 8. Share API ────────────────────────────────────────────────────────────
export async function shareContent(title: string, text: string, url?: string): Promise<void> {
  try {
    if (await Share.canShare().then((res) => res.value)) {
      await Share.share({ title, text, url, dialogTitle: title })
      return
    }
  } catch {
    // Fallback to Clipboard or Web Share API
  }
  if (typeof navigator !== 'undefined' && navigator.share) {
    await navigator.share({ title, text, url })
  } else if (url) {
    await copyToClipboard(url)
  }
}

// ─── 9. Push & Local Notifications ───────────────────────────────────────────
export async function requestPushPermissions(): Promise<boolean> {
  if (isNativePlatform()) {
    try {
      const perm: PushPermissionStatus = await PushNotifications.requestPermissions()
      if (perm.receive === 'granted') {
        await PushNotifications.register()
        return true
      }
    } catch (e) {
      console.warn('Push registration failed:', e)
    }
  }
  return false
}

export function registerPushListeners(
  onToken?: (token: string) => void,
  onNotification?: (notification: any) => void
) {
  if (isNativePlatform()) {
    PushNotifications.addListener('registration', (token) => {
      onToken?.(token.value)
    })
    PushNotifications.addListener('pushNotificationReceived', (notification) => {
      onNotification?.(notification)
    })
  }
}

export async function sendLocalNotification(
  id: number,
  title: string,
  body: string
): Promise<void> {
  if (isNativePlatform()) {
    try {
      await LocalNotifications.schedule({
        notifications: [
          {
            id,
            title,
            body,
            schedule: { at: new Date(Date.now() + 100) },
            sound: undefined,
            attachments: undefined,
            actionTypeId: '',
            extra: null,
          },
        ],
      })
      return
    } catch (e) {
      console.warn('LocalNotification failed:', e)
    }
  }
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body })
  }
}

// ─── 10. Clipboard ───────────────────────────────────────────────────────────
export async function copyToClipboard(text: string): Promise<void> {
  try {
    await Clipboard.write({ string: text })
  } catch {
    await navigator.clipboard.writeText(text)
  }
}

export async function readFromClipboard(): Promise<string> {
  try {
    const result = await Clipboard.read()
    return result.value
  } catch {
    return await navigator.clipboard.readText()
  }
}

// ─── 11. Haptics ─────────────────────────────────────────────────────────────
export async function triggerHaptic(style: 'light' | 'medium' | 'heavy' = 'light'): Promise<void> {
  if (isNativePlatform()) {
    try {
      const impactStyleMap = {
        light: ImpactStyle.Light,
        medium: ImpactStyle.Medium,
        heavy: ImpactStyle.Heavy,
      }
      await Haptics.impact({ style: impactStyleMap[style] })
    } catch {
      // Haptics optional
    }
  }
}

// ─── 12. Device Info ─────────────────────────────────────────────────────────
export async function getNativeDeviceInfo(): Promise<DeviceInfo | undefined> {
  if (isNativePlatform()) {
    try {
      return await Device.getInfo()
    } catch (e) {
      console.warn('Device.getInfo failed:', e)
    }
  }
  return undefined
}

// ─── 13. External Intents (Phone, Email, Maps) ────────────────────────────────
export function openPhoneDialer(phoneNumber: string) {
  window.location.href = `tel:${phoneNumber}`
}

export function openEmailClient(email: string, subject?: string, body?: string) {
  let url = `mailto:${email}`
  const params: string[] = []
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`)
  if (body) params.push(`body=${encodeURIComponent(body)}`)
  if (params.length > 0) url += `?${params.join('&')}`
  window.location.href = url
}

export function openMapsLocation(address: string) {
  const encoded = encodeURIComponent(address)
  if (getPlatform() === 'ios') {
    window.location.href = `maps://maps.apple.com/?q=${encoded}`
  } else {
    window.location.href = `https://www.google.com/maps/search/?api=1&query=${encoded}`
  }
}
