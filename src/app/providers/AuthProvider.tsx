import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import type { LoginRes } from '@/contracts/auth.contract'
import { getProfile, logout as logoutApi } from '@/features/auth/auth.api'
import { clearAuthTokens, getAccessToken, getRefreshToken, setAuthTokens } from '@/lib/storage'
import { AuthContext } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [hasToken, setHasToken] = useState<boolean>(() => Boolean(getAccessToken()))

  const profileQuery = useQuery({
    queryKey: ['profile'],
    queryFn: getProfile,
    enabled: hasToken,
    retry: false,
    staleTime: 5 * 60_000,
  })

  useEffect(() => {
    if (profileQuery.isError && hasToken) {
      clearAuthTokens()
      setHasToken(false)
      queryClient.removeQueries({ queryKey: ['profile'] })
      queryClient.removeQueries({ queryKey: ['cart'] })
    }
  }, [profileQuery.isError, hasToken, queryClient])

  useEffect(() => {
    const onExpired = () => {
      clearAuthTokens()
      setHasToken(false)
      queryClient.removeQueries({ queryKey: ['profile'] })
      queryClient.removeQueries({ queryKey: ['cart'] })
    }
    window.addEventListener('vendora:session-expired', onExpired)
    return () => window.removeEventListener('vendora:session-expired', onExpired)
  }, [queryClient])

  const loginWithTokens = useCallback(
    async (tokens: LoginRes) => {
      setAuthTokens(tokens.accessToken, tokens.refreshToken)
      setHasToken(true)
      await queryClient.invalidateQueries({ queryKey: ['profile'] })
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
    [queryClient],
  )

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken()
    if (refreshToken) {
      try {
        await logoutApi({ refreshToken })
      } catch {
        // Always clear local session even if server token already expired
      }
    }
    clearAuthTokens()
    setHasToken(false)
    queryClient.removeQueries({ queryKey: ['profile'] })
    queryClient.removeQueries({ queryKey: ['cart'] })
  }, [queryClient])

  const refetchProfile = useCallback(async () => {
    if (!hasToken) {
      return
    }
    await profileQuery.refetch()
  }, [hasToken, profileQuery])

  const user = hasToken ? (profileQuery.data ?? null) : null
  const isAuthenticated = Boolean(hasToken && user)
  const isAuthLoading = Boolean(hasToken && profileQuery.isLoading)

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isAuthLoading,
        loginWithTokens,
        logout,
        refetchProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
