'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronDown, BookOpen, Video, FileText, Layers } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Logo } from '@/components/shared/logo'
import { useAuth } from '@/hooks/use-auth'
import { cn } from '@/lib/utils'

const courseDropdownItems = [
  { href: '/courses', label: 'সকল কোর্স', desc: 'সব ধরনের কোর্স একসাথে দেখুন', icon: Layers },
  { href: '/courses?type=REGULAR', label: 'নিয়মিত কোর্স', desc: 'অফলাইন ও ব্যাচ-ভিত্তিক কোর্স', icon: BookOpen },
  { href: '/courses?type=VIDEO', label: 'ভিডিও কোর্স', desc: 'রেকর্ডেড ভিডিও ক্লাস ও টিউটোরিয়াল', icon: Video },
  { href: '/courses?type=PDF', label: 'পিডিএফ কোর্স', desc: 'লেকচার শিট, নোটস ও ই-বুক', icon: FileText },
]

const navLinks = [
  { href: '/', label: 'হোম' },
  { href: '/about', label: 'আমাদের সম্পর্কে' },
  { href: '/courses', label: 'কোর্সসমূহ', hasDropdown: true },
  { href: '/teachers', label: 'শিক্ষকগণ' },
  { href: '/notice', label: 'নোটিশ' },
  { href: '/photo-gallery', label: 'ফটো গ্যালারি' },
  { href: '/contact', label: 'যোগাযোগ' },
]

export function PublicNavbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const loginRedirect = encodeURIComponent(pathname)

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href)

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-[#FFFFFF] shadow-[0_8px_30px_rgba(15,93,115,0.08)] backdrop-blur-md">
      <div className="mx-auto container flex h-16 w-[95%] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) =>
            link.hasDropdown ? (
              <div key={link.href} className="relative group">
                <Link
                  href={link.href}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-300',
                    isActive(link.href)
                      ? 'bg-[#EAF2F4] text-[#0F5D73]'
                      : 'text-[#0F5D73] hover:bg-[#EAF2F4] hover:text-[#146373]',
                  )}
                >
                  <span>{link.label}</span>
                  <ChevronDown className="size-3.5 transition-transform duration-200 group-hover:rotate-180" />
                </Link>

                <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 absolute left-0 top-full pt-2 w-64 z-50">
                  <div className="rounded-2xl border border-border/80 bg-white p-2 shadow-xl">
                    {courseDropdownItems.map((item) => {
                      const ItemIcon = item.icon
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-start gap-3 rounded-xl p-2.5 transition-colors hover:bg-[#EAF2F4]/80"
                        >
                          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF2F4] text-[#146373]">
                            <ItemIcon className="size-4" />
                          </span>
                          <div className="flex flex-col">
                            <span className="text-sm font-semibold text-[#0F5D73]">{item.label}</span>
                            <span className="text-[11px] text-muted-foreground">{item.desc}</span>
                          </div>
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'rounded-xl px-3 py-2 text-sm font-semibold transition-all duration-300',
                  isActive(link.href)
                    ? 'bg-[#EAF2F4] text-[#0F5D73]'
                    : 'text-[#0F5D73] hover:bg-[#EAF2F4] hover:text-[#146373]',
                )}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Button render={<Link href={`/dashboard/${user.role}`} />} variant="ghost" size="sm" className="h-9 rounded-full border border-[#146373]/20 bg-[#FFFFFF] px-4 text-[#146373] hover:bg-[#EAF2F4] hover:text-[#0F5D73]">
                ড্যাশবোর্ড
              </Button>
              <Button variant="outline" size="sm" className="h-9 rounded-full border-[#146373] bg-[#146373] px-4 text-white hover:bg-[#0F5D73]" onClick={async () => { await logout(); router.push('/login') }}>
                লগআউট
              </Button>
            </>
          ) : (
            <>
              <Button render={<Link href={`/login?redirect=${loginRedirect}`} />} variant="ghost" size="sm" className="h-9 rounded-full border border-[#146373]/20 bg-[#FFFFFF] px-4 text-[#146373] hover:bg-[#EAF2F4] hover:text-[#0F5D73]">
                লগইন
              </Button>
              <Button render={<Link href="/register" />} size="sm" className="h-9 rounded-full bg-[#146373] px-4 text-white hover:bg-[#0F5D73]">
                রেজিস্টার
              </Button>
            </>
          )}
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button variant="ghost" size="icon" className="md:hidden flex size-10 items-center justify-center rounded-2xl border border-[#146373]/20 bg-[#EAF2F4] text-[#146373] hover:bg-[#146373] hover:text-white transition-all shadow-xs p-2" aria-label="Open menu">
                {/* 4-Dot Grid System Icon */}
                <div className="grid grid-cols-2 gap-1 size-4">
                  <span className="size-1.5 rounded-full bg-current" />
                  <span className="size-1.5 rounded-full bg-current" />
                  <span className="size-1.5 rounded-full bg-current" />
                  <span className="size-1.5 rounded-full bg-current" />
                </div>
              </Button>
            }
          />
          <SheetContent side="right" className="w-72">
            <SheetHeader>
              <SheetTitle className="text-left">
                <Logo />
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4">
              {navLinks.map((link) =>
                link.hasDropdown ? (
                  <div key={link.href} className="flex flex-col gap-1">
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                        isActive(link.href)
                          ? 'bg-primary/10 text-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )}
                    >
                      {link.label}
                    </Link>
                    <div className="ml-3 flex flex-col gap-0.5 border-l border-border pl-2">
                      {courseDropdownItems.map((item) => {
                        const ItemIcon = item.icon
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                          >
                            <ItemIcon className="size-3.5 text-[#146373]" />
                            <span>{item.label}</span>
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive(link.href)
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    {link.label}
                  </Link>
                ),
              )}
              <div className="mt-4 flex flex-col gap-2">
                {user ? (
                  <>
                    <Button
                      render={<Link href={`/dashboard/${user.role}`} onClick={() => setOpen(false)} />}
                      variant="ghost"
                    >
                      ড্যাশবোর্ড
                    </Button>
                    <Button
                      variant="outline"
                      onClick={async () => {
                        await logout()
                        setOpen(false)
                        router.push('/login')
                      }}
                    >
                      লগআউট
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      render={<Link href={`/login?redirect=${loginRedirect}`} onClick={() => setOpen(false)} />}
                      variant="outline"
                    >
                      লগইন
                    </Button>
                    <Button render={<Link href="/register" onClick={() => setOpen(false)} />}>
                      রেজিস্টার
                    </Button>
                  </>
                )}
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
