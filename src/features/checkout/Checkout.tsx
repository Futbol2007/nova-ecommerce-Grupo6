import { useState } from 'react'
import { Link } from 'react-router'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { AvisoPractica } from './AvisoPractica'
import { Confirmacion } from './Confirmacion'
import { ResumenBolsa } from './ResumenBolsa'
import { esquemaCheckout, type DatosCheckout } from './esquemaCheckout'
import { crearPedido, type PedidoConfirmado } from './servicioPedido'
import { useBolsa } from './useBolsa'
import './checkout.css'

/**
 * Vista de compra (grupo 3).
 * Flujo: formulario → esquema Zod → POST /carts/add → confirmación.
 * Estados: Compra, Errores (por campo o del envío) y Confirmación.
 */
export function Checkout() {
  const bolsa = useBolsa()
  const [confirmado, setConfirmado] = useState<{ pedido: PedidoConfirmado; nombre: string } | null>(
    null,
  )
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DatosCheckout>({
    resolver: zodResolver(esquemaCheckout),
    defaultValues: { nombre: '', correo: '', ciudad: '', metodoEntrega: 'domicilio', direccion: '' },
  })
  const metodoEntrega = useWatch({ control, name: 'metodoEntrega' })

  // Mientras esta promesa no termine, isSubmitting es true y el botón se deshabilita.
  const enviar = async (datos: DatosCheckout) => {
    setErrorEnvio(null)
    try {
      const pedido = await crearPedido(bolsa.lineas)
      setConfirmado({ pedido, nombre: datos.nombre })
      bolsa.vaciar() // solo tras una respuesta válida; si falla, la bolsa se conserva
    } catch (error) {
      setErrorEnvio(
        error instanceof TypeError
          ? 'No pudimos conectar con el servidor. Revisa tu conexión.'
          : error instanceof Error
            ? error.message
            : 'No pudimos enviar el pedido.',
      )
    }
  }

  if (confirmado) {
    return <Confirmacion pedido={confirmado.pedido} nombre={confirmado.nombre} />
  }

  if (bolsa.lineas.length === 0) {
    return (
      <div className="aviso" role="status">
        <h3>Tu bolsa está vacía.</h3>
        <p>Agrega productos desde el catálogo para continuar con tu compra.</p>
        <Link className="boton boton--azul" to="/">
          Ir al catálogo
        </Link>
      </div>
    )
  }

  return (
    <section className="checkout">
      <h1 className="checkout__titulo">Finalizar compra</h1>
      <AvisoPractica />

      <div className="checkout__columnas">
        <form className="checkout__formulario" onSubmit={handleSubmit(enviar)} noValidate>
          <div className="checkout__campo">
            <label htmlFor="nombre">Nombre</label>
            <input id="nombre" autoComplete="name" aria-invalid={!!errors.nombre} {...register('nombre')} />
            {errors.nombre && <p className="checkout__error">{errors.nombre.message}</p>}
          </div>

          <div className="checkout__campo">
            <label htmlFor="correo">Correo de prueba</label>
            <input
              id="correo"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.correo}
              {...register('correo')}
            />
            {errors.correo && <p className="checkout__error">{errors.correo.message}</p>}
          </div>

          <div className="checkout__campo">
            <label htmlFor="ciudad">Ciudad</label>
            <input id="ciudad" aria-invalid={!!errors.ciudad} {...register('ciudad')} />
            {errors.ciudad && <p className="checkout__error">{errors.ciudad.message}</p>}
          </div>

          <fieldset className="checkout__campo">
            <legend>Método de entrega</legend>
            <label>
              <input type="radio" value="domicilio" {...register('metodoEntrega')} /> Entrega a domicilio
            </label>
            <label>
              <input type="radio" value="tienda" {...register('metodoEntrega')} /> Recoger en tienda
            </label>
          </fieldset>

          {metodoEntrega === 'domicilio' && (
            <div className="checkout__campo">
              <label htmlFor="direccion">Dirección (ficticia)</label>
              <input id="direccion" aria-invalid={!!errors.direccion} {...register('direccion')} />
              {errors.direccion && <p className="checkout__error">{errors.direccion.message}</p>}
            </div>
          )}

          {errorEnvio && (
            <div className="checkout__error-envio" role="alert">
              <p>{errorEnvio}</p>
              <p>Tu bolsa sigue intacta. Inténtalo de nuevo.</p>
            </div>
          )}

          <button type="submit" className="boton boton--naranja" disabled={isSubmitting}>
            {isSubmitting ? 'Enviando pedido…' : 'Confirmar pedido'}
          </button>
        </form>

        <ResumenBolsa bolsa={bolsa} />
      </div>
    </section>
  )
}
