import { useSearchParams } from 'react-router'
import { ForbiddenState } from '@/ui/ForbiddenState'

export function ForbiddenScreen() {
  const [searchParams] = useSearchParams()
  const reason = searchParams.get('reason') ?? undefined

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6">
      <ForbiddenState reason={reason} />
    </div>
  )
}
