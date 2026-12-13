import { createContext, useContext } from 'react'
import type { LoginRes, UserProfile } from '@/contracts/auth.contract'

export interface AuthContextValue {
  user: UserProfile | null
  isAuthenticated: boolean
  isAuthLoading: boolean
  loginWithTokens: (tokens: LoginRes) => Promise<void>
  logout: () => Promise<void>
  refetchProfile: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return ctx
}
