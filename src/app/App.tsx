import { Route, Routes } from 'react-router'
import { Cabecera } from '../components/Cabecera'
import { PiePagina } from '../components/PiePagina'
import { useIrAlCatalogo } from '../components/useIrAlCatalogo'
import { Catalogo } from '../features/catalogo/Catalogo'
import { Destacados } from '../features/catalogo/Destacados'
import { MenuColecciones } from '../features/catalogo/MenuColecciones'
import { useFiltrosCatalogo } from '../features/catalogo/useFiltrosCatalogo'
import { Checkout } from '../features/checkout/Checkout'
import { CarritoProvider } from '../features/carrito/CarritoProvider'
import { BotonBolsa } from '../features/carrito/BotonBolsa'
import { BotonCuenta } from '../features/cuenta/BotonCuenta'
import { SesionProvider } from '../features/cuenta/SesionProvider'
import { VistaCuenta } from '../features/cuenta/VistaCuenta'
import { DetalleProducto } from '../features/detalle/DetalleProducto'
import { EnlaceFavoritos } from '../features/detalle/EnlaceFavoritos'
import { Favoritos } from '../features/detalle/Favoritos'
import { FavoritosProvider } from '../features/detalle/FavoritosProvider'

/**
 * Raíz de la aplicación.
 * Los filtros del catálogo viven aquí porque los usan la cabecera, el menú,
 * los banners y el propio catálogo. El router (grupo 4) está en main.tsx,
 * por encima de App; el carrito (grupo 2), los favoritos (grupo 4) y la
 * sesión (grupo 5) envuelven las rutas para conservar estado al navegar.
 */
export default function App() {
  const control = useFiltrosCatalogo()
  // Grupo 4: el buscador lleva al catálogo desde cualquier ruta (en /pago no existe #catalogo).
  const irAlCatalogo = useIrAlCatalogo()

  return (
    // Grupo 2: el carrito envuelve todas las vistas (cabecera, catálogo y checkout).
    <CarritoProvider>
      {/* Grupo 4: favoritos dentro del carrito, por encima de cabecera, rutas y pie. */}
      <FavoritosProvider>
        {/* Grupo 5: sesión en memoria, junto a los otros proveedores. */}
        <SesionProvider>
          <Cabecera
            acciones={
              <>
                {/* Grupo 4: acceso a favoritos, a la izquierda de la bolsa. */}
                <EnlaceFavoritos />
                <BotonBolsa />
                {/* Grupo 5: acceso a /cuenta. */}
                <BotonCuenta />
              </>
            }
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
              <Route path="/producto/:id" element={<DetalleProducto />} />
              <Route path="/pago" element={<Checkout />} />
              <Route path="/favoritos" element={<Favoritos />} />
              <Route path="/cuenta" element={<VistaCuenta />} />
            </Routes>
          </main>

          <PiePagina />
        </SesionProvider>
      </FavoritosProvider>
    </CarritoProvider>
  )
}
