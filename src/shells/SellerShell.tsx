import { useMemo } from 'react'
import { Package, ShoppingBag } from 'lucide-react'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import { hasPermission, PERMISSIONS } from '@/lib/permissions'
import { ROUTES } from '@/lib/routes'
import { PortalShell, type PortalNavItem } from './PortalShell'

export function SellerShell() {
  const { user } = useAuth()
  const { t } = useI18n()

  const navItems = useMemo<PortalNavItem[]>(() => {
    const items: PortalNavItem[] = []
    if (hasPermission(user, PERMISSIONS.MANAGE_PRODUCTS_LIST)) {
      items.push({
        to: ROUTES.sellerProducts,
        label: t.sellerProductsTitle,
        icon: <Package className="size-4" />,
        end: false,
      })
    }
    if (hasPermission(user, PERMISSIONS.MANAGE_ORDERS_LIST)) {
      items.push({
        to: ROUTES.sellerOrders,
        label: t.sellerOrdersTitle,
        icon: <ShoppingBag className="size-4" />,
        end: false,
      })
    }
    return items
  }, [user, t])

  return <PortalShell portalKind="seller" portalTitle={t.portalSeller} navItems={navItems} />
}
