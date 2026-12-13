import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useI18n } from '@/app/providers/i18n-context'
import type {
  CreatePermissionBody,
  CreateRoleBody,
  CreateUserBody,
  Role,
  UpdatePermissionBody,
  UpdateRoleBody,
  UpdateUserBody,
} from '@/contracts/admin.contract'
import type { PaginatedResponse } from '@/contracts/common.contract'
import { normalizeApiError } from '@/lib/api'
import {
  createAdminUser,
  createPermission,
  createRole,
  deleteAdminUser,
  deletePermission,
  deleteRole,
  getAdminUsers,
  getPermissions,
  getRoleDetail,
  getRoles,
  updateAdminUser,
  updatePermission,
  updateRole,
} from './admin.api'

type RoleListSnapshot = Array<[QueryKey, PaginatedResponse<Role> | undefined]>

export function useAdminUsers(page: number, limit = 15) {
  return useQuery({
    queryKey: ['admin-users', page, limit],
    queryFn: () => getAdminUsers(page, limit),
    placeholderData: keepPreviousData,
  })
}

export function useAdminUserMutations() {
  const queryClient = useQueryClient()
  const { lang, t } = useI18n()

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-users'] })
  }

  return {
    createMutation: useMutation({
      mutationFn: (body: CreateUserBody) => createAdminUser(body),
      onSuccess: () => {
        invalidate()
        toast.success(t.createdToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    updateMutation: useMutation({
      mutationFn: ({ id, body }: { id: number; body: UpdateUserBody }) => updateAdminUser(id, body),
      onSuccess: () => {
        invalidate()
        toast.success(t.updatedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    deleteMutation: useMutation({
      mutationFn: (id: number) => deleteAdminUser(id),
      onSuccess: () => {
        invalidate()
        toast.success(t.deletedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
  }
}

export function useAdminRoles(page = 1, limit = 50) {
  return useQuery({
    queryKey: ['admin-roles', page, limit],
    queryFn: () => getRoles(page, limit),
    placeholderData: keepPreviousData,
  })
}

export function useAdminRoleDetail(roleId: number | null) {
  return useQuery({
    queryKey: ['admin-role-detail', roleId],
    queryFn: () => getRoleDetail(roleId!),
    enabled: Boolean(roleId && Number.isInteger(roleId) && roleId > 0),
  })
}

export function useAdminRoleMutations() {
  const queryClient = useQueryClient()
  const { lang, t } = useI18n()

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-roles'] })
    void queryClient.invalidateQueries({ queryKey: ['admin-role-detail'] })
    void queryClient.invalidateQueries({ queryKey: ['profile'] })
  }

  return {
    createMutation: useMutation({
      mutationFn: (body: CreateRoleBody) => createRole(body),
      onSuccess: () => {
        invalidate()
        toast.success(t.createdToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    updateMutation: useMutation({
      mutationFn: ({ id, body }: { id: number; body: UpdateRoleBody }) => updateRole(id, body),
      onMutate: async ({ id, body }): Promise<{ previous: RoleListSnapshot }> => {
        await queryClient.cancelQueries({ queryKey: ['admin-roles'] })
        const previous = queryClient.getQueriesData<PaginatedResponse<Role>>({ queryKey: ['admin-roles'] })
        queryClient.setQueriesData<PaginatedResponse<Role>>({ queryKey: ['admin-roles'] }, (old) => {
          if (!old) {
            return old
          }
          return {
            ...old,
            data: old.data.map((role) =>
              role.id === id
                ? {
                    ...role,
                    name: body.name,
                    description: body.description ?? role.description,
                    isActive: body.isActive ?? role.isActive,
                  }
                : role,
            ),
          }
        })
        return { previous }
      },
      onSuccess: () => {
        toast.success(t.updatedToast)
      },
      onError: (err, _vars, context) => {
        context?.previous.forEach(([key, data]) => queryClient.setQueryData(key, data))
        toast.error(normalizeApiError(err, lang).message)
      },
      onSettled: () => {
        invalidate()
      },
    }),
    deleteMutation: useMutation({
      mutationFn: (id: number) => deleteRole(id),
      onSuccess: () => {
        invalidate()
        toast.success(t.deletedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
  }
}

export function useAdminPermissions(page = 1, limit = 100) {
  return useQuery({
    queryKey: ['admin-permissions', page, limit],
    queryFn: () => getPermissions(page, limit),
    placeholderData: keepPreviousData,
  })
}

export function useAdminPermissionMutations() {
  const queryClient = useQueryClient()
  const { lang, t } = useI18n()

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin-permissions'] })
    void queryClient.invalidateQueries({ queryKey: ['admin-role-detail'] })
  }

  return {
    createMutation: useMutation({
      mutationFn: (body: CreatePermissionBody) => createPermission(body),
      onSuccess: () => {
        invalidate()
        toast.success(t.createdToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    updateMutation: useMutation({
      mutationFn: ({ id, body }: { id: number; body: UpdatePermissionBody }) => updatePermission(id, body),
      onSuccess: () => {
        invalidate()
        toast.success(t.updatedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
    deleteMutation: useMutation({
      mutationFn: (id: number) => deletePermission(id),
      onSuccess: () => {
        invalidate()
        toast.success(t.deletedToast)
      },
      onError: (err) => toast.error(normalizeApiError(err, lang).message),
    }),
  }
}
