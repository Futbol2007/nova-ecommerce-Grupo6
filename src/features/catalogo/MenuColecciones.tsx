import type { ColeccionId } from '../../types/producto'
import { COLECCIONES } from './colecciones'

interface Props {
  activa: ColeccionId
  alElegir: (coleccion: ColeccionId) => void
}

export function MenuColecciones({ activa, alElegir }: Props) {
  return (
    <nav className="menu-colecciones" aria-label="Colecciones">
      <ul className="contenedor menu-colecciones__lista">
        {COLECCIONES.map((c) => (
          <li key={c.id}>
            <a
              href="#catalogo"
              className={c.id === activa ? 'es-activa' : undefined}
              aria-current={c.id === activa ? 'true' : undefined}
              onClick={() => alElegir(c.id)}
            >
              {c.etiqueta}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
