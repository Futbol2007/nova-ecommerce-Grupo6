import { createContext, useContext } from 'react'
import type { LineaCarrito, ProductoEnCarrito } from './tipos'

/** Lo que cualquier componente puede leer y hacer con el carrito. */
export interface ValorCarrito {
  lineas: LineaCarrito[]
  /** Unidades totales (no líneas distintas): 2 Airpods + 1 Echo = 3. */
  unidades: number
  /** Suma de precio × cantidad de todas las líneas, en USD. */
  total: number
  agregar: (producto: ProductoEnCarrito) => void
  cambiarCantidad: (id: number, cantidad: number) => void
  retirar: (id: number) => void
  vaciar: () => void
  /** Panel lateral de la bolsa. */
  panelAbierto: boolean
  abrirPanel: () => void
  cerrarPanel: () => void
}

export const ContextoCarrito = createContext<ValorCarrito | null>(null)

/** Hook para usar el carrito desde cualquier componente dentro de <CarritoProvider>. */
export function useCarrito(): ValorCarrito {
  const valor = useContext(ContextoCarrito)
  if (!valor) {
    throw new Error('useCarrito debe usarse dentro de <CarritoProvider>.')
  }
  return valor
}
