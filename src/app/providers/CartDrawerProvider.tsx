import { useCallback, useState, type ReactNode } from 'react'
import { CartDrawerContext } from './cart-drawer-context'

export function CartDrawerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false)

  const openDrawer = useCallback(() => setIsOpen(true), [])
  const closeDrawer = useCallback(() => setIsOpen(false), [])

  return (
    <CartDrawerContext.Provider value={{ isOpen, openDrawer, closeDrawer }}>{children}</CartDrawerContext.Provider>
  )
}
