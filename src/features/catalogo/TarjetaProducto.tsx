import type { Producto } from '../../types/producto'
import { formatearPrecio } from '../../components/formato'
import { nombreCategoria } from './colecciones'

/** Calificación desde la que un producto lleva la etiqueta "Favorito del catálogo". */
const CALIFICACION_FAVORITO = 4.5

export function TarjetaProducto({ producto }: { producto: Producto }) {
  return (
    <article className="tarjeta">
      <div className="tarjeta__imagen">
        {producto.rating >= CALIFICACION_FAVORITO && (
          <span className="tarjeta__insignia">Favorito del catálogo</span>
        )}
        <img src={producto.thumbnail} alt={producto.title} loading="lazy" width={300} height={300} />
      </div>
      <div className="tarjeta__meta">
        <span>{nombreCategoria(producto.category)}</span>
        <span aria-label={`Calificación ${producto.rating.toFixed(2)} de 5`}>
          ★ {producto.rating.toFixed(2)}
        </span>
      </div>
      <h3 className="tarjeta__titulo">{producto.title}</h3>
      <p className="tarjeta__precio">{formatearPrecio(producto.price)}</p>
    </article>
  )
}
