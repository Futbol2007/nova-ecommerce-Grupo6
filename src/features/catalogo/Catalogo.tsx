import { useEffect, useState } from 'react'
import { useCatalogo } from './useCatalogo'
import { guardarUltimaBusqueda, leerUltimaBusqueda } from './ultimaBusqueda'
import { BuscadorCatalogo } from './BuscadorCatalogo'
import { TarjetaProducto } from './TarjetaProducto'
import { PaginacionCatalogo } from './PaginacionCatalogo'
import {
  ErrorCatalogo,
  EsqueletoCatalogo,
  PaginaInexistente,
  SinResultados,
} from './EstadosCatalogo'

const POR_PAGINA = 6

export function Catalogo() {
  // Lo SOLICITADO: lo que de verdad se pide a la API.
  const [{ termino, pagina }, setBusqueda] = useState(leerUltimaBusqueda)
  // Lo ESCRITO: lo que la persona va tecleando, aún sin enviar.
  const [texto, setTexto] = useState(termino)

  const { productos, total, totalPaginas, estado, error, reintentar } = useCatalogo({
    termino,
    pagina,
    porPagina: POR_PAGINA,
  })

  useEffect(() => {
    guardarUltimaBusqueda({ termino, pagina })
  }, [termino, pagina])

  const buscar = () => setBusqueda({ termino: texto.trim(), pagina: 1 })
  const limpiar = () => {
    setTexto('')
    setBusqueda({ termino: '', pagina: 1 })
  }
  const irAPagina = (nueva: number) => setBusqueda((actual) => ({ ...actual, pagina: nueva }))

  return (
    <section className="catalogo" aria-labelledby="titulo-catalogo">
      <header className="catalogo__cabecera">
        <div>
          <h2 id="titulo-catalogo">Explora el catálogo</h2>
          <p className="catalogo__consulta">
            {termino ? <>Resultados para «{termino}»</> : 'Todos los productos'}
          </p>
        </div>
        <p className="catalogo__total" aria-live="polite">
          {estado === 'cargando' && 'Buscando…'}
          {estado === 'exito' && `${total} ${total === 1 ? 'producto' : 'productos'}`}
          {estado === 'error' && 'Sin datos'}
        </p>
      </header>

      <BuscadorCatalogo
        valor={texto}
        alCambiar={setTexto}
        alBuscar={buscar}
        cargando={estado === 'cargando'}
      />

      <div className="catalogo__contenido" aria-busy={estado === 'cargando'}>
        {estado === 'cargando' && <EsqueletoCatalogo cantidad={POR_PAGINA} />}
        {estado === 'error' && <ErrorCatalogo mensaje={error} alReintentar={reintentar} />}
        {estado === 'exito' && total === 0 && (
          <SinResultados termino={termino} alLimpiar={limpiar} />
        )}
        {/* Hay resultados, pero la página guardada ya no existe (p. ej. cambió el total). */}
        {estado === 'exito' && total > 0 && productos.length === 0 && (
          <PaginaInexistente alVolver={() => irAPagina(1)} />
        )}
        {estado === 'exito' && productos.length > 0 && (
          <ul className="catalogo__grid">
            {productos.map((producto) => (
              <li key={producto.id}>
                <TarjetaProducto producto={producto} />
              </li>
            ))}
          </ul>
        )}
      </div>

      {estado === 'exito' && total > 0 && (
        <PaginacionCatalogo
          pagina={pagina}
          totalPaginas={totalPaginas}
          alCambiar={irAPagina}
        />
      )}
    </section>
  )
}
