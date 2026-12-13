import { useMemo, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import type { AdminUserListItem } from '@/contracts/admin.contract'
import type { UserStatus } from '@/contracts/auth.contract'
import {
  useAdminRoles,
  useAdminUserMutations,
  useAdminUsers,
} from '@/features/admin/useAdminUsersRbac'
import { formatDateTime } from '@/lib/format'
import { Button } from '@/ui/Button'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { Dialog } from '@/ui/Dialog'
import { EmptyState } from '@/ui/EmptyState'
import { Gate } from '@/ui/Gate'
import { Input } from '@/ui/Input'
import { Pagination } from '@/ui/Pagination'
import { Select } from '@/ui/Select'
import { TableSkeleton } from '@/ui/Skeleton'
import { Table, TableBody, TableCell, TableContainer, TableHead, TableHeader, TableRow } from '@/ui/Table'

export function AdminUsersScreen() {
  const { user: currentUser } = useAuth()
  const { lang, t } = useI18n()
  const [page, setPage] = useState(1)

  const usersQuery = useAdminUsers(page, 15)
  const rolesQuery = useAdminRoles(1, 50)
  const mutations = useAdminUserMutations()

  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<AdminUserListItem | null>(null)
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<UserStatus>('ACTIVE')
  const [roleId, setRoleId] = useState('')
  const [deletingTarget, setDeletingTarget] = useState<AdminUserListItem | null>(null)

  const users = usersQuery.data?.data ?? []
  const totalPages = usersQuery.data?.totalPages ?? 1

  const roleOptions = useMemo(
    () =>
      (rolesQuery.data?.data ?? []).map((role) => ({
        value: String(role.id),
        label: role.name,
      })),
    [rolesQuery.data],
  )

  const statusOptions = [
    { value: 'ACTIVE', label: t.statusActive },
    { value: 'INACTIVE', label: t.statusInactive },
    { value: 'BLOCKED', label: t.statusBlocked },
  ]

  const getStatusLabel = (st: UserStatus): string => {
    if (st === 'ACTIVE') return t.statusActive
    if (st === 'INACTIVE') return t.statusInactive
    return t.statusBlocked
  }

  const openCreate = () => {
    setEditing(null)
    setEmail('')
    setName('')
    setPhoneNumber('')
    setPassword('')
    setStatus('ACTIVE')
    setRoleId(roleOptions[0]?.value ?? '')
    setFormOpen(true)
  }

  const openEdit = (target: AdminUserListItem) => {
    setEditing(target)
    setEmail(target.email)
    setName(target.name)
    setPhoneNumber(target.phoneNumber || '')
    setPassword('')
    setStatus(target.status)
    setRoleId(String(target.roleId))
    setFormOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const parsedRoleId = Number(roleId)
    if (!email.trim() || !name.trim() || !Number.isInteger(parsedRoleId) || parsedRoleId <= 0) {
      return
    }
    try {
      if (editing) {
        await mutations.updateMutation.mutateAsync({
          id: editing.id,
          body: {
            email: email.trim(),
            name: name.trim(),
            phoneNumber: phoneNumber.trim(),
            avatar: editing.avatar,
            status,
            roleId: parsedRoleId,
            ...(password.trim() ? { password: password.trim() } : {}),
          },
        })
      } else {
        await mutations.createMutation.mutateAsync({
          email: email.trim(),
          name: name.trim(),
          phoneNumber: phoneNumber.trim(),
          avatar: null,
          status,
          password: password.trim(),
          roleId: parsedRoleId,
        })
      }
      setFormOpen(false)
    } catch {
      // Handled by hook
    }
  }

  return (
    <div className="animate-page-enter flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.adminUsersTitle}</h1>
          <p className="m-0 mt-1 text-[14px] text-ink-muted">{t.adminUsersSub}</p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus className="size-4" aria-hidden="true" />
          <span>{t.actionCreate}</span>
        </Button>
      </div>

      <Gate
        isLoading={usersQuery.isLoading}
        isError={usersQuery.isError}
        error={usersQuery.error}
        isEmpty={users.length === 0}
        onRetry={() => void usersQuery.refetch()}
        skeleton={<TableSkeleton rows={6} />}
        emptyState={
          <EmptyState
            title={t.adminEmptyTitle}
            description={t.adminEmptyDesc}
            action={
              <Button size="sm" onClick={openCreate}>
                {t.actionCreate}
              </Button>
            }
          />
        }
      >
        <TableContainer>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>{t.fullNameLabel}</TableHead>
                <TableHead>{t.adminUserRoleLabel}</TableHead>
                <TableHead>{t.adminUserStatusLabel}</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">{t.actionEdit}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((item) => {
                const isSelf = currentUser?.id === item.id
                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-[12.5px] text-ink-muted">#{item.id}</TableCell>
                    <TableCell>
                      <div className="font-semibold text-ink">{item.name}</div>
                      <div className="text-[12.5px] text-ink-muted">{item.email}</div>
                    </TableCell>
                    <TableCell className="font-mono text-[12.5px] font-semibold uppercase text-ink">
                      {item.role.name}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <span
                        className={
                          item.status === 'BLOCKED'
                            ? 'text-[13.5px] font-medium text-status-cancelled'
                            : item.status === 'ACTIVE'
                              ? 'text-[13.5px] font-semibold text-ink'
                              : 'text-[13.5px] font-medium text-ink-muted'
                        }
                      >
                        {getStatusLabel(item.status)}
                      </span>
                    </TableCell>
                    <TableCell className="text-[12.5px] text-ink-muted whitespace-nowrap">
                      {formatDateTime(item.createdAt, lang)}
                    </TableCell>
                    <TableCell className="text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button variant="ghost" size="sm" disabled={isSelf} onClick={() => openEdit(item)}>
                          <Pencil className="size-3.5" aria-hidden="true" />
                          <span>{t.actionEdit}</span>
                        </Button>
                        <Button
                          variant="row-danger"
                          disabled={isSelf}
                          onClick={() => setDeletingTarget(item)}
                        >
                          <Trash2 className="size-3.5" aria-hidden="true" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </TableContainer>

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </Gate>

      <Dialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `${t.actionEdit}: ${editing.email}` : t.adminUsersTitle}
      >
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <Input
            label={t.emailLabel}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label={t.fullNameLabel}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label={t.phoneLabel}
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            minLength={9}
            maxLength={15}
            required
          />
          <Input
            label={t.passwordLabel}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            hint={editing ? t.adminUserPasswordHint : undefined}
            minLength={editing ? undefined : 6}
            required={!editing}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select
              label={t.adminUserRoleLabel}
              value={roleId}
              onValueChange={setRoleId}
              options={roleOptions}
            />
            <Select
              label={t.adminUserStatusLabel}
              value={status}
              onValueChange={(val) => setStatus(val as UserStatus)}
              options={statusOptions}
            />
          </div>
          <div className="mt-2 flex items-center justify-end gap-2.5">
            <Button variant="secondary" size="sm" onClick={() => setFormOpen(false)}>
              {t.actionCancel}
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={mutations.createMutation.isPending || mutations.updateMutation.isPending}
            >
              {t.actionSave}
            </Button>
          </div>
        </form>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deletingTarget)}
        onClose={() => setDeletingTarget(null)}
        onConfirm={() => {
          if (!deletingTarget) {
            return
          }
          const id = deletingTarget.id
          setDeletingTarget(null)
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
