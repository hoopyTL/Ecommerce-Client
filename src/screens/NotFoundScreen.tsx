import { Link } from 'react-router'
import { useI18n } from '@/app/providers/i18n-context'
import { ROUTES } from '@/lib/routes'
import { getButtonClassName } from '@/ui/button-styles'
import { EmptyState } from '@/ui/EmptyState'

export function NotFoundScreen() {
  const { lang, t } = useI18n()

  return (
    <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6">
      <EmptyState
        title={lang === 'vi' ? 'Không tìm thấy trang (404)' : 'Page Not Found (404)'}
        description={
          lang === 'vi'
            ? 'Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi.'
            : 'The requested page does not exist.'
        }
        action={
          <Link to={ROUTES.home} className={getButtonClassName({ variant: 'primary', size: 'sm' })}>
            {t.backHome}
          </Link>
        }
      />
    </div>
  )
}
