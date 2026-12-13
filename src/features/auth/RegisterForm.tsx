import { useEffect, useId, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import { normalizeApiError } from '@/lib/api'
import { ROUTES } from '@/lib/routes'
import { Button } from '@/ui/Button'
import { Input } from '@/ui/Input'
import { createRegisterSchema, type RegisterFormValues } from './auth.schema'
import { useAuthMutations } from './useAuthMutations'

const REGISTER_FIELDS: ReadonlyArray<keyof RegisterFormValues> = [
  'email',
  'name',
  'phoneNumber',
  'password',
  'confirmPassword',
  'code',
]

export function RegisterForm() {
  const { lang, t } = useI18n()
  const navigate = useNavigate()
  const otpInputId = useId()
  const { registerMutation, sendOtpMutation } = useAuthMutations()

  const [serverError, setServerError] = useState<string | null>(null)
  const [resendSeconds, setResendSeconds] = useState(0)

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(createRegisterSchema(lang)),
    defaultValues: {
      email: '',
      name: '',
      phoneNumber: '',
      password: '',
      confirmPassword: '',
      code: '',
    },
  })

  const isCountingDown = resendSeconds > 0

  useEffect(() => {
    if (!isCountingDown) {
      return
    }
    const timer = window.setInterval(() => {
      setResendSeconds((prev) => (prev <= 1 ? 0 : prev - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [isCountingDown])

  const handleSendOtp = async () => {
    setServerError(null)
    const isEmailValid = await form.trigger('email')
    if (!isEmailValid) {
      return
    }
    const email = form.getValues('email').trim()
    try {
      await sendOtpMutation.mutateAsync({ email, type: 'REGISTER' })
      setResendSeconds(60)
    } catch (err) {
      const normalized = normalizeApiError(err, lang)
      if (normalized.fieldErrors.email) {
        form.setError('email', { message: normalized.fieldErrors.email })
      } else if (normalized.code === 'Error.EmailAlreadyExists') {
        form.setError('email', { message: normalized.message })
      }
      setServerError(normalized.message)
    }
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null)
    const normalizedEmail = values.email.trim()
    try {
      await registerMutation.mutateAsync({
        email: normalizedEmail,
        name: values.name.trim(),
        phoneNumber: values.phoneNumber.trim(),
        password: values.password,
        confirmPassword: values.confirmPassword,
        code: values.code.trim(),
      })
      toast.success(t.registerSuccessToast)
      navigate(ROUTES.login, { state: { email: normalizedEmail } })
    } catch (err) {
      const normalized = normalizeApiError(err, lang)
      REGISTER_FIELDS.forEach((field) => {
        if (normalized.fieldErrors[field]) {
          form.setError(field, { message: normalized.fieldErrors[field] })
        }
      })
      if (normalized.code === 'Error.EmailAlreadyExists' && !normalized.fieldErrors.email) {
        form.setError('email', { message: normalized.message })
      }
      if (
        (normalized.code === 'Error.InvalidOTP' || normalized.code === 'Error.OTPExpired') &&
        !normalized.fieldErrors.code
      ) {
        form.setError('code', { message: normalized.message })
      }
      if (normalized.code === 'Error.PasswordDoNotMatch' && !normalized.fieldErrors.confirmPassword) {
        form.setError('confirmPassword', { message: normalized.message })
      }
      setServerError(normalized.message)
    }
  })

  return (
    <div className="flex flex-col gap-6 animate-page-enter">
      <div>
        <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.registerTitle}</h1>
        <p className="mt-1.5 mb-0 text-[14.5px] text-ink-muted">{t.registerSub}</p>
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
          label={t.fullNameLabel}
          type="text"
          autoComplete="name"
          placeholder={lang === 'vi' ? 'Nguyễn Văn A' : 'Alex Nguyen'}
          error={form.formState.errors.name?.message}
          {...form.register('name')}
        />

        <Input
          label={t.phoneLabel}
          type="tel"
          autoComplete="tel"
          placeholder="0912345678"
          error={form.formState.errors.phoneNumber?.message}
          {...form.register('phoneNumber')}
        />

        <Input
          label={t.emailLabel}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={form.formState.errors.email?.message}
          {...form.register('email')}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor={otpInputId} className="text-[13px] font-semibold text-ink">
            {t.otpCodeLabel}
          </label>
          <div className="flex items-start gap-2">
            <div className="flex-1">
              <Input
                id={otpInputId}
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="123456"
                className="font-mono tracking-[0.2em]"
                error={form.formState.errors.code?.message}
                {...form.register('code')}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              isLoading={sendOtpMutation.isPending}
              disabled={isCountingDown}
              onClick={handleSendOtp}
              className="min-h-[44px] shrink-0 tabular-nums"
            >
              {isCountingDown ? t.resendOtpIn.replace('{seconds}', String(resendSeconds)) : t.sendOtp}
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-border pt-4">
          <Input
            label={t.passwordLabel}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            error={form.formState.errors.password?.message}
            {...form.register('password')}
          />

          <Input
            label={t.confirmPasswordLabel}
            type="password"
            autoComplete="new-password"
            placeholder="••••••••"
            error={form.formState.errors.confirmPassword?.message}
            {...form.register('confirmPassword')}
          />
        </div>

        <Button type="submit" fullWidth isLoading={registerMutation.isPending} className="mt-1">
          {t.registerSubmit}
        </Button>
      </form>

      <div className="border-t border-border pt-5 text-center text-[13.5px] text-ink-muted">
        {t.alreadyHaveAccount}{' '}
        <Link to={ROUTES.login} className="font-semibold text-ink hover:underline">
          {t.signIn}
        </Link>
      </div>
    </div>
  )
}
