import type { Producto } from '../../types/producto'
import { useCarrito } from './contextoCarrito'

/** Botón "Agregar" de la tarjeta del catálogo. Se pasa por la prop `acciones`. */
export function BotonAgregar({ producto }: { producto: Producto }) {
  const { agregar } = useCarrito()

  return (
    <button
      type="button"
      className="boton boton--naranja boton-agregar"
      aria-label={`Añadir ${producto.title} a la bolsa`}
      onClick={() => agregar(producto)}
    >
      Agregar
    </button>
  )
}
