'use client'

import Link from 'next/link'
import { BookOpen, GraduationCap, Bell, Image, Info, PhoneCall, Sparkles } from 'lucide-react'

const appShortcuts = [
  {
    href: '/courses',
    title: 'কোর্সসমূহ',
    subtitle: 'ব্রাউজ করুন',
    icon: BookOpen,
    color: 'bg-teal-500/10 text-teal-600 border-teal-500/20',
  },
  {
    href: '/teachers',
    title: 'শিক্ষকগণ',
    subtitle: 'আমাদের টিচার্স',
    icon: GraduationCap,
    color: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  },
  {
    href: '/notice',
    title: 'নোটিশ বোর্ড',
    subtitle: 'সর্বশেষ তথ্য',
    icon: Bell,
    color: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  },
  {
    href: '/photo-gallery',
    title: 'ফটো গ্যালারি',
    subtitle: 'অ্যালবাম',
    icon: Image,
    color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  },
  {
    href: '/about',
    title: 'পরিচিতি',
    subtitle: 'আমাদের সম্পর্কে',
    icon: Info,
    color: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  },
  {
    href: '/contact',
    title: 'যোগাযোগ',
    subtitle: 'ইনকোয়ারি',
    icon: PhoneCall,
    color: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
  },
]

export function MobileAppShortcutGrid() {
  return (
    <section className="py-6 bg-slate-50/60 border-y border-border/40">
      <div className="container mx-auto w-[95%] px-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#146373]">
            <Sparkles className="size-3.5 text-amber-500" />
            <span>অ্যাপ নেভিগেশন মডিউল</span>
          </div>
        </div>

        {/* 3-Column Mobile Shortcut Grid */}
        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
          {appShortcuts.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col items-center justify-center rounded-2xl border border-white/80 bg-white p-3 text-center shadow-[0_4px_16px_rgba(0,0,0,0.03)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-95"
              >
                <div className={`flex size-11 items-center justify-center rounded-2xl border ${item.color} transition-transform group-hover:scale-110`}>
                  <Icon className="size-5" />
                </div>
                <span className="mt-2 font-display text-xs font-bold text-foreground leading-tight">
                  {item.title}
                </span>
                <span className="text-[10px] text-muted-foreground mt-0.5 leading-none">
                  {item.subtitle}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
