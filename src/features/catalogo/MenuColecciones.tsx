import type { ColeccionId } from '../../types/producto'
import { useIrAlCatalogo } from '../../components/useIrAlCatalogo'
import { COLECCIONES } from './colecciones'

interface Props {
  activa: ColeccionId
  alElegir: (coleccion: ColeccionId) => void
}

export function MenuColecciones({ activa, alElegir }: Props) {
  const irAlCatalogo = useIrAlCatalogo()

  return (
    <nav className="menu-colecciones" aria-label="Colecciones">
      <ul className="contenedor menu-colecciones__lista">
        {COLECCIONES.map((c) => (
          <li key={c.id}>
            <a
              href="/"
              className={c.id === activa ? 'es-activa' : undefined}
              aria-current={c.id === activa ? 'true' : undefined}
              onClick={(evento) => {
                // Grupo 4: el ayudante navega y baja al catálogo; evitamos la recarga del enlace.
                evento.preventDefault()
                alElegir(c.id)
                irAlCatalogo()
              }}
            >
              {c.etiqueta}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}