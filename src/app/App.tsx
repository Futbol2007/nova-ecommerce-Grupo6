import { Route, Routes } from 'react-router'
import { Cabecera } from '../components/Cabecera'
import { PiePagina } from '../components/PiePagina'
import { Catalogo } from '../features/catalogo/Catalogo'
import { Destacados } from '../features/catalogo/Destacados'
import { MenuColecciones } from '../features/catalogo/MenuColecciones'
import { useFiltrosCatalogo } from '../features/catalogo/useFiltrosCatalogo'
import { Checkout } from '../features/checkout/Checkout'
import { CarritoProvider } from '../features/carrito/CarritoProvider'
import { BotonBolsa } from '../features/carrito/BotonBolsa'

const irAlCatalogo = () =>
  document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

/**
 * Raíz de la aplicación.
 * Los filtros del catálogo viven aquí porque los usan la cabecera, el menú,
 * los banners y el propio catálogo. El router (grupo 4) está en main.tsx,
 * por encima de App; el carrito (grupo 2) envuelve las rutas para que la
 * bolsa se conserve al cambiar de vista.
 */
export default function App() {
  const control = useFiltrosCatalogo()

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
        {/* Grupo 4: cada URL decide qué vista se dibuja; la cabecera y el pie quedan fijos. */}
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Destacados alElegir={control.mostrarColeccion} />
                <Catalogo control={control} />
              </>
            }
          />
          <Route path="/pago" element={<Checkout />} />
        </Routes>
      </main>

      <PiePagina />
    </CarritoProvider>
  )
}