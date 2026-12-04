import { Cabecera } from '../components/Cabecera'
import { Catalogo } from '../features/catalogo/Catalogo'

/**
 * Raíz de la aplicación.
 * Aquí se irán agregando las rutas (grupo 4) y los proveedores, como el del
 * carrito (grupo 2), envolviendo a las vistas.
 */
export default function App() {
  return (
    <>
      <Cabecera />
      <main id="inicio" className="contenedor">
        <Catalogo />
      </main>
    </>
  )
}
