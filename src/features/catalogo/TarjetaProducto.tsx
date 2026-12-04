import type { Producto } from '../../types/producto'
import { formatearPrecio } from '../../components/formato'

export function TarjetaProducto({ producto }: { producto: Producto }) {
  return (
    <article className="tarjeta">
      <div className="tarjeta__imagen">
        <img src={producto.thumbnail} alt={producto.title} loading="lazy" width={300} height={300} />
      </div>
      <div className="tarjeta__cuerpo">
        <p className="tarjeta__categoria">
          {producto.category} <span aria-label={`Calificación ${producto.rating}`}>★ {producto.rating.toFixed(2)}</span>
        </p>
        <h3 className="tarjeta__titulo">{producto.title}</h3>
        <p className="tarjeta__precio">{formatearPrecio(producto.price)}</p>
      </div>
    </article>
  )
}
