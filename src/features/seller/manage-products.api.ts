import type { ProductDetail, ProductListItem } from '@/contracts/catalog.contract'
import type { ApiResponse, MessageRes, PaginatedResponse } from '@/contracts/common.contract'
import type { CreateProductBody, ManageProductsQuery, UpdateProductBody } from '@/contracts/seller.contract'
import { http, unwrap } from '@/lib/api'

export async function getManageProducts(query: ManageProductsQuery): Promise<PaginatedResponse<ProductListItem>> {
  const res = await http.get<ApiResponse<PaginatedResponse<ProductListItem>>>('/manage-product/products', {
    params: query,
  })
  return unwrap(res)
}

export async function getManageProductDetail(productId: number): Promise<ProductDetail> {
  const res = await http.get<ApiResponse<ProductDetail>>(`/manage-product/products/${productId}`)
  return unwrap(res)
}

export async function createManageProduct(body: CreateProductBody): Promise<ProductDetail> {
  const res = await http.post<ApiResponse<ProductDetail>>('/manage-product/products', body)
  return unwrap(res)
}

export async function updateManageProduct(productId: number, body: UpdateProductBody): Promise<ProductDetail> {
  const res = await http.put<ApiResponse<ProductDetail>>(`/manage-product/products/${productId}`, body)
  return unwrap(res)
}

export async function deleteManageProduct(productId: number): Promise<MessageRes> {
  const res = await http.delete<ApiResponse<MessageRes>>(`/manage-product/products/${productId}`)
  return unwrap(res)
}
