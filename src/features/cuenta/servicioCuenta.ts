import { enviarJson, pedirJson } from '../../services/api'
import type { PerfilUsuario, RespuestaLogin } from './tipos'

/**
 * Servicio de autenticación (grupo 5).
 * Login con enviarJson; perfil con pedirJson + Authorization Bearer.
 * El token solo viaja en memoria vía SesionProvider; no se imprime.
 */
export async function iniciarSesion(
  username: string,
  password: string,
): Promise<RespuestaLogin> {
  return enviarJson<RespuestaLogin>('/auth/login', {
    username,
    password,
    expiresInMins: 30,
  })
}

export async function obtenerPerfil(token: string, signal?: AbortSignal): Promise<PerfilUsuario> {
  return pedirJson<PerfilUsuario>('/auth/me', {}, signal, {
    Authorization: `Bearer ${token}`,
  })
}
