import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Copy } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import type { DisableTwoFactorBody, TwoFactorSetupRes } from '@/contracts/auth.contract'
import {
  createChangePasswordSchema,
  createDisableTwoFactorSchema,
  type ChangePasswordFormValues,
  type DisableTwoFactorFormValues,
} from '@/features/profile/profile.schema'
import { useProfileMutations } from '@/features/profile/useProfileMutations'
import { normalizeApiError } from '@/lib/api'
import { Button } from '@/ui/Button'
import { Input } from '@/ui/Input'

const OTP_RESEND_SECONDS = 60

export function SecurityScreen() {
  const { user } = useAuth()
  const { lang, t } = useI18n()
  const {
    changePasswordMutation,
    setupTwoFactorMutation,
    disableTwoFactorMutation,
    sendDisableOtpMutation,
  } = useProfileMutations()

  const [passwordServerError, setPasswordServerError] = useState<string | null>(null)
  const [setupResult, setSetupResult] = useState<TwoFactorSetupRes | null>(null)
  const [alreadyEnabledNotice, setAlreadyEnabledNotice] = useState<string | null>(null)
  const [setupError, setSetupError] = useState<string | null>(null)
  const [disableServerError, setDisableServerError] = useState<string | null>(null)
  const [resendSeconds, setResendSeconds] = useState(0)

  useEffect(() => {
    if (resendSeconds <= 0) {
      return
    }
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [resendSeconds])

  const passwordForm = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(createChangePasswordSchema(lang)),
    defaultValues: {
      password: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  })

  const disableForm = useForm<DisableTwoFactorFormValues>({
    resolver: zodResolver(createDisableTwoFactorSchema(lang)),
    defaultValues: {
      mode: 'totp',
      verificationCode: '',
    },
  })

  const disableMode = disableForm.watch('mode')

  const onChangePasswordSubmit = passwordForm.handleSubmit(async (values) => {
    setPasswordServerError(null)
    try {
      await changePasswordMutation.mutateAsync({
        password: values.password,
        newPassword: values.newPassword,
        confirmNewPassword: values.confirmNewPassword,
      })
      passwordForm.reset()
    } catch (err) {
      const normalized = normalizeApiError(err, lang)
      if (normalized.fieldErrors.password) {
        passwordForm.setError('password', { message: normalized.fieldErrors.password })
      }
      if (normalized.fieldErrors.newPassword) {
        passwordForm.setError('newPassword', { message: normalized.fieldErrors.newPassword })
      }
      if (normalized.fieldErrors.confirmNewPassword) {
        passwordForm.setError('confirmNewPassword', { message: normalized.fieldErrors.confirmNewPassword })
      }
      setPasswordServerError(normalized.message)
    }
  })

  const handleEnableTwoFactor = async () => {
    setSetupError(null)
    setAlreadyEnabledNotice(null)
    try {
      const res = await setupTwoFactorMutation.mutateAsync()
      setSetupResult(res)
    } catch (err) {
      const normalized = normalizeApiError(err, lang)
      if (normalized.code === 'Error.TOTPAlreadyEnabled') {
        setAlreadyEnabledNotice(normalized.message)
      } else {
        setSetupError(normalized.message)
      }
    }
  }

  const handleCopySecret = async () => {
    if (!setupResult?.secret) {
      return
    }
    try {
      await navigator.clipboard.writeText(setupResult.secret)
      toast.success(t.copiedToast)
    } catch {
      toast.error(lang === 'vi' ? 'Không thể sao chép khóa bí mật.' : 'Unable to copy secret key.')
    }
  }

  const handleSendDisableOtp = async () => {
    const email = user?.email?.trim()
    if (!email || resendSeconds > 0 || sendDisableOtpMutation.isPending) {
      return
    }
    disableForm.setValue('mode', 'otp')
    setDisableServerError(null)
    try {
      await sendDisableOtpMutation.mutateAsync(email)
      setResendSeconds(OTP_RESEND_SECONDS)
    } catch {
      // Error toast already handled by sendDisableOtpMutation
    }
  }

  const onDisableTwoFactorSubmit = disableForm.handleSubmit(async (values) => {
    setDisableServerError(null)
    const trimmed = values.verificationCode.trim()
    const payload: DisableTwoFactorBody =
      values.mode === 'totp' ? { totpCode: trimmed } : { code: trimmed }

    try {
      await disableTwoFactorMutation.mutateAsync(payload)
      setSetupResult(null)
      setAlreadyEnabledNotice(null)
      disableForm.reset({
        mode: values.mode,
        verificationCode: '',
      })
    } catch (err) {
      const normalized = normalizeApiError(err, lang)
      const codeError = normalized.fieldErrors.totpCode || normalized.fieldErrors.code
      if (codeError) {
        disableForm.setError('verificationCode', { message: codeError })
      }
      setDisableServerError(normalized.message)
    }
  })

  return (
    <div className="animate-page-enter flex max-w-[640px] flex-col gap-10">
      <header className="flex flex-col gap-1.5">
        <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.securityTitle}</h1>
        <p className="m-0 text-[14.5px] text-ink-muted">{t.securitySub}</p>
      </header>

      {/* Section 1: Change Password */}
      <section className="flex flex-col gap-5">
        <h2 className="m-0 text-[17px] font-semibold tracking-[-0.01em] text-ink">{t.changePasswordHeading}</h2>

        {passwordServerError && (
          <div
            role="alert"
            className="rounded-[var(--radius-sm)] border border-danger/40 px-3.5 py-2.5 text-[13.5px] font-medium text-danger"
          >
            {passwordServerError}
          </div>
        )}

        <form onSubmit={onChangePasswordSubmit} className="flex flex-col gap-4" noValidate>
          <Input
            label={t.currentPasswordLabel}
            type="password"
            autoComplete="current-password"
            error={passwordForm.formState.errors.password?.message}
            {...passwordForm.register('password')}
          />

          <Input
            label={t.newPasswordLabel}
            type="password"
            autoComplete="new-password"
            error={passwordForm.formState.errors.newPassword?.message}
            {...passwordForm.register('newPassword')}
          />

          <Input
            label={t.confirmNewPasswordLabel}
            type="password"
            autoComplete="new-password"
            error={passwordForm.formState.errors.confirmNewPassword?.message}
            {...passwordForm.register('confirmNewPassword')}
          />

          <div className="pt-1">
            <Button type="submit" isLoading={changePasswordMutation.isPending}>
              {t.changePasswordSubmit}
            </Button>
          </div>
        </form>
      </section>

      {/* Section 2: Two-Factor Authentication */}
      <section className="flex flex-col gap-6 border-t border-border pt-8">
        <div className="flex flex-col gap-1.5">
          <h2 className="m-0 text-[17px] font-semibold tracking-[-0.01em] text-ink">{t.twoFactorHeading}</h2>
          <p className="m-0 text-[14px] leading-relaxed text-ink-muted">{t.twoFactorDesc}</p>
        </div>

        {/* Enable 2FA */}
        <div className="flex flex-col gap-4">
          <div>
            <Button
              variant="primary"
              size="sm"
              isLoading={setupTwoFactorMutation.isPending}
              onClick={() => void handleEnableTwoFactor()}
            >
              {t.enableTwoFactor}
            </Button>
          </div>

          {alreadyEnabledNotice && (
            <div
              role="status"
              className="rounded-[var(--radius-sm)] border border-border bg-surface px-4 py-3 text-[13.5px] font-medium text-ink"
            >
              {alreadyEnabledNotice}
            </div>
          )}

          {setupError && (
            <div
              role="alert"
              className="rounded-[var(--radius-sm)] border border-danger/40 px-3.5 py-2.5 text-[13.5px] font-medium text-danger"
            >
              {setupError}
            </div>
          )}

          {setupResult && (
            <div className="flex flex-col gap-4 rounded-[var(--radius-md)] border border-border p-5">
              <div className="flex flex-col gap-1">
                <h3 className="m-0 text-[15px] font-semibold text-ink">{t.twoFactorSetupSuccessTitle}</h3>
                <p className="m-0 text-[13.5px] text-ink-muted">{t.twoFactorSetupSuccessDesc}</p>
              </div>

              <div>
                <div className="inline-block rounded-[var(--radius-md)] border border-border/40 bg-white p-3.5">
                  <QRCodeSVG
                    value={setupResult.uri}
                    size={184}
                    level="M"
                    bgColor="#FFFFFF"
                    fgColor="#111111"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[12.5px] font-medium text-ink-muted">{t.twoFactorSecretLabel}</span>
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-border bg-surface px-3.5 py-2.5">
                  <code className="font-mono text-[13.5px] tracking-[0.06em] text-ink break-all">
                    {setupResult.secret}
                  </code>
                  <Button variant="secondary" size="sm" onClick={() => void handleCopySecret()}>
                    <Copy className="size-3.5" aria-hidden="true" />
                    <span>{t.copyCode}</span>
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Disable 2FA */}
        <div className="flex flex-col gap-4 border-t border-border pt-6">
          <div className="flex flex-col gap-1">
            <h3 className="m-0 text-[15.5px] font-semibold text-ink">{t.disableTwoFactorHeading}</h3>
            <p className="m-0 text-[13.5px] leading-relaxed text-ink-muted">{t.disableTwoFactorDesc}</p>
          </div>

          {disableServerError && (
            <div
              role="alert"
              className="rounded-[var(--radius-sm)] border border-danger/40 px-3.5 py-2.5 text-[13.5px] font-medium text-danger"
            >
              {disableServerError}
            </div>
          )}

          <form onSubmit={onDisableTwoFactorSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-wrap items-center justify-between gap-3 text-[13px]">
              <div className="flex items-center gap-4" role="radiogroup" aria-label={t.disableTwoFactorHeading}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={disableMode === 'totp'}
                  onClick={() => disableForm.setValue('mode', 'totp')}
                  className={
                    disableMode === 'totp'
                      ? 'border-b-[1.5px] border-ink pb-0.5 font-semibold text-ink transition-colors duration-150 cursor-pointer'
                      : 'border-b-[1.5px] border-transparent pb-0.5 font-medium text-ink-muted hover:text-ink transition-colors duration-150 cursor-pointer'
                  }
                >
                  Authenticator 2FA
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={disableMode === 'otp'}
                  onClick={() => disableForm.setValue('mode', 'otp')}
                  className={
                    disableMode === 'otp'
                      ? 'border-b-[1.5px] border-ink pb-0.5 font-semibold text-ink transition-colors duration-150 cursor-pointer'
                      : 'border-b-[1.5px] border-transparent pb-0.5 font-medium text-ink-muted hover:text-ink transition-colors duration-150 cursor-pointer'
                  }
                >
                  Email OTP
                </button>
              </div>

              <button
                type="button"
                disabled={resendSeconds > 0 || sendDisableOtpMutation.isPending || !user?.email}
                onClick={() => void handleSendDisableOtp()}
                className="text-[13px] font-medium text-link hover:underline disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {resendSeconds > 0
                  ? t.resendOtpIn.replace('{seconds}', String(resendSeconds))
                  : t.sendDisable2faOtp}
              </button>
            </div>

            <Input
              label={disableMode === 'totp' ? 'Authenticator 2FA' : t.otpCodeLabel}
              inputMode="numeric"
              maxLength={6}
              placeholder="123456"
              className="font-mono tracking-[0.2em]"
              error={disableForm.formState.errors.verificationCode?.message}
              {...disableForm.register('verificationCode')}
            />

            <div className="pt-1">
              <Button type="submit" variant="secondary" isLoading={disableTwoFactorMutation.isPending}>
                {t.disableTwoFactorBtn}
              </Button>
            </div>
          </form>
        </div>
      </section>
    </div>
  )
}
