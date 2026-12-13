import { z } from 'zod'
import type { SupportedLang } from '@/contracts/common.contract'

export function createReceiverSchema(lang: SupportedLang) {
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, lang === 'vi' ? 'Vui lòng nhập tên người nhận' : 'Recipient name is required')
      .max(100, lang === 'vi' ? 'Tên người nhận tối đa 100 ký tự' : 'Recipient name must be at most 100 characters'),
    phone: z
      .string()
      .trim()
      .min(9, lang === 'vi' ? 'Số điện thoại phải từ 9 đến 15 ký tự' : 'Phone number must be 9 to 15 characters')
      .max(15, lang === 'vi' ? 'Số điện thoại phải từ 9 đến 15 ký tự' : 'Phone number must be 9 to 15 characters'),
    address: z
      .string()
      .trim()
      .min(1, lang === 'vi' ? 'Vui lòng nhập địa chỉ giao hàng' : 'Delivery address is required')
      .max(
        500,
        lang === 'vi' ? 'Địa chỉ giao hàng tối đa 500 ký tự' : 'Delivery address must be at most 500 characters',
      ),
  })
}

const rawReceiverShape = z.object({
  name: z.string(),
  phone: z.string(),
  address: z.string(),
})

export function createCheckoutSchema(lang: SupportedLang, shopIds: number[]) {
  const strictReceiverSchema = createReceiverSchema(lang)

  return z
    .object({
      usePerShopReceiver: z.boolean(),
      sharedReceiver: rawReceiverShape,
      perShopReceivers: z.record(z.string(), rawReceiverShape),
    })
    .superRefine((data, ctx) => {
      if (!data.usePerShopReceiver) {
        const parsed = strictReceiverSchema.safeParse(data.sharedReceiver)
        if (!parsed.success) {
          parsed.error.issues.forEach((issue) => {
            ctx.addIssue({
              code: 'custom',
              path: ['sharedReceiver', ...issue.path],
              message: issue.message,
            })
          })
        }
        return
      }

      shopIds.forEach((shopId) => {
        const shopKey = String(shopId)
        const target = data.perShopReceivers[shopKey] ?? { name: '', phone: '', address: '' }
        const parsed = strictReceiverSchema.safeParse(target)
        if (!parsed.success) {
          parsed.error.issues.forEach((issue) => {
            ctx.addIssue({
              code: 'custom',
              path: ['perShopReceivers', shopKey, ...issue.path],
              message: issue.message,
            })
          })
        }
      })
    })
}

export type CheckoutFormValues = z.infer<ReturnType<typeof createCheckoutSchema>>
