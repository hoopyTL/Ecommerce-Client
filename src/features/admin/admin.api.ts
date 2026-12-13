import type {
  AdminUserListItem,
  CreateBrandBody,
  CreateBrandTranslationBody,
  CreateCategoryBody,
  CreateCategoryTranslationBody,
  CreateLanguageBody,
  CreatePermissionBody,
  CreateRoleBody,
  CreateUserBody,
  Language,
  LanguagesListRes,
  Permission,
  Role,
  RoleDetail,
  UpdateBrandBody,
  UpdateBrandTranslationBody,
  UpdateCategoryBody,
  UpdateCategoryTranslationBody,
  UpdateLanguageBody,
  UpdatePermissionBody,
  UpdateRoleBody,
  UpdateUserBody,
} from '@/contracts/admin.contract'
import type { UserProfile } from '@/contracts/auth.contract'
import type { Brand, BrandTranslation, Category, CategoryTranslation } from '@/contracts/catalog.contract'
import type { ApiResponse, MessageRes, PaginatedResponse } from '@/contracts/common.contract'
import { http, unwrap } from '@/lib/api'

// Brands & Translations
export async function createBrand(body: CreateBrandBody): Promise<Brand> {
  const res = await http.post<ApiResponse<Brand>>('/brands', body)
  return unwrap(res)
}

export async function updateBrand(brandId: number, body: UpdateBrandBody): Promise<Brand> {
  const res = await http.put<ApiResponse<Brand>>(`/brands/${brandId}`, body)
  return unwrap(res)
}

export async function deleteBrand(brandId: number): Promise<MessageRes> {
  const res = await http.delete<ApiResponse<MessageRes>>(`/brands/${brandId}`)
  return unwrap(res)
}

export async function createBrandTranslation(body: CreateBrandTranslationBody): Promise<BrandTranslation> {
  const res = await http.post<ApiResponse<BrandTranslation>>('/brand-translations', body)
  return unwrap(res)
}

export async function updateBrandTranslation(
  id: number,
  body: UpdateBrandTranslationBody,
): Promise<BrandTranslation> {
  const res = await http.put<ApiResponse<BrandTranslation>>(`/brand-translations/${id}`, body)
  return unwrap(res)
}

export async function deleteBrandTranslation(id: number): Promise<MessageRes> {
  const res = await http.delete<ApiResponse<MessageRes>>(`/brand-translations/${id}`)
  return unwrap(res)
}

// Categories & Translations
export async function createCategory(body: CreateCategoryBody): Promise<Category> {
  const res = await http.post<ApiResponse<Category>>('/categories', body)
  return unwrap(res)
}

export async function updateCategory(categoryId: number, body: UpdateCategoryBody): Promise<Category> {
  const res = await http.put<ApiResponse<Category>>(`/categories/${categoryId}`, body)
  return unwrap(res)
}

export async function deleteCategory(categoryId: number): Promise<MessageRes> {
  const res = await http.delete<ApiResponse<MessageRes>>(`/categories/${categoryId}`)
  return unwrap(res)
}

export async function createCategoryTranslation(
  body: CreateCategoryTranslationBody,
): Promise<CategoryTranslation> {
  const res = await http.post<ApiResponse<CategoryTranslation>>('/category-translations', body)
  return unwrap(res)
}

export async function updateCategoryTranslation(
  id: number,
  body: UpdateCategoryTranslationBody,
): Promise<CategoryTranslation> {
  const res = await http.put<ApiResponse<CategoryTranslation>>(`/category-translations/${id}`, body)
  return unwrap(res)
}

export async function deleteCategoryTranslation(id: number): Promise<MessageRes> {
  const res = await http.delete<ApiResponse<MessageRes>>(`/category-translations/${id}`)
  return unwrap(res)
}

// Languages
export async function getLanguages(): Promise<LanguagesListRes> {
  const res = await http.get<ApiResponse<LanguagesListRes>>('/languages')
  return unwrap(res)
}

export async function createLanguage(body: CreateLanguageBody): Promise<Language> {
  const res = await http.post<ApiResponse<Language>>('/languages', body)
  return unwrap(res)
}

export async function updateLanguage(languageId: string, body: UpdateLanguageBody): Promise<Language> {
  const res = await http.put<ApiResponse<Language>>(`/languages/${languageId}`, body)
  return unwrap(res)
}

export async function deleteLanguage(languageId: string): Promise<MessageRes> {
  const res = await http.delete<ApiResponse<MessageRes>>(`/languages/${languageId}`)
  return unwrap(res)
}

// Users
export async function getAdminUsers(page = 1, limit = 15): Promise<PaginatedResponse<AdminUserListItem>> {
  const res = await http.get<ApiResponse<PaginatedResponse<AdminUserListItem>>>('/users', {
    params: { page, limit },
  })
  return unwrap(res)
}

export async function getAdminUserDetail(userId: number): Promise<UserProfile> {
  const res = await http.get<ApiResponse<UserProfile>>(`/users/${userId}`)
  return unwrap(res)
}

export async function createAdminUser(body: CreateUserBody): Promise<AdminUserListItem> {
  const res = await http.post<ApiResponse<AdminUserListItem>>('/users', body)
  return unwrap(res)
}

export async function updateAdminUser(userId: number, body: UpdateUserBody): Promise<AdminUserListItem> {
  const res = await http.put<ApiResponse<AdminUserListItem>>(`/users/${userId}`, body)
  return unwrap(res)
}

export async function deleteAdminUser(userId: number): Promise<MessageRes> {
  const res = await http.delete<ApiResponse<MessageRes>>(`/users/${userId}`)
  return unwrap(res)
}

// Roles
export async function getRoles(page = 1, limit = 50): Promise<PaginatedResponse<Role>> {
  const res = await http.get<ApiResponse<PaginatedResponse<Role>>>('/roles', {
    params: { page, limit },
  })
  return unwrap(res)
}

export async function getRoleDetail(roleId: number): Promise<RoleDetail> {
  const res = await http.get<ApiResponse<RoleDetail>>(`/roles/${roleId}`)
  return unwrap(res)
}

export async function createRole(body: CreateRoleBody): Promise<RoleDetail> {
  const res = await http.post<ApiResponse<RoleDetail>>('/roles', body)
  return unwrap(res)
}

export async function updateRole(roleId: number, body: UpdateRoleBody): Promise<RoleDetail> {
  const res = await http.put<ApiResponse<RoleDetail>>(`/roles/${roleId}`, body)
  return unwrap(res)
}

export async function deleteRole(roleId: number): Promise<MessageRes> {
  const res = await http.delete<ApiResponse<MessageRes>>(`/roles/${roleId}`)
  return unwrap(res)
}

// Permissions
export async function getPermissions(page = 1, limit = 100): Promise<PaginatedResponse<Permission>> {
  const res = await http.get<ApiResponse<PaginatedResponse<Permission>>>('/permissions', {
    params: { page, limit },
  })
  return unwrap(res)
}

export async function createPermission(body: CreatePermissionBody): Promise<Permission> {
  const res = await http.post<ApiResponse<Permission>>('/permissions', body)
  return unwrap(res)
}

export async function updatePermission(permissionId: number, body: UpdatePermissionBody): Promise<Permission> {
  const res = await http.put<ApiResponse<Permission>>(`/permissions/${permissionId}`, body)
  return unwrap(res)
}

export async function deletePermission(permissionId: number): Promise<MessageRes> {
  const res = await http.delete<ApiResponse<MessageRes>>(`/permissions/${permissionId}`)
  return unwrap(res)
}
