import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useSesion } from './contextoSesion'
import './cuenta.css'

const USUARIO_EJEMPLO = 'emilys'
const CONTRASENA_EJEMPLO = 'emilyspass'

/**
 * Vista /cuenta (grupo 5).
 * Estados: Acceso, Credenciales incorrectas, Perfil de prueba, Sesión inválida.
 * Mientras corre el login o /auth/me, el botón dice "Comprobando".
 */
export function VistaCuenta() {
  const { estado, perfil, iniciarSesion, verificarPerfil, cerrarSesion } = useSesion()
  const [usuario, setUsuario] = useState(USUARIO_EJEMPLO)
  const [contrasena, setContrasena] = useState(CONTRASENA_EJEMPLO)

  const comprobando = estado === 'comprobando'
  // Si ya hay perfil, un fallo de red al re-verificar no debe volver al formulario.
  const mostrarPerfil =
    perfil !== null &&
    (estado === 'autenticado' || estado === 'comprobando' || estado === 'error-conexion')

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    await iniciarSesion(usuario, contrasena)
  }

  return (
    <section className="cuenta">
      <aside className="cuenta__panel" aria-hidden="true">
        <p className="cuenta__panel-sobre">Tu espacio NOVA</p>
        <h1 className="cuenta__panel-titulo">Tu cuenta, tu carrito.</h1>
        <p className="cuenta__panel-texto">
          Tu bolsa te espera. Explora, guarda y completa tu pedido de práctica.
        </p>
        <p className="cuenta__panel-pie">Acceso educativo / DummyJSON</p>
      </aside>

      <div className="cuenta__contenido">
        {mostrarPerfil && perfil ? (
          <div className="cuenta__perfil">
            <img
              className="cuenta__avatar"
              src={perfil.image}
              alt=""
              width={72}
              height={72}
            />
            <p className="cuenta__sobre">
              {comprobando
                ? 'Comprobando sesión…'
                : estado === 'error-conexion'
                  ? 'No pudimos verificar ahora'
                  : 'Sesión verificada en la API'}
            </p>
            <h2 className="cuenta__titulo">Hola, {perfil.firstName}.</h2>
            <p className="cuenta__correo">{perfil.email}</p>

            <Link className="boton boton--azul cuenta__accion" to="/pago">
              Continuar con mi compra ↗
            </Link>

            <div className="cuenta__enlaces">
              <button
                type="button"
                className="cuenta__enlace"
                onClick={() => void verificarPerfil()}
                disabled={comprobando}
              >
                Volver a verificar perfil
              </button>
              <button type="button" className="cuenta__enlace" onClick={cerrarSesion}>
                Cerrar sesión local
              </button>
            </div>

            {estado === 'error-conexion' && (
              <p className="cuenta__error" role="alert">
                No pudimos conectar con el servidor. Tu sesión local sigue activa; puedes
                reintentar cuando tengas conexión.
              </p>
            )}
          </div>
        ) : (
          <form className="cuenta__formulario" onSubmit={(e) => void enviar(e)} noValidate>
            <p className="cuenta__sobre">Bienvenido de nuevo</p>
            <h2 className="cuenta__titulo">Inicia sesión.</h2>
            <p className="cuenta__ayuda">
              Solo cuentas de prueba de DummyJSON. Los campos incluyen su usuario ficticio de
              ejemplo; no uses credenciales personales.
            </p>

            <div className="cuenta__campo">
              <label htmlFor="usuario-prueba">Usuario de prueba</label>
              <input
                id="usuario-prueba"
                name="username"
                autoComplete="username"
                value={usuario}
                onChange={(e) => setUsuario(e.target.value)}
                required
                disabled={comprobando}
              />
            </div>

            <div className="cuenta__campo">
              <label htmlFor="contrasena-prueba">Contraseña de prueba</label>
              <input
                id="contrasena-prueba"
                name="password"
                type="password"
                autoComplete="current-password"
                value={contrasena}
                onChange={(e) => setContrasena(e.target.value)}
                required
                disabled={comprobando}
              />
            </div>

            <button className="boton boton--azul cuenta__accion" type="submit" disabled={comprobando}>
              {comprobando ? 'Comprobando…' : 'Entrar con cuenta de prueba ↗'}
            </button>

            {estado === 'credenciales-incorrectas' && (
              <p className="cuenta__error" role="alert">
                Revisa los datos de prueba e inténtalo nuevamente.
              </p>
            )}

            {estado === 'sesion-invalida' && (
              <p className="cuenta__error" role="alert">
                La sesión ya no es válida. Vuelve a entrar con la cuenta de prueba.
              </p>
            )}

            {estado === 'error-conexion' && (
              <p className="cuenta__error" role="alert">
                No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.
              </p>
            )}
          </form>
        )}

        <p className="cuenta__aviso">
          El token permanece en memoria y se pierde al recargar. Cerrar la sesión local no
          revoca tokens emitidos. No hay pagos reales.
        </p>
      </div>
    </section>
  )
}
