import { PublicFooter } from '@/components/public/public-footer'
import { PublicNavbar } from '@/components/public/public-navbar'
import { MobileBottomNav } from '@/components/mobile/MobileBottomNav'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicNavbar />
      <main className="flex-1 pb-16 md:pb-0">{children}</main>
      <PublicFooter />
      <MobileBottomNav />
    </div>
  )
}
