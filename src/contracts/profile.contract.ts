export interface UpdateMeBody {
  name: string
  phoneNumber: string
  avatar: string | null
}

export interface ChangePasswordBody {
  password: string
  newPassword: string
  confirmNewPassword: string
}

export interface PresignedUploadBody {
  filename: string
  filesize: number
}

export interface PresignedUploadRes {
  presignedUrl: string
  url: string
}

export interface UploadedImageRes {
  url: string
}

export type UploadImagesRes = UploadedImageRes[]
