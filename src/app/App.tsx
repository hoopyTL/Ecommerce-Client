import { lazy, Suspense, type ComponentType } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'
import { AuthProvider } from '@/app/providers/AuthProvider'
import { CartDrawerProvider } from '@/app/providers/CartDrawerProvider'
import { I18nProvider } from '@/app/providers/I18nProvider'
import { ThemeProvider } from '@/app/providers/ThemeProvider'
import { useTheme } from '@/app/providers/theme-context'
import { ADMIN_ENTRY_PERMISSIONS, PERMISSIONS, SELLER_ENTRY_PERMISSIONS } from '@/lib/permissions'
import { queryClient } from '@/lib/query-client'
import { ROUTES } from '@/lib/routes'
import { AccountShell } from '@/shells/AccountShell'
import { AuthShell } from '@/shells/AuthShell'
import { StorefrontShell } from '@/shells/StorefrontShell'
import { GuestOnly } from '@/shells/guards/GuestOnly'
import { RequireAuth } from '@/shells/guards/RequireAuth'
import { RequirePermission } from '@/shells/guards/RequirePermission'
import { ErrorBoundary } from '@/ui/ErrorBoundary'
import { PageSkeleton } from '@/ui/Skeleton'

function lazyScreen<T extends Record<string, unknown>, K extends keyof T>(
  loader: () => Promise<T>,
  exportName: K,
) {
  return lazy(async () => {
    const mod = await loader()
    return { default: mod[exportName] as ComponentType }
  })
}

// Storefront & Auth Screens
const StorefrontHomeScreen = lazyScreen(() => import('@/screens/StorefrontHomeScreen'), 'StorefrontHomeScreen')
const CatalogScreen = lazyScreen(() => import('@/screens/CatalogScreen'), 'CatalogScreen')
const ProductDetailScreen = lazyScreen(() => import('@/screens/ProductDetailScreen'), 'ProductDetailScreen')
const ShopScreen = lazyScreen(() => import('@/screens/ShopScreen'), 'ShopScreen')
const CartScreen = lazyScreen(() => import('@/screens/CartScreen'), 'CartScreen')
const CheckoutScreen = lazyScreen(() => import('@/screens/CheckoutScreen'), 'CheckoutScreen')
const PaymentQrScreen = lazyScreen(() => import('@/screens/PaymentQrScreen'), 'PaymentQrScreen')
const OrdersScreen = lazyScreen(() => import('@/screens/OrdersScreen'), 'OrdersScreen')
const OrderDetailScreen = lazyScreen(() => import('@/screens/OrderDetailScreen'), 'OrderDetailScreen')
const ProfileScreen = lazyScreen(() => import('@/screens/ProfileScreen'), 'ProfileScreen')
const SecurityScreen = lazyScreen(() => import('@/screens/SecurityScreen'), 'SecurityScreen')
const LoginScreen = lazyScreen(() => import('@/screens/LoginScreen'), 'LoginScreen')
const RegisterScreen = lazyScreen(() => import('@/screens/RegisterScreen'), 'RegisterScreen')
const ForgotPasswordScreen = lazyScreen(() => import('@/screens/ForgotPasswordScreen'), 'ForgotPasswordScreen')
const OauthCallbackScreen = lazyScreen(() => import('@/screens/OauthCallbackScreen'), 'OauthCallbackScreen')
const ForbiddenScreen = lazyScreen(() => import('@/screens/ForbiddenScreen'), 'ForbiddenScreen')
const NotFoundScreen = lazyScreen(() => import('@/screens/NotFoundScreen'), 'NotFoundScreen')

// Phase 2: Seller Portal
const SellerShell = lazyScreen(() => import('@/shells/SellerShell'), 'SellerShell')
const SellerProductsScreen = lazyScreen(() => import('@/screens/seller/SellerProductsScreen'), 'SellerProductsScreen')
const SellerProductFormScreen = lazyScreen(
  () => import('@/screens/seller/SellerProductFormScreen'),
  'SellerProductFormScreen',
)
const SellerOrdersScreen = lazyScreen(() => import('@/screens/seller/SellerOrdersScreen'), 'SellerOrdersScreen')
const SellerOrderDetailScreen = lazyScreen(
  () => import('@/screens/seller/SellerOrderDetailScreen'),
  'SellerOrderDetailScreen',
)

// Phase 2: Admin Backoffice
const AdminShell = lazyScreen(() => import('@/shells/AdminShell'), 'AdminShell')
const AdminBrandsScreen = lazyScreen(() => import('@/screens/admin/AdminBrandsScreen'), 'AdminBrandsScreen')
const AdminCategoriesScreen = lazyScreen(
  () => import('@/screens/admin/AdminCategoriesScreen'),
  'AdminCategoriesScreen',
)
const AdminLanguagesScreen = lazyScreen(() => import('@/screens/admin/AdminLanguagesScreen'), 'AdminLanguagesScreen')
const AdminUsersScreen = lazyScreen(() => import('@/screens/admin/AdminUsersScreen'), 'AdminUsersScreen')
const AdminRolesScreen = lazyScreen(() => import('@/screens/admin/AdminRolesScreen'), 'AdminRolesScreen')
const AdminPermissionsScreen = lazyScreen(
  () => import('@/screens/admin/AdminPermissionsScreen'),
  'AdminPermissionsScreen',
)

function ThemedToaster() {
  const { theme } = useTheme()
  return (
    <Toaster
      position="bottom-right"
      theme={theme}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex items-center gap-2.5 rounded-full bg-ink text-bg px-4 py-3 text-[13px] font-medium shadow-[var(--shadow-overlay)]',
          title: 'text-[13px] font-medium',
          description: 'text-[12px] opacity-80',
        },
      }}
    />
  )
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <I18nProvider>
          <AuthProvider>
            <CartDrawerProvider>
              <BrowserRouter>
                <ErrorBoundary>
                  <Suspense fallback={<PageSkeleton />}>
                  <Routes>
                    {/* Buyer Storefront */}
                    <Route element={<StorefrontShell />}>
                      <Route index element={<StorefrontHomeScreen />} />
                      <Route path={ROUTES.products} element={<CatalogScreen />} />
                      <Route path="/products/:productId" element={<ProductDetailScreen />} />
                      <Route path="/shops/:shopId" element={<ShopScreen />} />
                      <Route path={ROUTES.forbidden} element={<ForbiddenScreen />} />

                      <Route element={<RequireAuth />}>
                        <Route path={ROUTES.cart} element={<CartScreen />} />
                        <Route path={ROUTES.checkout} element={<CheckoutScreen />} />
                        <Route path="/payment/:paymentId" element={<PaymentQrScreen />} />
                        <Route path="/account" element={<Navigate to={ROUTES.accountOrders} replace />} />
                        <Route element={<AccountShell />}>
                          <Route path={ROUTES.accountOrders} element={<OrdersScreen />} />
                          <Route path="/account/orders/:orderId" element={<OrderDetailScreen />} />
                          <Route path={ROUTES.accountProfile} element={<ProfileScreen />} />
                          <Route path={ROUTES.accountSecurity} element={<SecurityScreen />} />
                        </Route>
                      </Route>

                      <Route path="*" element={<NotFoundScreen />} />
                    </Route>

                    {/* Auth */}
                    <Route element={<AuthShell />}>
                      <Route element={<GuestOnly />}>
                        <Route path={ROUTES.login} element={<LoginScreen />} />
                        <Route path={ROUTES.register} element={<RegisterScreen />} />
                        <Route path={ROUTES.forgotPassword} element={<ForgotPasswordScreen />} />
                      </Route>
                      <Route path={ROUTES.oauthGoogleCallback} element={<OauthCallbackScreen />} />
                    </Route>

                    {/* Phase 2: Seller Portal */}
                    <Route element={<RequireAuth />}>
                      <Route element={<RequirePermission anyOf={SELLER_ENTRY_PERMISSIONS} />}>
                        <Route path={ROUTES.sellerRoot} element={<SellerShell />}>
                          <Route index element={<Navigate to={ROUTES.sellerProducts} replace />} />
                          <Route element={<RequirePermission {...PERMISSIONS.MANAGE_PRODUCTS_LIST} />}>
                            <Route path="products" element={<SellerProductsScreen />} />
                          </Route>
                          <Route element={<RequirePermission {...PERMISSIONS.MANAGE_PRODUCTS_CREATE} />}>
                            <Route path="products/new" element={<SellerProductFormScreen />} />
                          </Route>
                          <Route element={<RequirePermission {...PERMISSIONS.MANAGE_PRODUCTS_UPDATE} />}>
                            <Route path="products/:productId/edit" element={<SellerProductFormScreen />} />
                          </Route>
                          <Route element={<RequirePermission {...PERMISSIONS.MANAGE_ORDERS_LIST} />}>
                            <Route path="orders" element={<SellerOrdersScreen />} />
                            <Route path="orders/:orderId" element={<SellerOrderDetailScreen />} />
                          </Route>
                        </Route>
                      </Route>

                      {/* Phase 2: Admin Backoffice */}
                      <Route element={<RequirePermission anyOf={ADMIN_ENTRY_PERMISSIONS} />}>
                        <Route path={ROUTES.adminRoot} element={<AdminShell />}>
                          <Route index element={<Navigate to={ROUTES.adminBrands} replace />} />
                          <Route element={<RequirePermission {...PERMISSIONS.ADMIN_BRANDS_CREATE} />}>
                            <Route path="brands" element={<AdminBrandsScreen />} />
                          </Route>
                          <Route element={<RequirePermission {...PERMISSIONS.ADMIN_CATEGORIES_CREATE} />}>
                            <Route path="categories" element={<AdminCategoriesScreen />} />
                          </Route>
                          <Route element={<RequirePermission {...PERMISSIONS.ADMIN_LANGUAGES_LIST} />}>
                            <Route path="languages" element={<AdminLanguagesScreen />} />
                          </Route>
                          <Route element={<RequirePermission {...PERMISSIONS.ADMIN_USERS_LIST} />}>
                            <Route path="users" element={<AdminUsersScreen />} />
                          </Route>
                          <Route element={<RequirePermission {...PERMISSIONS.ADMIN_ROLES_LIST} />}>
                            <Route path="roles" element={<AdminRolesScreen />} />
                          </Route>
                          <Route element={<RequirePermission {...PERMISSIONS.ADMIN_PERMISSIONS_LIST} />}>
                            <Route path="permissions" element={<AdminPermissionsScreen />} />
                          </Route>
                        </Route>
                      </Route>
                    </Route>
                  </Routes>
                </Suspense>
                </ErrorBoundary>
              </BrowserRouter>
              <ThemedToaster />
            </CartDrawerProvider>
          </AuthProvider>
        </I18nProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
