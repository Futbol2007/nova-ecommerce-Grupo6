import { useState } from 'react'
import type { Producto } from '../../types/producto'

/*
 * SUPOSICIÓN TEMPORAL (grupo 3).
 * El CarritoProvider del grupo 2 todavía no está en main. Este archivo define
 * lo mínimo que el checkout necesita de la bolsa (líneas, total y vaciar) con
 * datos de ejemplo. Cuando el grupo 2 integre su Context, se cambia el cuerpo
 * de useBolsa() por su hook (p. ej. useCarrito()) y se borran los datos de
 * ejemplo. El resto del checkout no debería cambiar.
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

/** Productos de ejemplo de DummyJSON (ids reales para que POST /carts/add los reconozca). */
const LINEAS_DE_EJEMPLO: LineaBolsa[] = [
  { producto: { id: 121, title: 'iPhone 5s', price: 199.99 }, cantidad: 1 },
  { producto: { id: 122, title: 'iPhone 6', price: 299.99 }, cantidad: 2 },
]

export function useBolsa(): Bolsa {
  const [lineas, setLineas] = useState(LINEAS_DE_EJEMPLO)
  const total = lineas.reduce((suma, l) => suma + l.producto.price * l.cantidad, 0)
  return { lineas, total, vaciar: () => setLineas([]) }
}
