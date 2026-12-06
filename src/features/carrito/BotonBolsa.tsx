import { useCarrito } from './contextoCarrito'

/** Icono de bolsa con el contador de UNIDADES, para la cabecera. */
export function BotonBolsa() {
  const { unidades, abrirPanel } = useCarrito()

  return (
    <button
      type="button"
      className="boton-bolsa"
      aria-label={`Abrir bolsa, ${unidades} ${unidades === 1 ? 'artículo' : 'artículos'}`}
      onClick={abrirPanel}
    >
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M5 7h14l1 14H4L5 7Z" />
        <path d="M8 8V6a4 4 0 0 1 8 0v2" />
      </svg>
      <span className="boton-bolsa__contador" aria-hidden="true">
        {unidades}
      </span>
    </button>
  )
}
