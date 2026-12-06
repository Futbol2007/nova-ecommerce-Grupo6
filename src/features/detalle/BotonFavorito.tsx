import { useFavoritos } from './contextoFavoritos'
import './detalle.css'

interface Props {
  id: number
  /** Nombre del producto: en la tarjeta forma el nombre accesible del corazón. */
  titulo?: string
  /** 'detalle': botón con texto en la ficha. 'tarjeta': corazón compacto sobre la imagen. */
  variante?: 'detalle' | 'tarjeta'
}

/**
 * Botón de favorito (grupo 4). Es un botón de alternar: aria-pressed dice
 * si está activo, así el texto puede quedarse fijo ("Guardar favorito")
 * y el lector de pantalla anuncia "activado" o "desactivado".
 */
export function BotonFavorito({ id, titulo, variante = 'detalle' }: Props) {
  const { esFavorito, alternar } = useFavoritos()
  const activo = esFavorito(id)

  if (variante === 'tarjeta') {
    return (
      <button
        type="button"
        className="boton-favorito boton-favorito--tarjeta"
        aria-pressed={activo}
        aria-label={`Guardar ${titulo ?? 'producto'} en favoritos`}
        onClick={() => alternar(id)}
      >
        <IconoCorazon />
      </button>
    )
  }

  return (
    <button
      type="button"
      className="boton boton--borde boton-favorito"
      aria-pressed={activo}
      onClick={() => alternar(id)}
    >
      <IconoCorazon />
      Guardar favorito
    </button>
  )
}

/** Corazón decorativo: el relleno lo pone el CSS según aria-pressed. */
function IconoCorazon() {
  return (
    <svg className="icono-corazon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
      <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8.2 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.5 3.7 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
    </svg>
  )
}