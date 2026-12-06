import { NavLink } from 'react-router'
import { useSesion } from './contextoSesion'
import './cuenta.css'

/** Acceso a /cuenta para la cabecera (grupo 5), junto a favoritos y bolsa. */
export function BotonCuenta() {
  const { estado, perfil } = useSesion()
  const autenticado = estado === 'autenticado' && perfil !== null
  const etiqueta = autenticado ? 'Mi cuenta' : 'Ingresar'

  return (
    <NavLink
      to="/cuenta"
      className="boton-cuenta"
      aria-label={etiqueta}
      title={etiqueta}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <circle cx="12" cy="8" r="3.25" />
        <path d="M5.5 19.5c1.8-3.2 4-4.75 6.5-4.75s4.7 1.55 6.5 4.75" />
      </svg>
    </NavLink>
  )
}
