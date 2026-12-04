export function EsqueletoCatalogo({ cantidad }: { cantidad: number }) {
  return (
    <ul className="catalogo__grid" aria-label="Cargando productos">
      {Array.from({ length: cantidad }, (_, i) => (
        <li key={i}>
          <div className="tarjeta tarjeta--esqueleto" aria-hidden="true">
            <div className="tarjeta__imagen esqueleto" />
            <div className="esqueleto esqueleto--linea corta" />
            <div className="esqueleto esqueleto--linea" />
            <div className="esqueleto esqueleto--linea media" />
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
      <h3>No pudimos cargar el catálogo.</h3>
      <p>{mensaje ?? 'Revisa tu conexión e inténtalo de nuevo.'}</p>
      <button type="button" className="boton boton--azul" onClick={alReintentar}>
        Reintentar
      </button>
    </div>
  )
}

export function SinResultados({ alRestablecer }: { alRestablecer: () => void }) {
  return (
    <div className="aviso" role="status">
      <h3>No hay coincidencias por ahora.</h3>
      <p>Prueba otra búsqueda o selecciona Todo el catálogo.</p>
      <button type="button" className="boton boton--azul" onClick={alRestablecer}>
        Restablecer filtros
      </button>
    </div>
  )
}

export function PaginaInexistente({ alVolver }: { alVolver: () => void }) {
  return (
    <div className="aviso" role="status">
      <h3>Esta página ya no existe.</h3>
      <p>El número de resultados cambió desde tu última visita.</p>
      <button type="button" className="boton boton--azul" onClick={alVolver}>
        Ir a la primera página
      </button>
    </div>
  )
}
