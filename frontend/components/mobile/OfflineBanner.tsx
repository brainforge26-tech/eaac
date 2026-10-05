'use client'

import { useEffect, useState } from 'react'
import { onNetworkStatusChange, getCurrentNetworkStatus } from '@/lib/capacitor-native'
import { WifiOff, Wifi } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false)
  const [showRestored, setShowRestored] = useState(false)

  useEffect(() => {
    getCurrentNetworkStatus().then((status) => {
      setIsOffline(!status.connected)
    })

    const cleanup = onNetworkStatusChange((status) => {
      if (!status.connected) {
        setIsOffline(true)
        setShowRestored(false)
      } else {
        if (isOffline) {
          setShowRestored(true)
          setTimeout(() => setShowRestored(false), 3000)
        }
        setIsOffline(false)
      }
    })

    return () => {
      if (cleanup) cleanup()
    }
  }, [isOffline])

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-destructive text-destructive-foreground px-4 py-2 text-center text-xs font-semibold flex items-center justify-center gap-2 z-50 sticky top-0 shadow-sm"
        >
          <WifiOff className="size-4 animate-pulse" />
          <span>You are currently offline. Working with cached data.</span>
        </motion.div>
      )}

      {showRestored && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="bg-emerald-600 text-white px-4 py-2 text-center text-xs font-semibold flex items-center justify-center gap-2 z-50 sticky top-0 shadow-sm"
        >
          <Wifi className="size-4" />
          <span>Internet connection restored!</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
