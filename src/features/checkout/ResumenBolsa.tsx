import { formatearPrecio } from '../../components/formato'
import type { Bolsa } from './useBolsa'

/** Columna derecha del checkout: lo que hay en la bolsa. */
export function ResumenBolsa({ bolsa }: { bolsa: Bolsa }) {
  return (
    <aside className="checkout__resumen" aria-label="Resumen de la bolsa">
      <h2>Tu bolsa</h2>
      <ul>
        {bolsa.lineas.map((l) => (
          <li key={l.producto.id}>
            <span>
              {l.producto.title} × {l.cantidad}
            </span>
            <span>{formatearPrecio(l.producto.price * l.cantidad)}</span>
          </li>
        ))}
      </ul>
      <p className="checkout__total">
        <span>Total</span>
        <span>{formatearPrecio(bolsa.total)}</span>
      </p>
    </aside>
  )
}
