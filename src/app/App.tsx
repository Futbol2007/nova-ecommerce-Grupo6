import { useEffect, useState } from 'react'
import { Cabecera } from '../components/Cabecera'
import { PiePagina } from '../components/PiePagina'
import { Catalogo } from '../features/catalogo/Catalogo'
import { Destacados } from '../features/catalogo/Destacados'
import { MenuColecciones } from '../features/catalogo/MenuColecciones'
import { useFiltrosCatalogo } from '../features/catalogo/useFiltrosCatalogo'
import { Checkout } from '../features/checkout/Checkout'
import { CarritoProvider } from '../features/carrito/CarritoProvider'
import { BotonBolsa } from '../features/carrito/BotonBolsa'

/** Temporal hasta que el grupo 4 agregue rutas: la URL con #checkout muestra la compra. */
const enCheckout = () => window.location.hash === '#checkout'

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
  const [mostrarCheckout, setMostrarCheckout] = useState(enCheckout)

  useEffect(() => {
    const alCambiar = () => setMostrarCheckout(enCheckout())
    window.addEventListener('hashchange', alCambiar)
    return () => window.removeEventListener('hashchange', alCambiar)
  }, [])

  return (
    // Grupo 2: el carrito envuelve todas las vistas (cabecera, catálogo y checkout).
    <CarritoProvider>
      <Cabecera
        acciones={<BotonBolsa />}
        alBuscar={(termino) => {
          control.buscarEnTienda(termino)
          irAlCatalogo()
        }}
      >
        <MenuColecciones activa={control.filtros.coleccion} alElegir={control.cambiarColeccion} />
      </Cabecera>

      <main id="inicio" className="contenedor">
        {mostrarCheckout ? (
          <Checkout />
        ) : (
          <>
            <Destacados alElegir={control.mostrarColeccion} />
            <Catalogo control={control} />
          </>
        )}
      </main>

      <PiePagina />
    </CarritoProvider>
  )
}
