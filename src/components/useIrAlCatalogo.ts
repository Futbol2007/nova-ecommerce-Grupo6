import { useCallback, useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router'

/** Baja suavemente hasta la sección del catálogo, si está en la página. */
const bajarAlCatalogo = () =>
  // requestAnimationFrame espera al siguiente cuadro: así el panel de la bolsa
  // ya se cerró y la vista de inicio ya se dibujó antes de bajar.
  requestAnimationFrame(() =>
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
  )

/**
 * Grupo 4: ayudante único para "ir al catálogo y bajar hasta él" desde cualquier ruta.
 * - Si ya estamos en "/", baja directamente.
 * - Si estamos en otra ruta (/pago, /producto/15…), navega a "/" y baja
 *   cuando la ruta ya cambió, porque antes #catalogo no existe en la página.
 */
export function useIrAlCatalogo() {
  const navegar = useNavigate()
  const { pathname } = useLocation()
  const pendiente = useRef(false)

  useEffect(() => {
    if (pendiente.current && pathname === '/') {
      pendiente.current = false
      bajarAlCatalogo()
    }
  }, [pathname])

  return useCallback(() => {
    if (pathname === '/') {
      bajarAlCatalogo()
      return
    }
    pendiente.current = true
    navegar('/')
  }, [pathname, navegar])
}
