import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useI18n } from '@/app/providers/i18n-context'
import { normalizeApiError } from '@/lib/api'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { Input } from '@/ui/Input'
import { createLoginSchema, type LoginFormValues } from './auth.schema'
import { useAuthMutations } from './useAuthMutations'

export function LoginForm() {
  const { lang, t } = useI18n()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { loginMutation, sendOtpMutation, googleLinkMutation } = useAuthMutations()

  const [showTwoFactor, setShowTwoFactor] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(createLoginSchema(lang)),
    defaultValues: {
      email: '',
      password: '',
      twoFactorMode: 'totp',
      twoFactorCode: '',
    },
  })

  const twoFactorMode = form.watch('twoFactorMode')
  const emailValue = form.watch('email')

  const rawReturnTo = searchParams.get('returnTo')
  const safeReturnTo = rawReturnTo && rawReturnTo.startsWith('/') ? rawReturnTo : ROUTES.home

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null)
    try {
      const code = values.twoFactorCode.trim()
      await loginMutation.mutateAsync({
        email: values.email.trim(),
        password: values.password,
        ...(code ? (values.twoFactorMode === 'totp' ? { totpCode: code } : { code }) : {}),
      })
      navigate(safeReturnTo, { replace: true })
    } catch (err) {
      const normalized = normalizeApiError(err, lang)
      if (normalized.code === 'Error.InvalidTOTPAndCode' || normalized.code === 'Error.InvalidTOTP') {
        setShowTwoFactor(true)
      }
      if (normalized.fieldErrors.email) {
        form.setError('email', { message: normalized.fieldErrors.email })
      }
      if (normalized.fieldErrors.password) {
        form.setError('password', { message: normalized.fieldErrors.password })
      }
      if (normalized.fieldErrors.totpCode || normalized.fieldErrors.code) {
        setShowTwoFactor(true)
        form.setError('twoFactorCode', {
          message: normalized.fieldErrors.totpCode || normalized.fieldErrors.code,
        })
      }
      setServerError(normalized.message)
    }
  })

  const handleSendLoginOtp = () => {
    const email = emailValue.trim()
    if (!email) {
      form.setError('email', {
        message: lang === 'vi' ? 'Vui lòng nhập email trước khi gửi OTP' : 'Enter your email first',
      })
      return
    }
    form.setValue('twoFactorMode', 'otp')
    setShowTwoFactor(true)
    sendOtpMutation.mutate({ email, type: 'LOGIN' })
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.loginTitle}</h1>
        <p className="mt-1.5 mb-0 text-[14.5px] text-ink-muted">{t.loginSub}</p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-[var(--radius-sm)] border border-danger/40 px-3.5 py-2.5 text-[13.5px] font-medium text-danger"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <Input
          label={t.emailLabel}
          type="email"
          autoComplete="email"
          placeholder="client1@dev.ecommerce.local"
          error={form.formState.errors.email?.message}
          {...form.register('email')}
        />

        <Input
          label={t.passwordLabel}
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          error={form.formState.errors.password?.message}
          {...form.register('password')}
        />

        {!showTwoFactor ? (
          <div className="flex items-center justify-between text-[13px]">
            <button
              type="button"
              onClick={() => setShowTwoFactor(true)}
              className="text-link hover:underline cursor-pointer"
            >
              {lang === 'vi' ? 'Có bật xác thực 2 bước (2FA)?' : 'Have 2FA enabled?'}
            </button>
            <Link to={ROUTES.forgotPassword} className="text-ink-muted hover:text-ink">
              {t.forgotLink}
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => form.setValue('twoFactorMode', 'totp')}
                  className={
                    twoFactorMode === 'totp' ? 'font-semibold text-ink cursor-pointer' : 'text-ink-muted cursor-pointer'
                  }
                >
                  Authenticator 2FA
                </button>
                <button
                  type="button"
                  onClick={() => form.setValue('twoFactorMode', 'otp')}
                  className={
                    twoFactorMode === 'otp' ? 'font-semibold text-ink cursor-pointer' : 'text-ink-muted cursor-pointer'
                  }
                >
                  Email OTP
                </button>
              </div>
              <button
                type="button"
                disabled={sendOtpMutation.isPending}
                onClick={handleSendLoginOtp}
                className="text-link hover:underline disabled:opacity-50 cursor-pointer"
              >
                {t.sendLoginOtp}
              </button>
            </div>

            <Input
              label={t.twoFactorLabel}
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              className="font-mono tracking-[0.2em]"
              error={form.formState.errors.twoFactorCode?.message}
              {...form.register('twoFactorCode')}
            />
          </div>
        )}

        <Button type="submit" fullWidth isLoading={loginMutation.isPending} className="mt-1">
          {t.signIn}
        </Button>
      </form>

      <div className="flex items-center gap-3 text-[12.5px] text-ink-muted">
        <div className="h-px flex-1 bg-border" />
        <span>{lang === 'vi' ? 'hoặc' : 'or'}</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <Button
        variant="secondary"
        fullWidth
        isLoading={googleLinkMutation.isPending}
        onClick={() => googleLinkMutation.mutate()}
      >
        {t.googleContinue}
      </Button>

      <div className="text-center text-[13.5px] text-ink-muted">
        {t.noAccountPrompt}{' '}
        <Link to={ROUTES.register} className="font-semibold text-ink hover:underline">
          {t.registerLink}
        </Link>
      </div>
    </div>
  )
}
