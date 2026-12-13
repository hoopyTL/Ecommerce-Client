import axios from 'axios'
import type { ApiResponse } from '@/contracts/common.contract'
import type { PresignedUploadBody, PresignedUploadRes, UploadImagesRes } from '@/contracts/profile.contract'
import { http, unwrap } from '@/lib/api'

export async function createPresignedUploadUrl(body: PresignedUploadBody): Promise<PresignedUploadRes> {
  const res = await http.post<ApiResponse<PresignedUploadRes>>('/media/images/upload/presigned-url', body)
  return unwrap(res)
}

export async function uploadFileToPresignedUrl(presignedUrl: string, file: File): Promise<void> {
  await axios.put(presignedUrl, file, {
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
    },
  })
}

export async function uploadImagesDirect(files: File[]): Promise<UploadImagesRes> {
  const formData = new FormData()
  files.forEach((file) => {
    formData.append('files', file)
  })
  const res = await http.post<ApiResponse<UploadImagesRes>>('/media/images/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return unwrap(res)
}

export async function uploadAvatarImage(file: File): Promise<string> {
  try {
    const { presignedUrl, url } = await createPresignedUploadUrl({
      filename: file.name,
      filesize: file.size,
    })
    await uploadFileToPresignedUrl(presignedUrl, file)
    return url
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 422) {
      throw err
    }
    const uploaded = await uploadImagesDirect([file])
    const firstUrl = uploaded[0]?.url
    if (!firstUrl) {
      throw new Error('Error.UploadFailed')
    }
    return firstUrl
  }
}
