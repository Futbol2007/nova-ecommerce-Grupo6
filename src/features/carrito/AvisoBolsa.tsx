import { useCarrito } from './contextoCarrito'

/**
 * Aviso breve abajo de la pantalla ("X añadido a tu bolsa.").
 * role="status" hace que los lectores de pantalla lo anuncien sin robar el foco.
 */
export function AvisoBolsa() {
  const { aviso } = useCarrito()
  if (!aviso) return null

  return (
    <p key={aviso.id} className="aviso-bolsa" role="status">
      {aviso.texto}
    </p>
  )
}
