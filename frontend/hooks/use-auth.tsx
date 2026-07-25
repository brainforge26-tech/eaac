'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import type { Role, User } from '@/types'
import {
  loginApi,
  registerApi,
  getAuthStatusApi,
  type ServerRole,
  type ServerUser,
} from '@/serverdata/auth'
import {
  setAccessToken,
  removeAccessToken,
  getAccessToken,
  setRefreshToken,
  removeRefreshToken,
  setSessionExpiredHandler,
} from '@/serverdata/api'

const STORAGE_KEY = 'bf_auth_user'

interface RegisterData {
  name: string
  email: string
  password: string
  phone?: string
}

interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<User>
  register: (data: RegisterData) => Promise<User>
  logout: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | null>(null)

function mapRole(role: ServerRole): Role {
  return role.toLowerCase() as Role
}

function toClientUser(serverUser: ServerUser): User {
  return {
    id: serverUser.id,
    name: serverUser.name,
    email: serverUser.email,
    role: mapRole(serverUser.role),
    avatar: serverUser.avatar ?? undefined,
    phone: serverUser.phone ?? undefined,
  }
}

export function AuthProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const [user, setUser] = React.useState<User | null>(null)
  const [loading, setLoading] = React.useState(true)
  const router = useRouter()

  const persist = React.useCallback((u: User | null) => {
    setUser(u)

    if (u) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(u))
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }, [])

  const handleSessionExpired = React.useCallback(() => {
    removeAccessToken()
    removeRefreshToken()
    persist(null)
    toast.error('Your session has expired. Please log in again.')
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
  }, [persist])

  // Verify session on app initialization
  React.useEffect(() => {
    setSessionExpiredHandler(handleSessionExpired)

    const initAuth = async () => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        const token = getAccessToken()

        if (stored || token) {
          if (stored) {
            setUser(JSON.parse(stored))
          }

          // Verify session validity with backend
          const status = await getAuthStatusApi()
          if (status.authenticated && status.user) {
            const clientUser = toClientUser(status.user)
            persist(clientUser)
          }
        }
      } catch {
        handleSessionExpired()
      } finally {
        setLoading(false)
      }
    }

    initAuth()
  }, [handleSessionExpired, persist])

  const login = React.useCallback(
    async (email: string, password: string): Promise<User> => {
      const response = await loginApi({
        email,
        password,
      })

      const clientUser = toClientUser(response.user)

      // Store tokens in localStorage
      setAccessToken(response.accessToken)
      if (response.refreshToken) {
        setRefreshToken(response.refreshToken)
      }

      persist(clientUser)

      return clientUser
    },
    [persist],
  )

  const register = React.useCallback(
    async (data: RegisterData): Promise<User> => {
      const response = await registerApi({
        name: data.name,
        email: data.email,
        password: data.password,
        phone: data.phone,
      })

      const clientUser = toClientUser(response.user)

      // Store access token in localStorage
      setAccessToken(response.accessToken)

      persist(clientUser)

      return clientUser
    },
    [persist],
  )

  const logout = React.useCallback(async () => {
    try {
      // Call backend logout endpoint to clear httpOnly cookies
      await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000/api'}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      })
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      removeAccessToken()
      removeRefreshToken()
      persist(null)
      router.push('/login')
    }
  }, [persist, router])

  const value = React.useMemo(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
    }),
    [user, loading, login, register, logout],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = React.useContext(AuthContext)

  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return ctx
}