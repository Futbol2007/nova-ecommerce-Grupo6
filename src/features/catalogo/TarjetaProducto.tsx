import type { ReactNode } from 'react'
import type { Producto } from '../../types/producto'
import { formatearPrecio } from '../../components/formato'
import { nombreCategoria } from './colecciones'

/** Calificación desde la que un producto lleva la etiqueta "Favorito del catálogo". */
const CALIFICACION_FAVORITO = 4.5

interface Props {
  producto: Producto
  /**
   * Espacio junto al precio para botones de otros grupos
   * (grupo 2: Agregar a la bolsa · grupo 8: Comparar).
   */
  acciones?: ReactNode
  /**
   * Espacio en la esquina superior derecha de la imagen
   * (grupo 9: botón de favorito).
   */
  sobreImagen?: ReactNode
}

/**
 * Tarjeta del catálogo. No sabe nada de carrito, comparador ni favoritos:
 * cada grupo crea su componente en su carpeta y lo pasa por `acciones` o
 * `sobreImagen` desde Catalogo.tsx. Así nadie edita este archivo.
 */
export function TarjetaProducto({ producto, acciones, sobreImagen }: Props) {
  return (
    <article className="tarjeta">
      <div className="tarjeta__imagen">
        {producto.rating >= CALIFICACION_FAVORITO && (
          <span className="tarjeta__insignia">Favorito del catálogo</span>
        )}
        {sobreImagen && <div className="tarjeta__sobre-imagen">{sobreImagen}</div>}
        <img src={producto.thumbnail} alt={producto.title} loading="lazy" width={300} height={300} />
      </div>
      <div className="tarjeta__meta">
        <span>{nombreCategoria(producto.category)}</span>
        <span aria-label={`Calificación ${producto.rating.toFixed(2)} de 5`}>
          ★ {producto.rating.toFixed(2)}
        </span>
      </div>
      <h3 className="tarjeta__titulo">{producto.title}</h3>
      <div className="tarjeta__pie">
        <p className="tarjeta__precio">{formatearPrecio(producto.price)}</p>
        {acciones && <div className="tarjeta__acciones">{acciones}</div>}
      </div>
    </article>
  )
}
