'use client'

import { useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { useAuth } from '@/hooks/use-auth'

const roleDashboardPaths: Record<string, string> = {
  admin: '/dashboard/admin',
  student: '/dashboard/student',
  teacher: '/dashboard/teacher',
}

const roleBasedPrivateRoutes: Record<string, RegExp[]> = {
  admin: [/^\/dashboard\/admin/],
  student: [/^\/dashboard\/student/],
  teacher: [/^\/dashboard\/teacher/],
}

export function useClientAuthGuard() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    if (loading) return

    const isAuthRoute = pathname === '/login' || pathname === '/register'
    const isDashboardRoute = pathname.startsWith('/dashboard')

    // 1. Logged in user trying to access /login or /register
    if (isAuthRoute && user) {
      const redirectTarget = roleDashboardPaths[user.role] ?? '/dashboard'
      router.replace(redirectTarget)
      return
    }

    // 2. Unauthenticated user trying to access /dashboard
    if (isDashboardRoute && !user) {
      router.replace(`/login?redirectPath=${encodeURIComponent(pathname)}`)
      return
    }

    // 3. /dashboard root path redirect
    if (pathname === '/dashboard' && user) {
      const redirectTarget = roleDashboardPaths[user.role] ?? '/'
      router.replace(redirectTarget)
      return
    }

    // 4. Role mismatch check
    if (user && isDashboardRoute) {
      const allowedRoutes = roleBasedPrivateRoutes[user.role] ?? []
      const isAllowed = allowedRoutes.some((route) => route.test(pathname))
      if (!isAllowed) {
        const redirectTarget = roleDashboardPaths[user.role] ?? '/'
        router.replace(redirectTarget)
      }
    }
  }, [user, loading, pathname, router])

  return { user, loading }
}
