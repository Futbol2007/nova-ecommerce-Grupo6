import { createContext, useContext } from 'react'
import type { EstadoSesion, PerfilUsuario } from './tipos'

/** Lo que cualquier vista puede leer y hacer con la sesión de práctica. */
export interface ValorSesion {
  estado: EstadoSesion
  perfil: PerfilUsuario | null
  /** ¿Hay token en memoria? No expone el valor del token. */
  haySesion: boolean
  iniciarSesion: (usuario: string, contrasena: string) => Promise<void>
  /** Vuelve a pedir /auth/me con el token en memoria. */
  verificarPerfil: () => Promise<void>
  /** Borra el estado local; no revoca el token en el servidor. */
  cerrarSesion: () => void
}

/**
 * Contexto de sesión (grupo 5). Arranca en null para detectar uso fuera del proveedor.
 * Vive en un .ts aparte porque un archivo con componentes solo debe exportar componentes.
 */
export const ContextoSesion = createContext<ValorSesion | null>(null)

export function useSesion(): ValorSesion {
  const valor = useContext(ContextoSesion)
  if (!valor) {
    throw new Error('useSesion debe usarse dentro de <SesionProvider>.')
  }
  return valor
}
