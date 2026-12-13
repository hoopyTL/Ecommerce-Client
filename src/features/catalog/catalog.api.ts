import type {
  Brand,
  CategoriesListRes,
  ProductDetail,
  ProductListItem,
  ProductsQuery,
} from '@/contracts/catalog.contract'
import type { ApiResponse, PaginatedResponse } from '@/contracts/common.contract'
import { http, unwrap } from '@/lib/api'

export async function getProducts(query: ProductsQuery): Promise<PaginatedResponse<ProductListItem>> {
  const res = await http.get<ApiResponse<PaginatedResponse<ProductListItem>>>('/products', {
    params: query,
  })
  return unwrap(res)
}

export async function getProductDetail(productId: number): Promise<ProductDetail> {
  const res = await http.get<ApiResponse<ProductDetail>>(`/products/${productId}`)
  return unwrap(res)
}

export async function getBrands(page = 1, limit = 100): Promise<PaginatedResponse<Brand>> {
  const res = await http.get<ApiResponse<PaginatedResponse<Brand>>>('/brands', {
    params: { page, limit },
  })
  return unwrap(res)
}

export async function getCategories(parentCategoryId?: number): Promise<CategoriesListRes> {
  const res = await http.get<ApiResponse<CategoriesListRes>>('/categories', {
    params: parentCategoryId ? { parentCategoryId } : undefined,
  })
  return unwrap(res)
}
