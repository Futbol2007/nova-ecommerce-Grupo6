import { enviarJson } from '../../services/api'
import type { LineaBolsa } from './useBolsa'

/** Línea tal como la devuelve DummyJSON en POST /carts/add. */
export interface LineaPedido {
  id: number
  title: string
  price: number
  quantity: number
  total: number
}

/** Respuesta de POST /carts/add (solo los campos que usa la confirmación). */
export interface PedidoConfirmado {
  id: number
  products: LineaPedido[]
  total: number
  totalQuantity: number
}

/** Usuario de práctica de DummyJSON. La API exige un userId válido. */
const USUARIO_DE_PRACTICA = 1

/**
 * Simula el pedido con POST https://dummyjson.com/carts/add.
 * DummyJSON responde como si lo guardara, pero no persiste nada ni cobra.
 * Solo viajan id y cantidad: el servidor calcula precios y total con sus datos.
 */
export function crearPedido(lineas: LineaBolsa[]): Promise<PedidoConfirmado> {
  return enviarJson<PedidoConfirmado>('/carts/add', {
    userId: USUARIO_DE_PRACTICA,
    products: lineas.map((l) => ({ id: l.producto.id, quantity: l.cantidad })),
  })
}
