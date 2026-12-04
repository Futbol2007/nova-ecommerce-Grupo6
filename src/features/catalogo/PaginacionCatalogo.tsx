interface Props {
  pagina: number
  totalPaginas: number
  alCambiar: (pagina: number) => void
}

const dosDigitos = (n: number) => String(n).padStart(2, '0')

export function PaginacionCatalogo({ pagina, totalPaginas, alCambiar }: Props) {
  return (
    <nav className="paginacion" aria-label="Paginación del catálogo">
      <button
        type="button"
        className="boton boton--borde"
        onClick={() => alCambiar(pagina - 1)}
        disabled={pagina <= 1}
      >
        ← Anterior
      </button>

      <span className="paginacion__actual" aria-current="page">
        <span className="sr-only">Página </span>
        {dosDigitos(pagina)} <span aria-hidden="true">/</span>
        <span className="sr-only"> de </span> {dosDigitos(totalPaginas)}
      </span>

      <button
        type="button"
        className="boton boton--borde"
        onClick={() => alCambiar(pagina + 1)}
        disabled={pagina >= totalPaginas}
      >
        Siguiente →
      </button>
    </nav>
  )
}
