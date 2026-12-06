import type { AccionCarrito, EstadoCarrito } from './tipos'

export const ESTADO_INICIAL: EstadoCarrito = { lineas: [] }

/** Límite de unidades por línea: el stock del producto (mínimo 1). */
const maximoPara = (stock: number) => Math.max(1, stock)

/**
 * Reducer del carrito (grupo 2).
 *
 * Es una función pura: recibe el estado actual y una acción y DEVUELVE un
 * estado nuevo. Nunca usa push, splice ni asigna sobre objetos existentes;
 * crea arrays y objetos nuevos con map, filter y spread. Así React detecta
 * el cambio comparando referencias.
 */
export function carritoReducer(estado: EstadoCarrito, accion: AccionCarrito): EstadoCarrito {
  switch (accion.tipo) {
    case 'agregar': {
      const existe = estado.lineas.some((l) => l.producto.id === accion.producto.id)

      // Producto nuevo: línea nueva al final con 1 unidad.
      if (!existe) {
        return { lineas: [...estado.lineas, { producto: accion.producto, cantidad: 1 }] }
      }

      // Ya estaba: misma línea con una unidad más (sin pasar el stock).
      return {
        lineas: estado.lineas.map((l) =>
          l.producto.id === accion.producto.id
            ? { ...l, cantidad: Math.min(l.cantidad + 1, maximoPara(l.producto.stock)) }
            : l,
        ),
      }
    }

    case 'cambiarCantidad': {
      // Para quitar la línea se usa 'retirar'; aquí la cantidad queda entre 1 y el stock.
      return {
        lineas: estado.lineas.map((l) =>
          l.producto.id === accion.id
            ? { ...l, cantidad: Math.min(Math.max(1, accion.cantidad), maximoPara(l.producto.stock)) }
            : l,
        ),
      }
    }

    case 'retirar':
      return { lineas: estado.lineas.filter((l) => l.producto.id !== accion.id) }

    case 'vaciar':
      return ESTADO_INICIAL
  }
}
