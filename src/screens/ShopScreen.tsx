import { useParams } from 'react-router'
import { useI18n } from '@/app/providers/i18n-context'
import { CatalogScreen } from './CatalogScreen'

export function ShopScreen() {
  const { shopId } = useParams()
  const { lang } = useI18n()
  const numericShopId = Number(shopId)
  const validShopId = Number.isInteger(numericShopId) && numericShopId > 0 ? numericShopId : undefined

  const heading = validShopId
    ? lang === 'vi'
      ? `Gian hàng #${validShopId}`
      : `Shop #${validShopId}`
    : undefined

  return <CatalogScreen shopIdOverride={validShopId} headingOverride={heading} />
}
