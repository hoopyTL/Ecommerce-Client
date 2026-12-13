import type { UserStatus } from './auth.contract'

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS' | 'HEAD'

// Brands
export interface CreateBrandBody {
  name: string
  logo: string
}
export type UpdateBrandBody = CreateBrandBody

export interface CreateBrandTranslationBody {
  brandId: number
  languageId: string
  name: string
  description: string
}
export type UpdateBrandTranslationBody = CreateBrandTranslationBody

// Categories
export interface CreateCategoryBody {
  name: string
  logo?: string | null
  parentCategoryId?: number | null
}
export type UpdateCategoryBody = CreateCategoryBody

export interface CreateCategoryTranslationBody {
  categoryId: number
  languageId: string
  name: string
  description: string
}
export type UpdateCategoryTranslationBody = CreateCategoryTranslationBody

// Languages
export interface Language {
  id: string
  name: string
  createdById: number | null
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface LanguagesListRes {
  data: Language[]
  totalItems: number
}

export interface CreateLanguageBody {
  id: string
  name: string
}

export interface UpdateLanguageBody {
  name: string
}

// Users
export interface AdminUserListItem {
  id: number
  email: string
  name: string
  phoneNumber: string
  avatar: string | null
  status: UserStatus
  roleId: number
  role: {
    id: number
    name: string
  }
  createdById: number | null
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface CreateUserBody {
  email: string
  name: string
  phoneNumber: string
  avatar: string | null
  status: UserStatus
  password: string
  roleId: number
}

export interface UpdateUserBody {
  email: string
  name: string
  phoneNumber: string
  avatar: string | null
  status: UserStatus
  password?: string
  roleId: number
}

// Permissions & Roles
export interface Permission {
  id: number
  name: string
  description: string
  path: string
  method: HttpMethod
  module: string
  createdById: number | null
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface CreatePermissionBody {
  name: string
  path: string
  method: HttpMethod
  module?: string
  description?: string
}

export type UpdatePermissionBody = CreatePermissionBody

export interface Role {
  id: number
  name: string
  description: string
  isActive: boolean
  createdById: number | null
  updatedById: number | null
  deletedById: number | null
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface RoleDetail extends Role {
  permissions: Permission[]
}

export interface CreateRoleBody {
  name: string
  description?: string
  isActive?: boolean
}

export interface UpdateRoleBody {
  name: string
  description?: string
  isActive?: boolean
  permissionIds: number[]
}
