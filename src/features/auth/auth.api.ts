import type {
  AuthorizationUrlRes,
  DisableTwoFactorBody,
  ForgotPasswordBody,
  LoginBody,
  LoginRes,
  LogoutBody,
  RegisterBody,
  SendOTPBody,
  TwoFactorSetupRes,
  UserProfile,
} from '@/contracts/auth.contract'
import type { ApiResponse, MessageRes } from '@/contracts/common.contract'
import { http, unwrap } from '@/lib/api'

export async function login(body: LoginBody): Promise<LoginRes> {
  const res = await http.post<ApiResponse<LoginRes>>('/auth/login', body)
  return unwrap(res)
}

export async function sendOtp(body: SendOTPBody): Promise<MessageRes> {
  const res = await http.post<ApiResponse<MessageRes>>('/auth/otp', body)
  return unwrap(res)
}

export async function register(body: RegisterBody): Promise<UserProfile> {
  const res = await http.post<ApiResponse<UserProfile>>('/auth/register', body)
  return unwrap(res)
}

export async function forgotPassword(body: ForgotPasswordBody): Promise<MessageRes> {
  const res = await http.post<ApiResponse<MessageRes>>('/auth/forgot-password', body)
  return unwrap(res)
}

export async function logout(body: LogoutBody): Promise<MessageRes> {
  const res = await http.post<ApiResponse<MessageRes>>('/auth/logout', body)
  return unwrap(res)
}

export async function getGoogleAuthLink(): Promise<AuthorizationUrlRes> {
  const res = await http.get<ApiResponse<AuthorizationUrlRes>>('/auth/google-link')
  return unwrap(res)
}

export async function getProfile(): Promise<UserProfile> {
  const res = await http.get<ApiResponse<UserProfile>>('/profile')
  return unwrap(res)
}

export async function setupTwoFactor(): Promise<TwoFactorSetupRes> {
  const res = await http.post<ApiResponse<TwoFactorSetupRes>>('/auth/2fa/setup')
  return unwrap(res)
}

export async function disableTwoFactor(body: DisableTwoFactorBody): Promise<MessageRes> {
  const res = await http.post<ApiResponse<MessageRes>>('/auth/2fa/disable', body)
  return unwrap(res)
}
