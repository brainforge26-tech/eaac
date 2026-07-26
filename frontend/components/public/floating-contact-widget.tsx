'use client'

import React, { useState, useEffect } from 'react'
import { X } from 'lucide-react'

export function FloatingContactWidget() {
  const [isWiggling, setIsWiggling] = useState(false)
  const [showTooltip, setShowTooltip] = useState(true)

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '880159148920'

  // Trigger smooth, gentle attention animation every 10 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setIsWiggling(true)
      setTimeout(() => {
        setIsWiggling(false)
      }, 2000)
    }, 10000)

    return () => clearInterval(interval)
  }, [])

  const handleWhatsAppClick = () => {
    const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '')
    const defaultText = encodeURIComponent('আসসালামু আলাইকুম, আমি কোচিং সেন্টার সংক্রান্ত তথ্যের জন্য যোগাযোগ করতে চাই।')
    const url = `https://wa.me/${cleanNumber}?text=${defaultText}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2 group">
      {/* Speech Bubble / Floating Tooltip */}
      {showTooltip && (
        <div className="relative flex items-center gap-2 rounded-2xl border border-emerald-500/30 bg-white/95 px-3.5 py-2 text-xs font-medium text-slate-800 shadow-[0_10px_25px_rgba(0,0,0,0.1)] backdrop-blur-md transition-all duration-500 animate-in fade-in slide-in-from-bottom-2 dark:bg-slate-900/95 dark:text-slate-100">
          <span className="flex size-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>অনলাইনে আছি, সরাসরি মেসেজ দিন! 👋</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setShowTooltip(false)
            }}
            className="ml-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Dismiss tooltip"
          >
            <X className="size-3.5" />
          </button>

          {/* Bottom Tail for speech bubble */}
          <div className="absolute -bottom-1.5 right-6 size-3 rotate-45 border-r border-b border-emerald-500/30 bg-white dark:bg-slate-900" />
        </div>
      )}

      {/* Main WhatsApp Floating Action Button */}
      <button
        type="button"
        onClick={handleWhatsAppClick}
        aria-label="Direct WhatsApp Chat"
        title="হোয়াটসঅ্যাপে সরাসরি চ্যাট করুন (0159148920)"
        className={`relative flex items-center gap-3 rounded-full bg-gradient-to-r from-[#25D366] via-[#128C7E] to-[#075E54] px-4 py-3.5 text-white shadow-[0_10px_30px_rgba(37,211,102,0.45)] border border-emerald-400/40 transition-all duration-700 ease-in-out hover:scale-108 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(37,211,102,0.65)] focus:outline-none cursor-pointer ${
          isWiggling ? 'scale-110 -translate-y-2 shadow-[0_20px_45px_rgba(37,211,102,0.7)]' : ''
        }`}
      >
        {/* Pulsing Aura Ring */}
        <span className="absolute -inset-1 rounded-full bg-[#25D366] opacity-30 animate-ping pointer-events-none -z-10" />

        <div className="relative flex items-center justify-center">
          {/* Official WhatsApp SVG Icon */}
          <svg
            className={`size-6 fill-current transition-transform duration-700 ease-in-out ${
              isWiggling ? 'rotate-12 scale-110' : 'group-hover:rotate-12'
            }`}
            viewBox="0 0 24 24"
          >
            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
          </svg>

          {/* Green Online Notification Dot */}
          <span className="absolute -top-1 -right-1 flex size-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-80" />
            <span className="relative inline-flex size-3 rounded-full bg-emerald-400 border-2 border-[#128C7E]" />
          </span>
        </div>

        <span className="text-xs font-bold tracking-wide sm:text-sm text-white drop-shadow-xs">
          WhatsApp চ্যাট
        </span>
      </button>
    </div>
  )
}
