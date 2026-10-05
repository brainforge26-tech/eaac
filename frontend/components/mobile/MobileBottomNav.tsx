'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, BookOpen, Bell, User, LayoutDashboard } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'

export function MobileBottomNav() {
  const pathname = usePathname()
  const { user } = useAuth()

  const navItems = [
    {
      href: '/',
      label: 'হোম',
      icon: Home,
      isActive: pathname === '/',
    },
    {
      href: '/courses',
      label: 'কোর্স',
      icon: BookOpen,
      isActive: pathname.startsWith('/courses'),
    },
    {
      href: '/notice',
      label: 'নোটিশ',
      icon: Bell,
      isActive: pathname.startsWith('/notice'),
    },
    {
      href: user ? `/dashboard/${user.role}` : '/login',
      label: user ? 'ড্যাশবোর্ড' : 'প্রোফাইল',
      icon: user ? LayoutDashboard : User,
      isActive: user ? pathname.startsWith('/dashboard') : pathname.startsWith('/login') || pathname.startsWith('/register'),
    },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 block border-t border-[#146373]/15 bg-white/95 backdrop-blur-xl shadow-[0_-8px_30px_rgba(0,0,0,0.08)] md:hidden pb-[env(safe-area-inset-bottom,0px)]">
      <nav className="flex h-16 items-center justify-around px-2">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'relative flex flex-col items-center justify-center gap-1 px-3 py-1.5 transition-all duration-300',
                item.isActive
                  ? 'text-[#146373] font-bold scale-105'
                  : 'text-muted-foreground hover:text-foreground font-medium',
              )}
            >
              {/* Active Indicator Pill */}
              {item.isActive && (
                <span className="absolute -top-3 h-1 w-8 rounded-full bg-[#146373] shadow-xs" />
              )}
              <div className={cn(
                'flex size-8 items-center justify-center rounded-xl transition-all',
                item.isActive ? 'bg-[#EAF2F4] text-[#146373]' : 'bg-transparent'
              )}>
                <Icon className="size-5" />
              </div>
              <span className="text-[11px] leading-none">{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
