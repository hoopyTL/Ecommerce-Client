export type OrderBy = 'price' | 'createdAt' | 'sale'

export type SortBy = 'asc' | 'desc'

export interface ProductVariant {
  value: string
  options: string[]
}

export interface ProductTranslation {
  id: number
  productId: number
  languageId: string
  name: string
  description: string
  createdById: number | null
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface BrandTranslation {
  id: number
  brandId: number
  languageId: string
  name: string
  description: string
  createdById: number | null
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Brand {
  id: number
  name: string
  logo: string
  brandTranslations: BrandTranslation[]
  createdById: number | null
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface CategoryTranslation {
  id: number
  categoryId: number
  languageId: string
  name: string
  description: string
  createdById: number | null
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Category {
  id: number
  name: string
  logo: string | null
  parentCategoryId: number | null
  categoryTranslations: CategoryTranslation[]
  createdById: number | null
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface CategoriesListRes {
  data: Category[]
  totalItems: number
}

export interface ProductShop {
  id: number
  name: string
  avatar: string | null
}

export interface ProductSKU {
  id: number
  value: string
  price: number
  stock: number
  image: string
  productId: number
  createdById: number
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface ProductListItem {
  id: number
  publishedAt: string | null
  name: string
  basePrice: number
  virtualPrice: number
  brandId: number
  images: string[]
  variants: ProductVariant[]
  productTranslations: ProductTranslation[]
  createdById: number
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface ProductDetail extends ProductListItem {
  skus: ProductSKU[]
  brand: Brand
  categories: Category[]
  createdBy: ProductShop
}

export interface ProductsQuery {
  page?: number
  limit?: number
  name?: string
  brandIds?: number[]
  categories?: number[]
  minPrice?: number
  maxPrice?: number
  createdById?: number
  orderBy?: OrderBy
  sortBy?: SortBy
}
