/** Respuesta de POST /auth/login (DummyJSON). El token no se muestra en la UI. */
export interface RespuestaLogin {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  image: string
  accessToken: string
}

/** Perfil devuelto por GET /auth/me. Sin token. */
export interface PerfilUsuario {
  id: number
  username: string
  email: string
  firstName: string
  lastName: string
  image: string
}

/**
 * Estados visibles de la sesión de práctica.
 * Un fallo de red no implica "sesión inválida": eso solo llega con HTTP 401.
 */
export type EstadoSesion =
  | 'invitado'
  | 'comprobando'
  | 'autenticado'
  | 'credenciales-incorrectas'
  | 'sesion-invalida'
  | 'error-conexion'
