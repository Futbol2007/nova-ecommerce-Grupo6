import type { Producto } from '../../types/producto'
import { useCarrito } from '../carrito/contextoCarrito'

/*
 * Puente entre el checkout (grupo 3) y el carrito (grupo 2).
 * El checkout sigue leyendo { lineas, total, vaciar } como antes, pero ahora
 * los datos salen del CarritoProvider: la misma bolsa que ve el catálogo.
 */

/** Una línea de la bolsa: qué producto y cuántas unidades. */
export interface LineaBolsa {
  producto: Pick<Producto, 'id' | 'title' | 'price'>
  cantidad: number
}

/** Lo que el checkout lee de la bolsa. */
export interface Bolsa {
  lineas: LineaBolsa[]
  total: number
  vaciar: () => void
}

export function useBolsa(): Bolsa {
  const { lineas, total, vaciar } = useCarrito()
  return { lineas, total, vaciar }
}
