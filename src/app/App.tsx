import { Cabecera } from '../components/Cabecera'
import { PiePagina } from '../components/PiePagina'
import { Catalogo } from '../features/catalogo/Catalogo'
import { Destacados } from '../features/catalogo/Destacados'
import { MenuColecciones } from '../features/catalogo/MenuColecciones'
import { useFiltrosCatalogo } from '../features/catalogo/useFiltrosCatalogo'

const irAlCatalogo = () =>
  document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

/**
 * Raíz de la aplicación.
 * Los filtros del catálogo viven aquí porque los usan la cabecera, el menú,
 * los banners y el propio catálogo. Aquí se irán agregando las rutas (grupo 4)
 * y los proveedores, como el del carrito (grupo 2), envolviendo a las vistas.
 */
export default function App() {
  const control = useFiltrosCatalogo()

  return (
    <>
      <Cabecera
        alBuscar={(termino) => {
          control.buscarEnTienda(termino)
          irAlCatalogo()
        }}
      >
        <MenuColecciones activa={control.filtros.coleccion} alElegir={control.cambiarColeccion} />
      </Cabecera>

      <main id="inicio" className="contenedor">
        <Destacados alElegir={control.mostrarColeccion} />
        <Catalogo control={control} />
      </main>

      <PiePagina />
    </>
  )
}
