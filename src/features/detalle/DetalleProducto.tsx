import { useEffect } from 'react'
import { Link, useParams } from 'react-router'
import { formatearPrecio } from '../../components/formato'
import { nombreCategoria } from '../catalogo/colecciones'
import { BotonAgregar } from '../carrito/BotonAgregar'
import type { Producto } from '../../types/producto'
import { ErrorDetalle, EsqueletoDetalle, ProductoNoEncontrado } from './EstadosDetalle'
import { useProducto } from './useProducto'
import './detalle.css'

/**
 * Grupo 4: vista de la ruta /producto/:id.
 * La URL es la fuente de verdad: el id sale de useParams y useProducto
 * se encarga de pedirlo, cancelarlo y decir en qué estado está.
 */
export function DetalleProducto() {
  const { id } = useParams()
  const { estado, producto, error, reintentar } = useProducto(id)

  // El router no mueve el scroll al cambiar de ruta: si veníamos del final
  // del catálogo, la ficha aparecería a mitad de página. Empezamos arriba.
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [id])

  return (
    <>
      <nav className="migas" aria-label="Ruta">
        <ol>
          <li>
            <Link to="/">Catálogo</Link>
          </li>
          <li aria-current="page">{producto?.title ?? 'Producto'}</li>
        </ol>
      </nav>

      {estado === 'cargando' && <EsqueletoDetalle />}
      {estado === 'no-encontrado' && <ProductoNoEncontrado />}
      {estado === 'error' && <ErrorDetalle mensaje={error} alReintentar={reintentar} />}
      {estado === 'exito' && producto && <FichaProducto producto={producto} />}
    </>
  )
}

/** Estado "Detalle": la ficha con imagen, datos y el botón de la bolsa (grupo 2). */
function FichaProducto({ producto }: { producto: Producto }) {
  // Si la API no trae imágenes, usamos la miniatura para no dejar la caja vacía.
  const imagen = producto.images[0] ?? producto.thumbnail

  return (
    <article className="detalle">
      <div className="detalle__imagen">
        <img src={imagen} alt={producto.title} width={600} height={600} />
      </div>

      <div className="detalle__info">
        <p className="sobretitulo">{nombreCategoria(producto.category)}</p>
        <h1 className="detalle__titulo">{producto.title}</h1>
        <p className="detalle__precio">{formatearPrecio(producto.price)}</p>
        <p className="detalle__descripcion">{producto.description}</p>
        <p className="detalle__existencias">
          {producto.stock > 0 ? `${producto.stock} unidades disponibles` : 'Agotado'}
        </p>
        <div className="detalle__acciones">
          <BotonAgregar producto={producto} />
        </div>
      </div>
    </article>
  )
}