import { useCatalogo } from './useCatalogo'
import type { ControlFiltros } from './useFiltrosCatalogo'
import { BarraFiltros } from './BarraFiltros'
import { TarjetaProducto } from './TarjetaProducto'
import { BotonAgregar } from '../carrito/BotonAgregar'
import { PaginacionCatalogo } from './PaginacionCatalogo'
import {
  ErrorCatalogo,
  EsqueletoCatalogo,
  PaginaInexistente,
  SinResultados,
} from './EstadosCatalogo'

const POR_PAGINA = 8

export function Catalogo({ control }: { control: ControlFiltros }) {
  const { filtros } = control

  const { productos, total, totalPaginas, estado, error, reintentar } = useCatalogo({
    ...filtros,
    porPagina: POR_PAGINA,
  })

  return (
    <section id="catalogo" className="catalogo" aria-labelledby="titulo-catalogo">
      <header className="catalogo__cabecera">
        <h2 id="titulo-catalogo">Explora el catálogo</h2>
        <p className="catalogo__total" aria-live="polite">
          {estado === 'cargando' && 'Cargando…'}
          {estado === 'exito' && `${total} ${total === 1 ? 'producto' : 'productos'}`}
          {estado === 'error' && 'Sin datos'}
        </p>
      </header>

      <BarraFiltros control={control} />

      <div className="catalogo__contenido" aria-busy={estado === 'cargando'}>
        {estado === 'cargando' && <EsqueletoCatalogo cantidad={POR_PAGINA} />}
        {estado === 'error' && <ErrorCatalogo mensaje={error} alReintentar={reintentar} />}
        {estado === 'exito' && total === 0 && <SinResultados alRestablecer={control.restablecer} />}
        {/* Hay resultados, pero la página guardada ya no existe (p. ej. cambió el total). */}
        {estado === 'exito' && total > 0 && productos.length === 0 && (
          <PaginaInexistente alVolver={() => control.irAPagina(1)} />
        )}
        {estado === 'exito' && productos.length > 0 && (
          <ul className="catalogo__grid">
            {productos.map((producto) => (
              <li key={producto.id}>
                <TarjetaProducto producto={producto} acciones={<BotonAgregar producto={producto} />} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {estado === 'exito' && total > 0 && (
        <PaginacionCatalogo
          pagina={filtros.pagina}
          totalPaginas={totalPaginas}
          alCambiar={control.irAPagina}
        />
      )}
    </section>
  )
}
