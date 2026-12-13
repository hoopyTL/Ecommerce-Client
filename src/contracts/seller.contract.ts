import type { OrderBy, ProductVariant, SortBy } from './catalog.contract'
import type { OrderStatus } from './order.contract'

export interface ManageProductsQuery {
  page?: number
  limit?: number
  name?: string
  brandIds?: number[]
  categories?: number[]
  minPrice?: number
  maxPrice?: number
  createdById?: number
  isPublic?: boolean
  orderBy?: OrderBy
  sortBy?: SortBy
}

export interface UpsertSkuBody {
  value: string
  price: number
  stock: number
  image: string
}

export interface CreateProductBody {
  name: string
  publishedAt?: string | null
  basePrice: number
  virtualPrice: number
  brandId: number
  images: string[]
  categories: number[]
  variants: ProductVariant[]
  skus: UpsertSkuBody[]
}

export type UpdateProductBody = CreateProductBody

export interface CreateProductTranslationBody {
  productId: number
  languageId: string
  name: string
  description: string
}

export type UpdateProductTranslationBody = CreateProductTranslationBody

export interface ManageOrdersQuery {
  page?: number
  limit?: number
  status?: OrderStatus
  shopId?: number
  userId?: number
}

export interface UpdateOrderStatusBody {
  status: OrderStatus
}
