'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  BarChart3,
  BellRing,
  BookOpen,
  CalendarCheck,
  Camera,
  CreditCard,
  FileText,
  GraduationCap,
  Home,
  LayoutGrid,
  LogOut,
  Mail,
  Menu,
  ShieldCheck,
  Sliders,
  Star,
  UserCircle2,
  Users,
  Video,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Sheet, SheetContent } from '@/components/ui/sheet'
import { useAuth } from '@/hooks/use-auth'
import { useBranding } from '@/hooks/use-branding'
import type { Role } from '@/types'

const navConfig: Record<Role, { label: string; href: string; icon: typeof LayoutGrid }[]> = {
  admin: [
    { label: 'ড্যাশবোর্ড', href: '/dashboard/admin', icon: LayoutGrid },
    { label: 'মেসেজসমূহ', href: '/dashboard/admin/messages', icon: Mail },
    { label: 'শিক্ষার্থীরা', href: '/dashboard/admin/students', icon: Users },
    { label: 'শিক্ষকগণ', href: '/dashboard/admin/teachers', icon: GraduationCap },
    { label: 'কোর্সসমূহ', href: '/dashboard/admin/courses', icon: BookOpen },
    { label: 'কোর্স অ্যাসাইন', href: '/dashboard/admin/course-assign', icon: BookOpen },
    { label: 'উপস্থিতি', href: '/dashboard/admin/attendance', icon: CalendarCheck },
    { label: 'এনরোলমেন্ট', href: '/dashboard/admin/enrollments', icon: BookOpen },
    { label: 'পেমেন্ট মেথড', href: '/dashboard/admin/payment-methods', icon: CreditCard },
    { label: 'নোটিশ', href: '/dashboard/admin/notices', icon: BellRing },
    { label: 'ফটো গ্যালারি', href: '/dashboard/admin/photo-gallery', icon: Camera },
    { label: 'টেস্টিমনিয়ালস', href: '/dashboard/admin/reviews', icon: Star },
    { label: 'কোর্স রিভিউ', href: '/dashboard/admin/course-reviews', icon: Star },
    { label: 'হোম সেটিংস', href: '/dashboard/admin/home-settings', icon: Video },
    { label: 'ব্র্যান্ডিং সেটিংস', href: '/dashboard/admin/branding-settings', icon: Sliders },
    { label: 'প্রোফাইল', href: '/dashboard/admin/profile', icon: UserCircle2 },
  ],
  teacher: [
    { label: 'ড্যাশবোর্ড', href: '/dashboard/teacher', icon: LayoutGrid },
    { label: 'আমার কোর্স ও ভিডিও লেসন', href: '/dashboard/teacher/courses', icon: BookOpen },
    { label: 'শিক্ষার্থীরা', href: '/dashboard/teacher/students', icon: Users },
    { label: 'উপস্থিতি', href: '/dashboard/teacher/attendance', icon: CalendarCheck },
    { label: 'নোট ও ফাইল (PDF)', href: '/dashboard/teacher/materials', icon: FileText },
    { label: 'নোটিশ', href: '/dashboard/teacher/notices', icon: BellRing },
    { label: 'প্রোফাইল', href: '/dashboard/teacher/profile', icon: UserCircle2 },
  ],
  student: [
    { label: 'ড্যাশবোর্ড', href: '/dashboard/student', icon: LayoutGrid },
    { label: 'আমার কোর্স ও ভিডিও লেসন', href: '/dashboard/student/courses', icon: BookOpen },
    { label: 'কোর্স ব্রাউজ', href: '/dashboard/student/browse', icon: BarChart3 },
    { label: 'উপস্থিতি', href: '/dashboard/student/attendance', icon: CalendarCheck },
    { label: 'নোট ও ফাইল (PDF)', href: '/dashboard/student/materials', icon: FileText },
    { label: 'রিভিউ', href: '/dashboard/student/reviews', icon: Star },
    { label: 'নোটিশ', href: '/dashboard/student/notices', icon: BellRing },
    { label: 'প্রোফাইল', href: '/dashboard/student/profile', icon: UserCircle2 },
  ],
}

import { MobileBottomNav } from '@/components/mobile/MobileBottomNav'

interface DashboardShellProps {
  children: React.ReactNode
}

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { user, loading, logout } = useAuth()
  const { branding } = useBranding()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login')
    }
  }, [loading, user, router])

  const role = (pathname.split('/')[2] as Role | undefined) ?? 'student'
  const links = navConfig[role] ?? navConfig.student

  const renderBrandHeader = () => (
    branding.logoUrl ? (
      <div className="flex items-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={branding.logoUrl}
          alt={branding.siteName}
          className="h-9 w-auto max-w-[130px] rounded-lg object-contain bg-white/10 p-1"
        />
        <div className="min-w-0">
          <p className="font-display text-sm font-semibold leading-tight truncate">
            {branding.siteName}
          </p>
          <p className="text-[11px] text-white/60 truncate">
            {branding.tagline || 'ম্যানেজমেন্ট'}
          </p>
        </div>
      </div>
    ) : (
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-xl bg-white/15">
          <ShieldCheck className="size-5" />
        </div>
        <div className="min-w-0">
          <p className="font-display text-base font-semibold leading-tight truncate">
            {branding.siteName || 'Sikhon Academy'}
          </p>
          <p className="text-xs text-white/60 truncate">
            {branding.tagline || 'কোচিং ও একাডেমি'}
          </p>
        </div>
      </div>
    )
  )

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        ড্যাশবোর্ড লোড হচ্ছে...
      </div>
    )
  }

  const roleTitle =
    role === 'admin'
      ? 'অ্যাডমিন'
      : role === 'teacher'
      ? 'শিক্ষক'
      : 'শিক্ষার্থী'

  return (
    <div className="min-h-screen bg-[#f4f6fb]">
      {/* Mobile Drawer */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent
          side="left"
          className="w-72 max-w-[85vw] border-0 bg-[linear-gradient(180deg,#2f3fa8_0%,#1f2c85_100%)] p-0 text-white"
        >
          <div className="flex h-full flex-col px-4 py-6">
            <div className="mb-6 px-2 shrink-0">
              {renderBrandHeader()}
            </div>

            {/* Scrollable Navigation List */}
            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto pr-1 text-sm custom-sidebar-scroll">
              {links.map((item) => {
                const Icon = item.icon
                const active = pathname === item.href

                return (
                  <Link
                    key={`${item.href}-${item.label}`}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'bg-white text-[#2f3fa8] shadow-sm'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="size-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </nav>

            <div className="pt-4 shrink-0">
              <Button
                variant="ghost"
                className="w-full justify-start gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white"
                onClick={async () => {
                  await logout()
                  setMobileMenuOpen(false)
                  router.push('/login')
                }}
              >
                <LogOut className="size-4 shrink-0" />
                লগআউট
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop Fixed Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col bg-[linear-gradient(180deg,#2f3fa8_0%,#1f2c85_100%)] px-4 py-6 text-white lg:flex">
        <div className="mb-6 px-2 shrink-0">
          {renderBrandHeader()}
        </div>

        {/* Scrollable Nav with slim scrollbar */}
        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto pr-1 text-sm custom-sidebar-scroll">
          {links.map((item) => {
            const Icon = item.icon
            const active = pathname === item.href

            return (
              <Link
                key={`${item.href}-${item.label}`}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-white text-[#2f3fa8] shadow-sm'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="size-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="pt-3 shrink-0 border-t border-white/10 mt-2">
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/75 hover:bg-white/10 hover:text-white"
            onClick={async () => {
              await logout()
              router.push('/login')
            }}
          >
            <LogOut className="size-4 shrink-0" />
            লগআউট
          </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-1 flex-col lg:ml-64">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="মেনু"
              onClick={() => setMobileMenuOpen(true)}
              className="flex size-9 items-center justify-center rounded-lg border border-border/60 text-muted-foreground hover:bg-muted lg:hidden"
            >
              <Menu className="size-5" />
            </button>
            <span className="text-sm font-semibold text-slate-700">
              {roleTitle} ড্যাশবোর্ড
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push('/')}
              className="hidden gap-2 sm:flex"
            >
              <Home className="size-4" />
              মূল ওয়েবসাইট
            </Button>

            <div className="flex items-center gap-2 border-l border-border/60 pl-3">
              <Avatar className="size-8">
                <AvatarImage src={user.avatar || ''} alt={user.name || ''} />
                <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                  {user.name?.slice(0, 2).toUpperCase() || 'US'}
                </AvatarFallback>
              </Avatar>

              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold leading-tight text-foreground">
                  {user.name}
                </p>
                <p className="text-[11px] capitalize leading-tight text-muted-foreground">
                  {user.role}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">{children}</main>
        <MobileBottomNav />
      </div>
    </div>
  )
}