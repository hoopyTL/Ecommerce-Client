import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Plus, Search, ShieldCheck, Trash2 } from 'lucide-react'
import { useI18n } from '@/app/providers/i18n-context'
import type { Permission, Role } from '@/contracts/admin.contract'
import { getPermissions } from '@/features/admin/admin.api'
import {
  useAdminRoleDetail,
  useAdminRoleMutations,
  useAdminRoles,
} from '@/features/admin/useAdminUsersRbac'
import { cn } from '@/lib/cn'
import { Button } from '@/ui/Button'
import { Checkbox } from '@/ui/Checkbox'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { Dialog } from '@/ui/Dialog'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { Input } from '@/ui/Input'
import { PageSkeleton, TableSkeleton } from '@/ui/Skeleton'
import { Switch } from '@/ui/Switch'
import { Textarea } from '@/ui/Textarea'

async function fetchAllPermissions(): Promise<Permission[]> {
  const first = await getPermissions(1, 100)
  const items = [...first.data]
  if (first.totalPages > 1) {
    const rest = await Promise.all(
      Array.from({ length: first.totalPages - 1 }, (_, i) => getPermissions(i + 2, 100)),
    )
    rest.forEach((pageRes) => items.push(...pageRes.data))
  }
  return items
}

const BASE_ROLE_NAMES = new Set(['ADMIN', 'SELLER', 'CLIENT'])

export function AdminRolesScreen() {
  const { t } = useI18n()
  const rolesQuery = useAdminRoles(1, 50)
  const allPermissionsQuery = useQuery({
    queryKey: ['admin-permissions', 'all'],
    queryFn: fetchAllPermissions,
    staleTime: 2 * 60_000,
  })
  const mutations = useAdminRoleMutations()

  const roles = useMemo(() => rolesQuery.data?.data ?? [], [rolesQuery.data])
  const allPermissions = useMemo(() => allPermissionsQuery.data ?? [], [allPermissionsQuery.data])

  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null)
  const effectiveRoleId = selectedRoleId ?? roles[0]?.id ?? null

  const roleDetailQuery = useAdminRoleDetail(effectiveRoleId)

  const [editName, setEditName] = useState('')
  const [editDesc, setEditDesc] = useState('')
  const [editActive, setEditActive] = useState(true)
  const [selectedPermIds, setSelectedPermIds] = useState<Set<number>>(() => new Set())
  const [permSearch, setPermSearch] = useState('')

  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newActive, setNewActive] = useState(true)
  const [deletingRole, setDeletingRole] = useState<Role | null>(null)

  useEffect(() => {
    const detail = roleDetailQuery.data
    if (!detail) {
      return
    }
    setEditName(detail.name)
    setEditDesc(detail.description)
    setEditActive(detail.isActive)
    setSelectedPermIds(new Set(detail.permissions.map((p) => p.id)))
  }, [roleDetailQuery.data])

  const groupedPermissions = useMemo(() => {
    const q = permSearch.trim().toLowerCase()
    const map = new Map<string, Permission[]>()

    allPermissions.forEach((perm) => {
      if (
        q &&
        !perm.path.toLowerCase().includes(q) &&
        !perm.name.toLowerCase().includes(q) &&
        !perm.module.toLowerCase().includes(q) &&
        !perm.method.toLowerCase().includes(q)
      ) {
        return
      }
      const mod = perm.module || 'OTHER'
      const list = map.get(mod) ?? []
      list.push(perm)
      map.set(mod, list)
    })

    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b))
  }, [allPermissions, permSearch])

  const togglePermission = (id: number) => {
    setSelectedPermIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }

  const toggleModuleGroup = (perms: Permission[], allChecked: boolean) => {
    setSelectedPermIds((prev) => {
      const next = new Set(prev)
      perms.forEach((p) => {
        if (allChecked) {
          next.delete(p.id)
        } else {
          next.add(p.id)
        }
      })
      return next
    })
  }

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!effectiveRoleId || !editName.trim()) {
      return
    }
    try {
      await mutations.updateMutation.mutateAsync({
        id: effectiveRoleId,
        body: {
          name: editName.trim(),
          description: editDesc.trim(),
          isActive: editActive,
          permissionIds: Array.from(selectedPermIds),
        },
      })
    } catch {
      // Handled by hook
    }
  }

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) {
      return
    }
    try {
      const created = await mutations.createMutation.mutateAsync({
        name: newName.trim(),
        description: newDesc.trim(),
        isActive: newActive,
      })
      setSelectedRoleId(created.id)
      setCreateOpen(false)
      setNewName('')
      setNewDesc('')
      setNewActive(true)
    } catch {
      // Handled by hook
    }
  }

  const selectedRole = roleDetailQuery.data
  const isBaseRole = Boolean(selectedRole && BASE_ROLE_NAMES.has(selectedRole.name.toUpperCase()))

  return (
    <div className="animate-page-enter flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.adminRolesTitle}</h1>
          <p className="m-0 mt-1 text-[14px] text-ink-muted">{t.adminRolesSub}</p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" aria-hidden="true" />
          <span>{t.actionCreate}</span>
        </Button>
      </div>

      <Gate
        isLoading={rolesQuery.isLoading}
        isError={rolesQuery.isError}
        error={rolesQuery.error}
        isEmpty={roles.length === 0}
        onRetry={() => void rolesQuery.refetch()}
        skeleton={<TableSkeleton rows={5} />}
        emptyState={<EmptyState title={t.adminEmptyTitle} description={t.adminEmptyDesc} />}
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr] items-start">
          {/* Role List Column */}
          <div className="flex flex-col divide-y divide-border border-y border-border">
            {roles.map((role) => {
              const active = role.id === effectiveRoleId
              const base = BASE_ROLE_NAMES.has(role.name.toUpperCase())
              return (
                <div
                  key={role.id}
                  className={cn(
                    'flex items-center justify-between gap-2 py-3 px-2.5 transition-colors duration-150',
                    active ? 'bg-surface' : 'hover:bg-surface/50',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedRoleId(role.id)}
                    className="flex min-w-0 flex-1 flex-col text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2 font-mono text-[13.5px] font-semibold uppercase text-ink">
                      <ShieldCheck className="size-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
                      <span className="truncate">{role.name}</span>
                    </span>
                    <span className="mt-0.5 text-[12px] text-ink-muted">
                      {role.isActive ? t.statusActive : t.statusInactive}
                    </span>
                  </button>

                  {!base && (
                    <Button variant="row-danger" onClick={() => setDeletingRole(role)}>
                      <Trash2 className="size-3.5" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              )
            })}
          </div>

          {/* Role Detail + RBAC Matrix Column */}
          <div className="min-w-0">
            <Gate
              isLoading={roleDetailQuery.isLoading || allPermissionsQuery.isLoading}
              isError={roleDetailQuery.isError || allPermissionsQuery.isError}
              error={roleDetailQuery.error ?? allPermissionsQuery.error}
              onRetry={() => {
                void roleDetailQuery.refetch()
                void allPermissionsQuery.refetch()
              }}
              skeleton={<PageSkeleton />}
            >
              {selectedRole && (
                <form onSubmit={(e) => void handleSaveRole(e)} className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Input
                      label={t.adminRoleNameLabel}
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      disabled={isBaseRole}
                      required
                    />
                    <div className="flex items-end pb-2">
                      <Switch
                        checked={editActive}
                        onCheckedChange={setEditActive}
                        label={t.adminRoleActiveLabel}
                        disabled={isBaseRole}
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Textarea
                        label={t.adminRoleDescLabel}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        rows={2}
                      />
                    </div>
                  </div>

                  {/* RBAC Matrix */}
                  <div className="flex flex-col gap-4 border-t border-border pt-6">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        <h2 className="m-0 text-[16px] font-semibold text-ink">
                          {t.adminRoleMatrixHeading}
                        </h2>
                        <span className="font-mono text-[12.5px] text-ink-muted">
                          ({selectedPermIds.size} / {allPermissions.length})
                        </span>
                      </div>

                      <div className="relative w-full sm:w-[280px]">
                        <Search
                          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={permSearch}
                          onChange={(e) => setPermSearch(e.target.value)}
                          placeholder={t.adminSearchPermissions}
                          aria-label={t.adminSearchPermissions}
                          className="h-[38px] w-full rounded-full border border-border-strong bg-bg pl-9 pr-3 text-[13px] text-ink placeholder:text-ink-muted focus:border-ink focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-4">
                      {groupedPermissions.map(([moduleName, perms]) => {
                        const checkedCount = perms.filter((p) => selectedPermIds.has(p.id)).length
                        const allChecked = checkedCount === perms.length && perms.length > 0
                        const someChecked = checkedCount > 0 && !allChecked

                        return (
                          <section
                            key={moduleName}
                            className="rounded-[var(--radius-md)] border border-border p-4"
                          >
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
                              <span className="font-mono text-[12.5px] font-semibold uppercase tracking-[0.04em] text-ink">
                                {moduleName} ({checkedCount}/{perms.length})
                              </span>
                              <Checkbox
                                checked={allChecked ? true : someChecked ? 'indeterminate' : false}
                                onCheckedChange={() => toggleModuleGroup(perms, allChecked)}
                                label={t.adminRoleSelectAllModule}
                              />
                            </div>

                            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                              {perms.map((perm) => (
                                <div
                                  key={perm.id}
                                  className="flex items-start gap-2.5 rounded-[var(--radius-sm)] py-1"
                                >
                                  <Checkbox
                                    checked={selectedPermIds.has(perm.id)}
                                    onCheckedChange={() => togglePermission(perm.id)}
                                    aria-label={`${perm.method} ${perm.path}`}
                                  />
                                  <button
                                    type="button"
                                    onClick={() => togglePermission(perm.id)}
                                    className="flex min-w-0 flex-1 flex-col text-left cursor-pointer"
                                  >
                                    <span className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-mono text-[11px] font-semibold uppercase border border-border-strong rounded-[var(--radius-xs)] px-1 py-0.5 text-ink">
                                        {perm.method}
                                      </span>
                                      <span className="break-all font-mono text-[12.5px] text-ink">
                                        {perm.path}
                                      </span>
                                    </span>
                                    {perm.description && (
                                      <span className="mt-0.5 text-[12px] text-ink-muted">
                                        {perm.description}
                                      </span>
                                    )}
                                  </button>
                                </div>
                              ))}
                            </div>
                          </section>
                        )
                      })}
                    </div>
                  </div>

                  <div className="sticky bottom-4 flex justify-end border-t border-border bg-bg/95 py-4 backdrop-blur-xs">
                    <Button type="submit" isLoading={mutations.updateMutation.isPending}>
                      {t.actionSave}
                    </Button>
                  </div>
                </form>
              )}
            </Gate>
          </div>
        </div>
      </Gate>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} title={t.adminRolesTitle}>
        <form onSubmit={(e) => void handleCreateRole(e)} className="flex flex-col gap-4">
          <Input
            label={t.adminRoleNameLabel}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="MODERATOR"
            required
          />
          <Textarea
            label={t.adminRoleDescLabel}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            rows={3}
          />
          <Switch checked={newActive} onCheckedChange={setNewActive} label={t.adminRoleActiveLabel} />
          <div className="mt-2 flex items-center justify-end gap-2.5">
            <Button variant="secondary" size="sm" onClick={() => setCreateOpen(false)}>
              {t.actionCancel}
            </Button>
            <Button type="submit" size="sm" isLoading={mutations.createMutation.isPending}>
              {t.actionSave}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deletingRole)}
        onClose={() => setDeletingRole(null)}
        onConfirm={() => {
          if (!deletingRole) {
            return
          }
          const id = deletingRole.id
          setDeletingRole(null)
          if (effectiveRoleId === id) {
            setSelectedRoleId(null)
          }
          mutations.deleteMutation.mutate(id)
        }}
        title={t.confirmDeleteTitle}
        description={t.confirmDeleteDesc}
        confirmLabel={t.actionConfirmDelete}
        cancelLabel={t.actionCancel}
      />
    </div>
  )
}
