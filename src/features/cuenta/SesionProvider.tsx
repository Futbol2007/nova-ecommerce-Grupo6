import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import { ErrorHttp } from '../../services/api'
import { ContextoSesion, type ValorSesion } from './contextoSesion'
import { iniciarSesion as pedirLogin, obtenerPerfil } from './servicioCuenta'
import type { EstadoSesion, PerfilUsuario } from './tipos'

/**
 * Proveedor de sesión (grupo 5).
 * El token vive solo en memoria (useRef): se pierde al recargar y no se muestra.
 * Envuelve las vistas junto a CarritoProvider y FavoritosProvider en App.tsx.
 */
export function SesionProvider({ children }: { children: ReactNode }) {
  const tokenRef = useRef<string | null>(null)
  const [estado, setEstado] = useState<EstadoSesion>('invitado')
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null)

  const cerrarSesion = useCallback(() => {
    tokenRef.current = null
    setPerfil(null)
    setEstado('invitado')
  }, [])

  const verificarPerfil = useCallback(async () => {
    const token = tokenRef.current
    if (!token) {
      setEstado('invitado')
      setPerfil(null)
      return
    }

    setEstado('comprobando')
    try {
      const datos = await obtenerPerfil(token)
      setPerfil(datos)
      setEstado('autenticado')
    } catch (error) {
      if (error instanceof ErrorHttp && error.estado === 401) {
        tokenRef.current = null
        setPerfil(null)
        setEstado('sesion-invalida')
        return
      }
      // Fallo de red u otro error: la sesión local sigue; no es "inválida".
      setEstado('error-conexion')
    }
  }, [])

  const iniciarSesion = useCallback(
    async (usuario: string, contrasena: string) => {
      setEstado('comprobando')
      try {
        const respuesta = await pedirLogin(usuario.trim(), contrasena)
        // Guardamos el token en memoria; no lo pasamos al estado ni a la UI.
        tokenRef.current = respuesta.accessToken
        await verificarPerfil()
      } catch (error) {
        tokenRef.current = null
        setPerfil(null)
        if (error instanceof ErrorHttp && (error.estado === 400 || error.estado === 401)) {
          setEstado('credenciales-incorrectas')
          return
        }
        if (error instanceof TypeError) {
          setEstado('error-conexion')
          return
        }
        setEstado('credenciales-incorrectas')
      }
    },
    [verificarPerfil],
  )

  const valor = useMemo<ValorSesion>(
    () => ({
      estado,
      perfil,
      haySesion: estado === 'autenticado' && perfil !== null,
      iniciarSesion,
      verificarPerfil,
      cerrarSesion,
    }),
    [estado, perfil, iniciarSesion, verificarPerfil, cerrarSesion],
  )

  return <ContextoSesion.Provider value={valor}>{children}</ContextoSesion.Provider>
}
