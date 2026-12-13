import { z } from 'zod'
import type { SupportedLang } from '@/contracts/common.contract'

export function createProfileSchema(lang: SupportedLang) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, lang === 'vi' ? 'Vui lòng nhập họ và tên' : 'Please enter your full name')
      .max(100, lang === 'vi' ? 'Họ và tên tối đa 100 ký tự' : 'Full name cannot exceed 100 characters'),
    phoneNumber: z
      .string()
      .trim()
      .min(9, lang === 'vi' ? 'Số điện thoại tối thiểu 9 ký tự' : 'Phone number must be at least 9 characters')
      .max(15, lang === 'vi' ? 'Số điện thoại tối đa 15 ký tự' : 'Phone number cannot exceed 15 characters'),
    avatar: z.string().max(1000).nullable(),
  })
}

export type ProfileFormValues = z.infer<ReturnType<typeof createProfileSchema>>

export function createChangePasswordSchema(lang: SupportedLang) {
  return z
    .object({
      password: z
        .string()
        .min(6, lang === 'vi' ? 'Mật khẩu hiện tại tối thiểu 6 ký tự' : 'Current password must be at least 6 characters')
        .max(100),
      newPassword: z
        .string()
        .min(6, lang === 'vi' ? 'Mật khẩu mới tối thiểu 6 ký tự' : 'New password must be at least 6 characters')
        .max(100),
      confirmNewPassword: z
        .string()
        .min(6, lang === 'vi' ? 'Vui lòng xác nhận mật khẩu mới' : 'Please confirm your new password')
        .max(100),
    })
    .superRefine(({ newPassword, confirmNewPassword }, ctx) => {
      if (newPassword !== confirmNewPassword) {
        ctx.addIssue({
          code: 'custom',
          message: lang === 'vi' ? 'Mật khẩu xác nhận không khớp' : 'Passwords do not match',
          path: ['confirmNewPassword'],
        })
      }
    })
}

export type ChangePasswordFormValues = z.infer<ReturnType<typeof createChangePasswordSchema>>

export function createDisableTwoFactorSchema(lang: SupportedLang) {
  return z.object({
    mode: z.enum(['totp', 'otp']),
    verificationCode: z
      .string()
      .trim()
      .length(6, lang === 'vi' ? 'Mã xác thực gồm đúng 6 chữ số' : 'Verification code must be 6 digits'),
  })
}

export type DisableTwoFactorFormValues = z.infer<ReturnType<typeof createDisableTwoFactorSchema>>
