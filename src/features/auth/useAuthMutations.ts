import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import type { ForgotPasswordBody, LoginBody, RegisterBody, SendOTPBody } from '@/contracts/auth.contract'
import { normalizeApiError } from '@/lib/api'
import { forgotPassword, getGoogleAuthLink, login, register, sendOtp } from './auth.api'

export function useAuthMutations() {
  const { loginWithTokens } = useAuth()
  const { lang, t } = useI18n()

  const loginMutation = useMutation({
    mutationFn: (body: LoginBody) => login(body),
    onSuccess: async (tokens) => {
      await loginWithTokens(tokens)
    },
  })

  const registerMutation = useMutation({
    mutationFn: (body: RegisterBody) => register(body),
  })

  const forgotPasswordMutation = useMutation({
    mutationFn: (body: ForgotPasswordBody) => forgotPassword(body),
  })

  const sendOtpMutation = useMutation({
    mutationFn: (body: SendOTPBody) => sendOtp(body),
    onSuccess: () => {
      toast.success(t.otpSentToast)
    },
    onError: (err) => {
      toast.error(normalizeApiError(err, lang).message)
    },
  })

  const googleLinkMutation = useMutation({
    mutationFn: getGoogleAuthLink,
    onSuccess: (res) => {
      window.location.href = res.url
    },
    onError: (err) => {
      toast.error(normalizeApiError(err, lang).message)
    },
  })

  return {
    loginMutation,
    registerMutation,
    forgotPasswordMutation,
    sendOtpMutation,
    googleLinkMutation,
  }
}
