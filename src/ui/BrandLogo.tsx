import { cn } from '@/lib/cn'

interface BrandMarkProps {
  className?: string
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={cn('shrink-0 text-current', className)}
    >
      <path fill="currentColor" d="M4 4H10L19 22L16 28Z" />
      <path fill="currentColor" d="M22 4H28L21 18L18 12Z" />
    </svg>
  )
}

type BrandLogoSize = 'sm' | 'md' | 'lg'

interface BrandLogoProps {
  size?: BrandLogoSize
  showWordmark?: boolean
  className?: string
}

const MARK_SIZE_CLASS: Record<BrandLogoSize, string> = {
  sm: 'size-[18px]',
  md: 'size-[21px]',
  lg: 'size-[26px]',
}

const TEXT_SIZE_CLASS: Record<BrandLogoSize, string> = {
  sm: 'text-[17px]',
  md: 'text-[19px]',
  lg: 'text-[23px]',
}

export function BrandLogo({ size = 'md', showWordmark = true, className }: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-ink select-none', className)}>
      <BrandMark className={MARK_SIZE_CLASS[size]} />
      {showWordmark && (
        <span
          className={cn(
            'font-extrabold leading-none tracking-[-0.04em] uppercase whitespace-nowrap',
            TEXT_SIZE_CLASS[size],
          )}
        >
          VENDORA
        </span>
      )}
    </span>
  )
}
