import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import { ROUTES } from '@/lib/routes'
import { getButtonClassName } from '@/ui/button-styles'
import { ErrorState } from '@/ui/ErrorState'

export function OauthCallbackScreen() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { loginWithTokens } = useAuth()
  const { t } = useI18n()
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    const accessToken = searchParams.get('accessToken')
    const refreshToken = searchParams.get('refreshToken')
    const errorMessage = searchParams.get('errorMessage')

    if (accessToken && refreshToken) {
      void loginWithTokens({ accessToken, refreshToken }).then(() => {
        navigate(ROUTES.home, { replace: true })
      })
      return
    }

    setErrorMsg(errorMessage || 'Google authentication failed')
  }, [searchParams, loginWithTokens, navigate])

  if (errorMsg) {
    return (
      <div className="flex flex-col items-center gap-4">
        <ErrorState message={errorMsg} />
        <Link to={ROUTES.login} className={getButtonClassName({ variant: 'secondary', size: 'sm' })}>
          {t.signIn}
        </Link>
      </div>
    )
  }

  return <div className="py-12 text-center text-[14px] text-ink-muted">{t.loading}</div>
}
