import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import type { DisableTwoFactorBody } from '@/contracts/auth.contract'
import type { ChangePasswordBody, UpdateMeBody } from '@/contracts/profile.contract'
import { disableTwoFactor, sendOtp, setupTwoFactor } from '@/features/auth/auth.api'
import { normalizeApiError } from '@/lib/api'
import { uploadAvatarImage } from './media.api'
import { changePassword, updateProfile } from './profile.api'

export function useProfileMutations() {
  const queryClient = useQueryClient()
  const { refetchProfile } = useAuth()
  const { lang, t } = useI18n()

  const updateProfileMutation = useMutation({
    mutationFn: (body: UpdateMeBody) => updateProfile(body),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['profile'] })
      await refetchProfile()
      toast.success(t.profileUpdatedToast)
    },
  })

  const uploadAvatarMutation = useMutation({
    mutationFn: (file: File) => uploadAvatarImage(file),
    onSuccess: () => {
      toast.success(t.avatarUploadedToast)
    },
    onError: (err) => {
      toast.error(normalizeApiError(err, lang).message)
    },
  })

  const changePasswordMutation = useMutation({
    mutationFn: (body: ChangePasswordBody) => changePassword(body),
    onSuccess: () => {
      toast.success(t.passwordChangedToast)
    },
  })

  const setupTwoFactorMutation = useMutation({
    mutationFn: () => setupTwoFactor(),
  })

  const disableTwoFactorMutation = useMutation({
    mutationFn: (body: DisableTwoFactorBody) => disableTwoFactor(body),
    onSuccess: () => {
      toast.success(t.twoFactorDisabledToast)
    },
  })

  const sendDisableOtpMutation = useMutation({
    mutationFn: (email: string) => sendOtp({ email, type: 'DISABLE_2FA' }),
    onSuccess: () => {
      toast.success(t.otpSentToast)
    },
    onError: (err) => {
      toast.error(normalizeApiError(err, lang).message)
    },
  })

  return {
    updateProfileMutation,
    uploadAvatarMutation,
    changePasswordMutation,
    setupTwoFactorMutation,
    disableTwoFactorMutation,
    sendDisableOtpMutation,
  }
}
