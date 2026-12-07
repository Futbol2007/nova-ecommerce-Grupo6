import { Logo } from './Logo'
import { Link } from 'react-router'

const REPOSITORIO = 'https://github.com/Sperezz33/nova-ecommerce#readme'

export function PiePagina() {
  return (
    <footer className="pie">
      <div className="pie__contenedor">
        <Logo claro />
        <p className="pie__lema">Catálogo, carrito y compra de práctica. Construidos en clase.</p>
        <div className="pie__fila">
          <span>Ecommerce educativo · USD</span>
          <a href="https://dummyjson.com" target="_blank" rel="noreferrer">
            Datos e imágenes: DummyJSON ↗
          </a>
          <a href={REPOSITORIO} target="_blank" rel="noreferrer" className="pie__enlace">
            Cómo construimos esta tienda
          </a>
          <Link to="/mediciones" className="pie__enlace">
            Mediciones de rendimiento
          </Link>
        </div>
      </div>
    </footer>
  )
}
