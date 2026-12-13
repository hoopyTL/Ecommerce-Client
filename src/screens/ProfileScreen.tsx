import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { useAuth } from '@/app/providers/auth-context'
import { useI18n } from '@/app/providers/i18n-context'
import { createProfileSchema, type ProfileFormValues } from '@/features/profile/profile.schema'
import { useProfileMutations } from '@/features/profile/useProfileMutations'
import { normalizeApiError } from '@/lib/api'
import { translateErrorMessage } from '@/lib/error-messages'
import { Button } from '@/ui/Button'
import { Input } from '@/ui/Input'

const MAX_AVATAR_BYTES = 5 * 1024 * 1024
const ACCEPTED_AVATAR_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

function getInitials(name?: string | null, email?: string | null): string {
  const source = (name || email || 'U').trim()
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

export function ProfileScreen() {
  const { user } = useAuth()
  const { lang, t } = useI18n()
  const { updateProfileMutation, uploadAvatarMutation } = useProfileMutations()

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [avatarLoadError, setAvatarLoadError] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(createProfileSchema(lang)),
    defaultValues: {
      name: user?.name ?? '',
      phoneNumber: user?.phoneNumber ?? '',
      avatar: user?.avatar ?? null,
    },
  })

  useEffect(() => {
    if (!user) {
      return
    }
    form.reset({
      name: user.name,
      phoneNumber: user.phoneNumber,
      avatar: user.avatar ?? null,
    })
    setAvatarLoadError(false)
  }, [user, form])

  const avatarValue = form.watch('avatar')
  const nameValue = form.watch('name')
  const initials = getInitials(nameValue || user?.name, user?.email)
  const showAvatarImg = Boolean(avatarValue && !avatarLoadError)

  const handleAvatarFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }

    if (!ACCEPTED_AVATAR_TYPES.has(file.type)) {
      toast.error(translateErrorMessage('Error.InvalidFileType', lang))
      return
    }

    if (file.size > MAX_AVATAR_BYTES) {
      toast.error(translateErrorMessage('Error.FileTooLarge', lang))
      return
    }

    setServerError(null)
    try {
      const uploadedUrl = await uploadAvatarMutation.mutateAsync(file)
      form.setValue('avatar', uploadedUrl, { shouldDirty: true, shouldValidate: true })
      setAvatarLoadError(false)
    } catch {
      // Error toast already handled by uploadAvatarMutation
    }
  }

  const handleRemoveAvatar = () => {
    form.setValue('avatar', null, { shouldDirty: true, shouldValidate: true })
    setAvatarLoadError(false)
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null)
    try {
      const trimmedAvatar = values.avatar?.trim() || null
      await updateProfileMutation.mutateAsync({
        name: values.name.trim(),
        phoneNumber: values.phoneNumber.trim(),
        avatar: trimmedAvatar,
      })
    } catch (err) {
      const normalized = normalizeApiError(err, lang)
      if (normalized.fieldErrors.name) {
        form.setError('name', { message: normalized.fieldErrors.name })
      }
      if (normalized.fieldErrors.phoneNumber) {
        form.setError('phoneNumber', { message: normalized.fieldErrors.phoneNumber })
      }
      setServerError(normalized.message)
    }
  })

  return (
    <div className="animate-page-enter flex max-w-[640px] flex-col gap-8">
      <header className="flex flex-col gap-1.5">
        <h1 className="m-0 text-[26px] font-bold tracking-[-0.02em] text-ink">{t.profileTitle}</h1>
        <p className="m-0 text-[14.5px] text-ink-muted">{t.profileSub}</p>
      </header>

      {/* Avatar Section */}
      <section className="flex flex-col gap-4 border-b border-border pb-8">
        <span className="text-[13px] font-semibold text-ink">{t.avatarLabel}</span>

        <div className="flex flex-wrap items-center gap-5">
          <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-[22px] font-semibold text-ink">
            {showAvatarImg && avatarValue ? (
              <img
                src={avatarValue}
                alt={nameValue || user?.name || ''}
                onError={() => setAvatarLoadError(true)}
                className="size-full object-cover"
              />
            ) : (
              <span aria-hidden="true">{initials}</span>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => void handleAvatarFileChange(e)}
                className="sr-only"
                aria-label={t.uploadAvatar}
              />
              <Button
                variant="secondary"
                size="sm"
                isLoading={uploadAvatarMutation.isPending}
                onClick={() => fileInputRef.current?.click()}
              >
                {t.uploadAvatar}
              </Button>

              {avatarValue && (
                <Button
                  variant="row-danger"
                  disabled={uploadAvatarMutation.isPending}
                  onClick={handleRemoveAvatar}
                >
                  {t.removeAvatar}
                </Button>
              )}
            </div>
            <p className="m-0 text-[12.5px] text-ink-muted">{t.avatarHint}</p>
          </div>
        </div>
      </section>

      {/* Read-only Metadata */}
      <section className="grid grid-cols-1 gap-4 rounded-[var(--radius-md)] border border-border bg-surface/50 p-4 sm:grid-cols-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-[12px] text-ink-muted">{t.emailLabel}</span>
          <span className="truncate text-[14px] font-medium text-ink">{user?.email ?? ''}</span>
        </div>
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="text-[12px] text-ink-muted">{t.roleLabel}</span>
          <span className="truncate text-[14px] font-medium text-ink">{user?.role.name ?? ''}</span>
        </div>
      </section>

      {/* Editable Form */}
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        {serverError && (
          <div
            role="alert"
            className="rounded-[var(--radius-sm)] border border-danger/40 px-3.5 py-2.5 text-[13.5px] font-medium text-danger"
          >
            {serverError}
          </div>
        )}

        <Input
          label={t.fullNameLabel}
          autoComplete="name"
          maxLength={100}
          error={form.formState.errors.name?.message}
          {...form.register('name')}
        />

        <Input
          label={t.phoneLabel}
          type="tel"
          autoComplete="tel"
          maxLength={15}
          error={form.formState.errors.phoneNumber?.message}
          {...form.register('phoneNumber')}
        />

        <div className="pt-2">
          <Button
            type="submit"
            isLoading={updateProfileMutation.isPending}
            disabled={uploadAvatarMutation.isPending}
          >
            {t.saveProfile}
          </Button>
        </div>
      </form>
    </div>
  )
}
