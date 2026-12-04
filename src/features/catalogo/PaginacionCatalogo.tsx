interface Props {
  pagina: number
  totalPaginas: number
  alCambiar: (pagina: number) => void
}

/** Devuelve hasta 5 números de página alrededor de la actual. */
function paginasVisibles(pagina: number, totalPaginas: number): number[] {
  const inicio = Math.max(1, Math.min(pagina - 2, totalPaginas - 4))
  const fin = Math.min(totalPaginas, inicio + 4)
  return Array.from({ length: fin - inicio + 1 }, (_, i) => inicio + i)
}

export function PaginacionCatalogo({ pagina, totalPaginas, alCambiar }: Props) {
  return (
    <nav className="paginacion" aria-label="Paginación del catálogo">
      <button
        type="button"
        className="boton"
        onClick={() => alCambiar(pagina - 1)}
        disabled={pagina <= 1}
      >
        ← Anterior
      </button>

      <ol className="paginacion__numeros">
        {paginasVisibles(pagina, totalPaginas).map((numero) => (
          <li key={numero}>
            <button
              type="button"
              className={numero === pagina ? 'paginacion__numero es-actual' : 'paginacion__numero'}
              aria-current={numero === pagina ? 'page' : undefined}
              onClick={() => alCambiar(numero)}
            >
              {numero}
            </button>
          </li>
        ))}
      </ol>

      <span className="paginacion__resumen">
        Página {pagina} de {totalPaginas}
      </span>

      <button
        type="button"
        className="boton"
        onClick={() => alCambiar(pagina + 1)}
        disabled={pagina >= totalPaginas}
      >
        Siguiente →
      </button>
    </nav>
  )
}
