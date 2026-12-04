export function Cabecera() {
  return (
    <header className="cabecera">
      <div className="contenedor cabecera__fila">
        <a href="/" className="marca" aria-label="NOVA Tecnología, inicio">
          <span className="marca__barra" aria-hidden="true" />
          NOVA
          <span className="marca__sub">Tecnología</span>
        </a>
        <p className="cabecera__aviso">Tienda de práctica · Precios en USD</p>
      </div>
    </header>
  )
}
