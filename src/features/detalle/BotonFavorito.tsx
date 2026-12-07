import { useFavoritos } from './contextoFavoritos'
import { IconoCorazon } from './IconoCorazon'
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
