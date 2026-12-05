import type { Producto } from '../../types/producto'

/**
 * Lo que el carrito guarda de cada producto.
 * Solo los campos que necesita para dibujar la línea y calcular dinero.
 * `stock` sirve para no dejar pedir más unidades de las que existen.
 */
export type ProductoEnCarrito = Pick<Producto, 'id' | 'title' | 'price' | 'thumbnail' | 'stock'>

/** Una línea de la bolsa: un producto y cuántas unidades. */
export interface LineaCarrito {
  producto: ProductoEnCarrito
  cantidad: number
}

/**
 * Estado del carrito: SOLO las líneas.
 * El contador de unidades y el total NO se guardan: se calculan desde aquí
 * (fuente única de estado → valores derivados).
 */
export interface EstadoCarrito {
  lineas: LineaCarrito[]
}

/** Todo lo que puede pasarle al carrito. El reducer decide cómo cambia el estado. */
export type AccionCarrito =
  | { tipo: 'agregar'; producto: ProductoEnCarrito }
  | { tipo: 'cambiarCantidad'; id: number; cantidad: number }
  | { tipo: 'retirar'; id: number }
  | { tipo: 'vaciar' }
