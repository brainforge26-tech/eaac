'use client'

import React, { useState, useRef } from 'react'
import { RefreshCw } from 'lucide-react'
import { triggerHaptic } from '@/lib/capacitor-native'

interface MobilePullToRefreshProps {
  onRefresh: () => Promise<void>
  children: React.ReactNode
}

export function MobilePullToRefresh({ onRefresh, children }: MobilePullToRefreshProps) {
  const [pullY, setPullY] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const startYRef = useRef(0)
  const isPullingRef = useRef(false)

  const handleTouchStart = (e: React.TouchEvent) => {
    if (window.scrollY === 0 && e.touches.length === 1) {
      startYRef.current = e.touches[0].clientY
      isPullingRef.current = true
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isPullingRef.current || refreshing) return
    const currentY = e.touches[0].clientY
    const diff = currentY - startYRef.current
    if (diff > 0 && window.scrollY === 0) {
      const distance = Math.min(diff * 0.4, 80)
      setPullY(distance)
      if (distance >= 60 && pullY < 60) {
        triggerHaptic('light')
      }
    }
  }

  const handleTouchEnd = async () => {
    if (!isPullingRef.current) return
    isPullingRef.current = false
    if (pullY >= 60 && !refreshing) {
      setRefreshing(true)
      setPullY(60)
      triggerHaptic('medium')
      try {
        await onRefresh()
      } finally {
        setRefreshing(false)
        setPullY(0)
      }
    } else {
      setPullY(0)
    }
  }

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative min-h-full"
    >
      {(pullY > 0 || refreshing) && (
        <div
          style={{ height: `${pullY}px` }}
          className="flex items-center justify-center overflow-hidden transition-all duration-200"
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-primary">
            <RefreshCw
              className={`size-4 ${refreshing ? 'animate-spin' : ''}`}
              style={{ transform: `rotate(${pullY * 3}deg)` }}
            />
            <span>{refreshing ? 'Refreshing...' : pullY >= 60 ? 'Release to refresh' : 'Pull to refresh'}</span>
          </div>
        </div>
      )}
      {children}
    </div>
  )
}
