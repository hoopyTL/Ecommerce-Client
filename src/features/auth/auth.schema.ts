import { z } from 'zod'
import type { SupportedLang } from '@/contracts/common.contract'

export function createLoginSchema(lang: SupportedLang) {
  return z.object({
    email: z
      .string()
      .trim()
      .email(lang === 'vi' ? 'Email không hợp lệ' : 'Please enter a valid email'),
    password: z
      .string()
      .min(6, lang === 'vi' ? 'Mật khẩu tối thiểu 6 ký tự' : 'Password must be at least 6 characters')
      .max(100),
    twoFactorMode: z.enum(['totp', 'otp']),
    twoFactorCode: z
      .string()
      .trim()
      .refine((v) => v === '' || v.length === 6, {
        message: lang === 'vi' ? 'Mã xác thực gồm đúng 6 chữ số' : 'Code must be 6 digits',
      }),
  })
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>

export function createRegisterSchema(lang: SupportedLang) {
  return z
    .object({
      email: z
        .string()
        .trim()
        .email(lang === 'vi' ? 'Email không hợp lệ' : 'Please enter a valid email'),
      name: z
        .string()
        .trim()
        .min(1, lang === 'vi' ? 'Vui lòng nhập họ và tên' : 'Please enter your full name')
        .max(100, lang === 'vi' ? 'Họ và tên tối đa 100 ký tự' : 'Full name must be at most 100 characters'),
      phoneNumber: z
        .string()
        .trim()
        .min(9, lang === 'vi' ? 'Số điện thoại từ 9 đến 15 ký tự' : 'Phone number must be 9 to 15 characters')
        .max(15, lang === 'vi' ? 'Số điện thoại từ 9 đến 15 ký tự' : 'Phone number must be 9 to 15 characters'),
      password: z
        .string()
        .min(6, lang === 'vi' ? 'Mật khẩu tối thiểu 6 ký tự' : 'Password must be at least 6 characters')
        .max(100, lang === 'vi' ? 'Mật khẩu tối đa 100 ký tự' : 'Password must be at most 100 characters'),
      confirmPassword: z
        .string()
        .min(6, lang === 'vi' ? 'Mật khẩu xác nhận tối thiểu 6 ký tự' : 'Confirm password must be at least 6 characters')
        .max(100, lang === 'vi' ? 'Mật khẩu tối đa 100 ký tự' : 'Password must be at most 100 characters'),
      code: z
        .string()
        .trim()
        .length(6, lang === 'vi' ? 'Mã OTP gồm đúng 6 ký tự' : 'OTP code must be 6 digits'),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: lang === 'vi' ? 'Mật khẩu xác nhận không khớp' : 'Passwords do not match',
      path: ['confirmPassword'],
    })
}

export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>

export function createForgotPasswordSchema(lang: SupportedLang) {
  return z
    .object({
      email: z
        .string()
        .trim()
        .email(lang === 'vi' ? 'Email không hợp lệ' : 'Please enter a valid email'),
      code: z
        .string()
        .trim()
        .length(6, lang === 'vi' ? 'Mã OTP gồm đúng 6 ký tự' : 'OTP code must be 6 digits'),
      newPassword: z
        .string()
        .min(6, lang === 'vi' ? 'Mật khẩu mới tối thiểu 6 ký tự' : 'New password must be at least 6 characters')
        .max(100, lang === 'vi' ? 'Mật khẩu tối đa 100 ký tự' : 'Password must be at most 100 characters'),
      confirmNewPassword: z
        .string()
        .min(
          6,
          lang === 'vi' ? 'Mật khẩu xác nhận tối thiểu 6 ký tự' : 'Confirm new password must be at least 6 characters',
        )
        .max(100, lang === 'vi' ? 'Mật khẩu tối đa 100 ký tự' : 'Password must be at most 100 characters'),
    })
    .refine((data) => data.newPassword === data.confirmNewPassword, {
      message: lang === 'vi' ? 'Mật khẩu xác nhận không khớp' : 'Passwords do not match',
      path: ['confirmNewPassword'],
    })
}

export type ForgotPasswordFormValues = z.infer<ReturnType<typeof createForgotPasswordSchema>>
