export type VerificationCodeType = 'REGISTER' | 'FORGOT_PASSWORD' | 'LOGIN' | 'DISABLE_2FA'

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED'

export interface UserPermission {
  id: number
  name: string
  module: string
  path: string
  method: string
}

export interface UserRoleSummary {
  id: number
  name: string
  permissions: UserPermission[]
}

export interface UserProfile {
  id: number
  email: string
  name: string
  phoneNumber: string
  avatar: string | null
  status: UserStatus
  roleId: number
  createdById: number | null
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
  role: UserRoleSummary
}

export interface LoginBody {
  email: string
  password: string
  totpCode?: string
  code?: string
}

export interface LoginRes {
  accessToken: string
  refreshToken: string
}

export interface SendOTPBody {
  email: string
  type: VerificationCodeType
}

export interface RegisterBody {
  email: string
  name: string
  phoneNumber: string
  password: string
  confirmPassword: string
  code: string
}

export interface ForgotPasswordBody {
  email: string
  code: string
  newPassword: string
  confirmNewPassword: string
}

export interface RefreshTokenBody {
  refreshToken: string
}

export type RefreshTokenRes = LoginRes

export type LogoutBody = RefreshTokenBody

export interface TwoFactorSetupRes {
  secret: string
  uri: string
}

export interface DisableTwoFactorBody {
  totpCode?: string
  code?: string
}

export interface AuthorizationUrlRes {
  url: string
}
