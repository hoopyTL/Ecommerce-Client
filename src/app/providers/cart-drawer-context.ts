import { createContext, useContext } from 'react'

export interface CartDrawerContextValue {
  isOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
}

export const CartDrawerContext = createContext<CartDrawerContextValue | null>(null)

export function useCartDrawer(): CartDrawerContextValue {
  const ctx = useContext(CartDrawerContext)
  if (!ctx) {
    throw new Error('useCartDrawer must be used inside CartDrawerProvider')
  }
  return ctx
}
