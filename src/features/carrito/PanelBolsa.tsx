import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { formatearPrecio } from '../../components/formato'
import { useIrAlCatalogo } from '../../components/useIrAlCatalogo'
import { useCarrito } from './contextoCarrito'
import type { LineaCarrito } from './tipos'
import { AvisoBolsa } from './AvisoBolsa'

/**
 * Panel lateral "La bolsa" (grupo 2).
 * Escritorio: se abre a la derecha del catálogo. Móvil: ocupa todo el ancho.
 * Usa <dialog> para tener foco atrapado, Escape y fondo oscuro sin librerías.
 */
export function PanelBolsa() {
  const { lineas, unidades, total, panelAbierto, cerrarPanel } = useCarrito()
  const dialogo = useRef<HTMLDialogElement>(null)
  const irAlCatalogo = useIrAlCatalogo()

  // Sincroniza el estado de React con el <dialog> del navegador.
  useEffect(() => {
    const d = dialogo.current
    if (!d) return
    if (panelAbierto && !d.open) d.showModal()
    if (!panelAbierto && d.open) d.close()
  }, [panelAbierto])

  // Grupo 4: cierra el panel y lleva al catálogo desde cualquier ruta (antes dependía de #checkout).
  const seguirExplorando = () => {
    cerrarPanel()
    irAlCatalogo()
  }

  return (
    <dialog
      ref={dialogo}
      className="panel-bolsa"
      aria-labelledby="titulo-bolsa"
      onClose={cerrarPanel}
      // Clic en el fondo oscuro (fuera del contenido) cierra el panel.
      onClick={(e) => e.target === e.currentTarget && cerrarPanel()}
    >
      <div className="panel-bolsa__contenido">
        <header className="panel-bolsa__cabecera">
          <div>
            <p className="sobretitulo">Tu selección</p>
            <h2 id="titulo-bolsa">
              La bolsa <span>({unidades})</span>
            </h2>
          </div>
          <button type="button" className="panel-bolsa__cerrar" aria-label="Cerrar bolsa" onClick={cerrarPanel}>
            ×
          </button>
        </header>

        {lineas.length === 0 ? (
          <div className="panel-bolsa__vacia" role="status">
            <h3>Aquí empieza tu selección.</h3>
            <p>Explora el catálogo y añade lo que te guste.</p>
            <button type="button" className="boton boton--azul" onClick={seguirExplorando}>
              Explorar colección
            </button>
          </div>
        ) : (
          <>
            <ul className="panel-bolsa__lineas">
              {lineas.map((linea) => (
                <LineaBolsa key={linea.producto.id} linea={linea} />
              ))}
            </ul>

            <footer className="panel-bolsa__pie">
              <p className="panel-bolsa__total">
                <span>Total</span>
                <strong>{formatearPrecio(total)}</strong>
              </p>
              <p className="panel-bolsa__aviso">Carrito local · Sin cobros reales. Compra de práctica.</p>
              <Link className="boton boton--naranja" to="/pago" onClick={cerrarPanel}>
                Ir a pagar
              </Link>
              <button type="button" className="enlace" onClick={seguirExplorando}>
                Seguir explorando
              </button>
            </footer>
          </>
        )}
      </div>
      {/* Dentro del <dialog> para que se vea por encima del fondo oscuro. */}
      {panelAbierto && <AvisoBolsa />}
    </dialog>
  )
}

function LineaBolsa({ linea }: { linea: LineaCarrito }) {
  const { cambiarCantidad, retirar } = useCarrito()
  const { producto, cantidad } = linea
  const maximo = Math.max(1, producto.stock)

  return (
    <li className="linea-bolsa">
      <img src={producto.thumbnail} alt="" width={88} height={88} />
      <div className="linea-bolsa__info">
        <h3>{producto.title}</h3>
        <p className="linea-bolsa__unitario">{formatearPrecio(producto.price)} c/u</p>

        <div className="linea-bolsa__controles">
          <div className="cantidad" role="group" aria-label={`Cantidad de ${producto.title}`}>
            <button
              type="button"
              aria-label={`Quitar una unidad de ${producto.title}`}
              disabled={cantidad <= 1}
              onClick={() => cambiarCantidad(producto.id, cantidad - 1)}
            >
              −
            </button>
            <output aria-live="polite">{cantidad}</output>
            <button
              type="button"
              aria-label={`Añadir una unidad de ${producto.title}`}
              disabled={cantidad >= maximo}
              onClick={() => cambiarCantidad(producto.id, cantidad + 1)}
            >
              +
            </button>
          </div>
          <button type="button" className="linea-bolsa__retirar" onClick={() => retirar(producto.id)}>
            Retirar
          </button>
        </div>
      </div>
      <p className="linea-bolsa__subtotal" aria-label={`Subtotal ${formatearPrecio(producto.price * cantidad)}`}>
        {formatearPrecio(producto.price * cantidad)}
      </p>
    </li>
  )
}
