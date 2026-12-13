import type { UserProfile } from '@/contracts/auth.contract'

export interface PermissionCheck {
  path: string
  method: string
}

export const PERMISSIONS = {
  // Buyer Cart
  CART_LIST: { path: '/api/v1/cart', method: 'GET' },

  // Seller & Manage Product
  MANAGE_PRODUCTS_LIST: { path: '/api/v1/manage-product/products', method: 'GET' },
  MANAGE_PRODUCTS_DETAIL: { path: '/api/v1/manage-product/products/:productId', method: 'GET' },
  MANAGE_PRODUCTS_CREATE: { path: '/api/v1/manage-product/products', method: 'POST' },
  MANAGE_PRODUCTS_UPDATE: { path: '/api/v1/manage-product/products/:productId', method: 'PUT' },
  MANAGE_PRODUCTS_DELETE: { path: '/api/v1/manage-product/products/:productId', method: 'DELETE' },
  PRODUCT_TRANSLATIONS_CREATE: { path: '/api/v1/product-translations', method: 'POST' },
  PRODUCT_TRANSLATIONS_UPDATE: { path: '/api/v1/product-translations/:productTranslationId', method: 'PUT' },
  PRODUCT_TRANSLATIONS_DELETE: { path: '/api/v1/product-translations/:productTranslationId', method: 'DELETE' },

  // Seller & Admin Manage Orders
  MANAGE_ORDERS_LIST: { path: '/api/v1/manage-orders', method: 'GET' },
  MANAGE_ORDERS_DETAIL: { path: '/api/v1/manage-orders/:orderId', method: 'GET' },
  MANAGE_ORDERS_UPDATE_STATUS: { path: '/api/v1/manage-orders/:orderId/status', method: 'PATCH' },

  // Admin Catalog, Languages, Users, RBAC
  ADMIN_BRANDS_CREATE: { path: '/api/v1/brands', method: 'POST' },
  ADMIN_BRANDS_UPDATE: { path: '/api/v1/brands/:brandId', method: 'PUT' },
  ADMIN_BRANDS_DELETE: { path: '/api/v1/brands/:brandId', method: 'DELETE' },
  ADMIN_BRAND_TRANSLATIONS_CREATE: { path: '/api/v1/brand-translations', method: 'POST' },
  ADMIN_CATEGORIES_CREATE: { path: '/api/v1/categories', method: 'POST' },
  ADMIN_CATEGORIES_UPDATE: { path: '/api/v1/categories/:categoryId', method: 'PUT' },
  ADMIN_CATEGORIES_DELETE: { path: '/api/v1/categories/:categoryId', method: 'DELETE' },
  ADMIN_CATEGORY_TRANSLATIONS_CREATE: { path: '/api/v1/category-translations', method: 'POST' },
  ADMIN_LANGUAGES_LIST: { path: '/api/v1/languages', method: 'GET' },
  ADMIN_LANGUAGES_CREATE: { path: '/api/v1/languages', method: 'POST' },
  ADMIN_USERS_LIST: { path: '/api/v1/users', method: 'GET' },
  ADMIN_USERS_CREATE: { path: '/api/v1/users', method: 'POST' },
  ADMIN_ROLES_LIST: { path: '/api/v1/roles', method: 'GET' },
  ADMIN_ROLES_CREATE: { path: '/api/v1/roles', method: 'POST' },
  ADMIN_PERMISSIONS_LIST: { path: '/api/v1/permissions', method: 'GET' },
  ADMIN_PERMISSIONS_CREATE: { path: '/api/v1/permissions', method: 'POST' },
} as const satisfies Record<string, PermissionCheck>

export const SELLER_ENTRY_PERMISSIONS: PermissionCheck[] = [
  PERMISSIONS.MANAGE_PRODUCTS_LIST,
  PERMISSIONS.MANAGE_ORDERS_LIST,
]

export const ADMIN_ENTRY_PERMISSIONS: PermissionCheck[] = [
  PERMISSIONS.ADMIN_BRANDS_CREATE,
  PERMISSIONS.ADMIN_CATEGORIES_CREATE,
  PERMISSIONS.ADMIN_LANGUAGES_LIST,
  PERMISSIONS.ADMIN_USERS_LIST,
  PERMISSIONS.ADMIN_ROLES_LIST,
  PERMISSIONS.ADMIN_PERMISSIONS_LIST,
]

function normalizePermissionPath(raw: string): string {
  const trimmed = raw.trim()
  if (trimmed.length <= 1) {
    return trimmed
  }
  return trimmed.replace(/\/+$/, '')
}

export function hasPermission(user: UserProfile | null | undefined, check: PermissionCheck): boolean {
  if (!user?.role?.permissions?.length) {
    return false
  }
  const targetMethod = check.method.toUpperCase()
  const targetPath = normalizePermissionPath(check.path)
  const targetWithoutPrefix = targetPath.startsWith('/api/v1/') ? targetPath.slice('/api/v1'.length) : targetPath

  return user.role.permissions.some((perm) => {
    if (perm.method.toUpperCase() !== targetMethod) {
      return false
    }
    const permPath = normalizePermissionPath(perm.path)
    return permPath === targetPath || permPath === targetWithoutPrefix
  })
}

export function hasAnyPermission(user: UserProfile | null | undefined, checks: PermissionCheck[]): boolean {
  return checks.some((check) => hasPermission(user, check))
}

export function isAdminUser(user: UserProfile | null | undefined): boolean {
  return user?.role?.name?.toUpperCase() === 'ADMIN'
}

export function canAccessSellerPortal(user: UserProfile | null | undefined): boolean {
  return hasAnyPermission(user, SELLER_ENTRY_PERMISSIONS)
}

export function canAccessAdminPortal(user: UserProfile | null | undefined): boolean {
  return hasAnyPermission(user, ADMIN_ENTRY_PERMISSIONS)
}
