/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string
  readonly VITE_PAYMENT_BANK_CODE?: string
  readonly VITE_PAYMENT_ACCOUNT_NUMBER?: string
  readonly VITE_PAYMENT_ACCOUNT_NAME?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
