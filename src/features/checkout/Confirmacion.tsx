import { Link } from 'react-router'
import { formatearPrecio } from '../../components/formato'
import { AvisoPractica } from './AvisoPractica'
import type { PedidoConfirmado } from './servicioPedido'

interface Props {
  pedido: PedidoConfirmado
  nombre: string
}

/** Estado "Confirmación": muestra lo que respondió el servidor. */
export function Confirmacion({ pedido, nombre }: Props) {
  return (
    <section className="checkout__confirmacion" aria-live="polite">
      <h1>¡Gracias, {nombre}!</h1>
      <p>
        Pedido de práctica <strong>#{pedido.id}</strong>
      </p>
      <ul>
        {pedido.products.map((p) => (
          <li key={p.id}>
            <span>
              {p.title} × {p.quantity}
            </span>
            <span>{formatearPrecio(p.total)}</span>
          </li>
        ))}
      </ul>
      <p className="checkout__total">
        <span>Total de referencia</span>
        <span>{formatearPrecio(pedido.total)}</span>
      </p>
      <AvisoPractica />
      <Link className="boton boton--azul" to="/">
        Volver a la tienda
      </Link>
    </section>
  )
}
