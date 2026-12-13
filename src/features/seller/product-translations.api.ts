import type { ProductTranslation } from '@/contracts/catalog.contract'
import type { ApiResponse, MessageRes } from '@/contracts/common.contract'
import type { CreateProductTranslationBody, UpdateProductTranslationBody } from '@/contracts/seller.contract'
import { http, unwrap } from '@/lib/api'

export async function createProductTranslation(body: CreateProductTranslationBody): Promise<ProductTranslation> {
  const res = await http.post<ApiResponse<ProductTranslation>>('/product-translations', body)
  return unwrap(res)
}

export async function updateProductTranslation(
  productTranslationId: number,
  body: UpdateProductTranslationBody,
): Promise<ProductTranslation> {
  const res = await http.put<ApiResponse<ProductTranslation>>(
    `/product-translations/${productTranslationId}`,
    body,
  )
  return unwrap(res)
}

export async function deleteProductTranslation(productTranslationId: number): Promise<MessageRes> {
  const res = await http.delete<ApiResponse<MessageRes>>(`/product-translations/${productTranslationId}`)
  return unwrap(res)
}
