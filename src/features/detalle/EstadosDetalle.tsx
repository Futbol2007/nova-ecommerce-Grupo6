import { Link } from 'react-router'
import './detalle.css'

/** Estado "Carga": misma forma que la ficha, con la caja de la imagen ya reservada. */
export function EsqueletoDetalle() {
  return (
    <div className="detalle" aria-busy="true">
      <p className="sr-only" role="status">
        Cargando producto…
      </p>
      <div className="detalle__imagen esqueleto" aria-hidden="true" />
      <div className="detalle__info" aria-hidden="true">
        <div className="esqueleto esqueleto--linea corta" />
        <div className="esqueleto esqueleto--linea titulo" />
        <div className="esqueleto esqueleto--linea precio" />
        <div className="esqueleto esqueleto--linea" />
        <div className="esqueleto esqueleto--linea" />
      </div>
    </div>
  )
}

/** Estado "No encontrado": id inválido en la URL o la API respondió 404. */
export function ProductoNoEncontrado() {
  return (
    <div className="aviso aviso--detalle" role="status">
      <h1>Producto no encontrado.</h1>
      <p>Puede que el enlace esté mal escrito o que el producto ya no exista.</p>
      <Link className="boton boton--azul" to="/">
        Volver al catálogo
      </Link>
    </div>
  )
}

/** Estado "Error": fallo de red o del servidor; se puede reintentar sin recargar. */
export function ErrorDetalle({
  mensaje,
  alReintentar,
}: {
  mensaje: string | null
  alReintentar: () => void
}) {
  return (
    <div className="aviso aviso--error aviso--detalle" role="alert">
      <h1>No pudimos cargar el producto.</h1>
      <p>{mensaje ?? 'Revisa tu conexión e inténtalo de nuevo.'}</p>
      <button type="button" className="boton boton--azul" onClick={alReintentar}>
        Reintentar
      </button>
    </div>
  )
}
