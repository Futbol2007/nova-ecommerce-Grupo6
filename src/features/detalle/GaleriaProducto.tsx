import { useState } from 'react'
import type { Producto } from '../../types/producto'

/**
 * Grupo 4: galería de la ficha. La imagen seleccionada es estado LOCAL:
 * solo le importa a este componente. El padre la monta con key={producto.id},
 * así al cambiar de producto el estado vuelve a empezar en la primera imagen.
 */
export function GaleriaProducto({ producto }: { producto: Producto }) {
  // Si la API no trae imágenes, usamos la miniatura para no dejar la caja vacía.
  const imagenes = producto.images.length > 0 ? producto.images : [producto.thumbnail]
  const [seleccionada, setSeleccionada] = useState(0)
  const total = imagenes.length

  return (
    <div className="galeria">
      <div className="detalle__imagen">
        <img
          src={imagenes[seleccionada]}
          alt={total > 1 ? `${producto.title}, imagen ${seleccionada + 1} de ${total}` : producto.title}
          width={600}
          height={600}
        />
      </div>

      {/* Con una sola imagen no hay nada que elegir: no se muestran miniaturas. */}
      {total > 1 && (
        <ul className="galeria__miniaturas">
          {imagenes.map((url, indice) => (
            <li key={indice}>
              <button
                type="button"
                className={
                  indice === seleccionada
                    ? 'galeria__miniatura galeria__miniatura--activa'
                    : 'galeria__miniatura'
                }
                aria-label={`Ver imagen ${indice + 1} de ${total}`}
                aria-current={indice === seleccionada ? 'true' : undefined}
                onClick={() => setSeleccionada(indice)}
              >
                <img src={url} alt="" width={72} height={72} loading="lazy" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
