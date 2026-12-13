import type { UserProfile } from '@/contracts/auth.contract'
import type { ApiResponse, MessageRes } from '@/contracts/common.contract'
import type { ChangePasswordBody, UpdateMeBody } from '@/contracts/profile.contract'
import { http, unwrap } from '@/lib/api'

export async function updateProfile(body: UpdateMeBody): Promise<UserProfile> {
  const payload: UpdateMeBody = {
    name: body.name,
    phoneNumber: body.phoneNumber,
    avatar: body.avatar,
  }
  const res = await http.put<ApiResponse<UserProfile>>('/profile', payload)
  return unwrap(res)
}

export async function changePassword(body: ChangePasswordBody): Promise<MessageRes> {
  const payload: ChangePasswordBody = {
    password: body.password,
    newPassword: body.newPassword,
    confirmNewPassword: body.confirmNewPassword,
  }
  const res = await http.put<ApiResponse<MessageRes>>('/profile/change-password', payload)
  return unwrap(res)
}
