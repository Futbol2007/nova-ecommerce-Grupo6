import { NavLink } from 'react-router'
import { useFavoritos } from './contextoFavoritos'
import { IconoCorazon } from './IconoCorazon'
import './detalle.css'

/**
 * Acceso a /favoritos para la cabecera (grupo 4), junto a la bolsa.
 * NavLink agrega aria-current="page" solo cuando estamos en /favoritos.
 */
export function EnlaceFavoritos() {
  const { ids } = useFavoritos()
  const cantidad = ids.length

  return (
    <NavLink
      to="/favoritos"
      className="enlace-favoritos"
      aria-label={`Ver favoritos, ${cantidad} ${cantidad === 1 ? 'guardado' : 'guardados'}`}
    >
      <IconoCorazon tamano={24} />
      <span className="enlace-favoritos__contador" aria-hidden="true">
        {cantidad}
      </span>
    </NavLink>
  )
}
