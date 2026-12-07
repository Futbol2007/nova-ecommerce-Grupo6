/**
 * Corazón decorativo de favoritos (grupo 4). Lo usan el botón de favorito
 * y el acceso de la cabecera. El relleno y el color los decide el CSS.
 */
export function IconoCorazon({ tamano = 18 }: { tamano?: number }) {
  return (
    <svg
      className="icono-corazon"
      viewBox="0 0 24 24"
      width={tamano}
      height={tamano}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8.2 3.4 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.6 0 5.5 3.7 4.3 6.8-1.8 4.6-9.3 9.2-9.3 9.2z" />
    </svg>
  )
}
