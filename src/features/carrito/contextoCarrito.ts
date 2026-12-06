import { createContext, useContext } from 'react'
import type { LineaCarrito, ProductoEnCarrito } from './tipos'

/** Mensaje breve tras agregar. `id` cambia en cada aviso para reiniciar el temporizador. */
export interface AvisoCarrito {
  id: number
  texto: string
}

/** Lo que cualquier componente puede leer y hacer con el carrito. */
export interface ValorCarrito {
  lineas: LineaCarrito[]
  /** Unidades totales (no líneas distintas): 2 Airpods + 1 Echo = 3. */
  unidades: number
  /** Suma de precio × cantidad de todas las líneas, en USD. */
  total: number
  /** Unidades de un producto que ya están en la bolsa (0 si no está). */
  cantidadDe: (id: number) => number
  /** Último aviso para el usuario, o null si no hay ninguno visible. */
  aviso: AvisoCarrito | null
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
