export function EsqueletoCatalogo({ cantidad }: { cantidad: number }) {
  return (
    <ul className="catalogo__grid" aria-label="Cargando productos">
      {Array.from({ length: cantidad }, (_, i) => (
        <li key={i}>
          <div className="tarjeta tarjeta--esqueleto" aria-hidden="true">
            <div className="tarjeta__imagen esqueleto" />
            <div className="tarjeta__cuerpo">
              <div className="esqueleto esqueleto--linea corta" />
              <div className="esqueleto esqueleto--linea" />
              <div className="esqueleto esqueleto--linea media" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function ErrorCatalogo({
  mensaje,
  alReintentar,
}: {
  mensaje: string | null
  alReintentar: () => void
}) {
  return (
    <div className="aviso aviso--error" role="alert">
      <h3>No pudimos cargar el catálogo</h3>
      <p>{mensaje ?? 'Revisa tu conexión e inténtalo de nuevo.'}</p>
      <button type="button" className="boton boton--primario" onClick={alReintentar}>
        Reintentar
      </button>
    </div>
  )
}

export function PaginaInexistente({ alVolver }: { alVolver: () => void }) {
  return (
    <div className="aviso" role="status">
      <h3>Esta página ya no existe</h3>
      <p>El número de resultados cambió desde tu última visita.</p>
      <button type="button" className="boton" onClick={alVolver}>
        Ir a la primera página
      </button>
    </div>
  )
}

export function SinResultados({ termino, alLimpiar }: { termino: string; alLimpiar: () => void }) {
  return (
    <div className="aviso" role="status">
      <h3>Sin resultados</h3>
      <p>No encontramos productos para «{termino}». Prueba con otra palabra.</p>
      <button type="button" className="boton" onClick={alLimpiar}>
        Limpiar búsqueda
      </button>
    </div>
  )
}
