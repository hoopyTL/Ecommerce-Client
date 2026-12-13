import { useMemo } from 'react'
import { FolderTree, Globe, KeyRound, ShieldCheck, Tag, Users } from 'lucide-react'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import { hasPermission, PERMISSIONS } from '@/lib/permissions'
import { ROUTES } from '@/lib/routes'
import { PortalShell, type PortalNavItem } from './PortalShell'

export function AdminShell() {
  const { user } = useAuth()
  const { t } = useI18n()

  const navItems = useMemo<PortalNavItem[]>(() => {
    const items: PortalNavItem[] = []
    if (hasPermission(user, PERMISSIONS.ADMIN_BRANDS_CREATE)) {
      items.push({
        to: ROUTES.adminBrands,
        label: t.adminBrandsTitle,
        icon: <Tag className="size-4" />,
      })
    }
    if (hasPermission(user, PERMISSIONS.ADMIN_CATEGORIES_CREATE)) {
      items.push({
        to: ROUTES.adminCategories,
        label: t.adminCategoriesTitle,
        icon: <FolderTree className="size-4" />,
      })
    }
    if (hasPermission(user, PERMISSIONS.ADMIN_LANGUAGES_LIST)) {
      items.push({
        to: ROUTES.adminLanguages,
        label: t.adminLanguagesTitle,
        icon: <Globe className="size-4" />,
      })
    }
    if (hasPermission(user, PERMISSIONS.ADMIN_USERS_LIST)) {
      items.push({
        to: ROUTES.adminUsers,
        label: t.adminUsersTitle,
        icon: <Users className="size-4" />,
      })
    }
    if (hasPermission(user, PERMISSIONS.ADMIN_ROLES_LIST)) {
      items.push({
        to: ROUTES.adminRoles,
        label: t.adminRolesTitle,
        icon: <ShieldCheck className="size-4" />,
      })
    }
    if (hasPermission(user, PERMISSIONS.ADMIN_PERMISSIONS_LIST)) {
      items.push({
        to: ROUTES.adminPermissions,
        label: t.adminPermissionsTitle,
        icon: <KeyRound className="size-4" />,
      })
    }
    return items
  }, [user, t])

  return <PortalShell portalKind="admin" portalTitle={t.portalAdmin} navItems={navItems} />
}
