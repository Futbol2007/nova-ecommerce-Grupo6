import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ErrorHttp, pedirJson } from '../../services/api'
import type { Producto } from '../../types/producto'
import { BotonAgregar } from '../carrito/BotonAgregar'
import { EsqueletoCatalogo } from '../catalogo/EstadosCatalogo'
import { TarjetaProducto } from '../catalogo/TarjetaProducto'
import { BotonFavorito } from './BotonFavorito'
import { useFavoritos } from './contextoFavoritos'
import './detalle.css'

/** Lo que devolvió la última carga terminada, marcado con el intento que la originó. */
interface Respuesta {
  intento: number
  productos: Producto[]
  /** Peticiones que fallaron por red o servidor (los 404 no cuentan: se omiten). */
  fallos: number
}

/**
 * Grupo 4: vista /favoritos.
 * Solo guardamos ids, así que hay que pedir cada producto: DummyJSON no tiene
 * un endpoint para varios ids a la vez. Todas las peticiones salen juntas con
 * UN solo AbortController y Promise.allSettled, para que un 404 no tumbe la vista.
 */
export function Favoritos() {
  const { ids } = useFavoritos()
  // Ids que se piden: se toman al montar y al reintentar, no en cada cambio.
  // Así quitar un favorito retira su tarjeta sin volver a pedir todo.
  const [idsAPedir, setIdsAPedir] = useState(ids)
  const [intento, setIntento] = useState(0)
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    // Sin favoritos no hay nada que pedir; la vista "vacía" se deduce abajo.
    if (idsAPedir.length === 0) return

    const controlador = new AbortController()

    Promise.allSettled(
      idsAPedir.map((id) => pedirJson<Producto>(`/products/${id}`, {}, controlador.signal)),
    ).then((resultados) => {
      // Si se abortó (salimos de la vista o se reintentó), ignoramos todo.
      if (controlador.signal.aborted) return

      const productos: Producto[] = []
      let fallos = 0
      for (const resultado of resultados) {
        if (resultado.status === 'fulfilled') {
          productos.push(resultado.value)
          continue
        }
        // 404: el producto ya no existe. Se omite y su id se queda en nova:favoritos.
        const noExiste = resultado.reason instanceof ErrorHttp && resultado.reason.estado === 404
        if (!noExiste) fallos += 1
      }
      setRespuesta({ intento, productos, fallos })
    })

    return () => controlador.abort()
  }, [idsAPedir, intento])

  const reintentar = () => {
    setIdsAPedir(ids)
    setIntento((n) => n + 1)
  }

  // "cargando" se deduce: si la respuesta no es de este intento, aún esperamos.
  const vigente = respuesta?.intento === intento ? respuesta : null
  // Se cruza lo pedido con la lista actual: si quitas un favorito, su tarjeta desaparece.
  const visibles = vigente ? vigente.productos.filter((p) => ids.includes(p.id)) : []

  let contenido: ReactNode
  if (ids.length === 0) {
    contenido = <FavoritosVacio />
  } else if (!vigente) {
    contenido = <EsqueletoCatalogo cantidad={Math.min(ids.length, 8)} />
  } else if (visibles.length === 0 && vigente.fallos > 0) {
    contenido = <ErrorFavoritos alReintentar={reintentar} />
  } else if (visibles.length === 0) {
    contenido = <FavoritosVacio />
  } else {
    contenido = (
      <>
        {vigente.fallos > 0 && (
          <div className="favoritos__parcial" role="status">
            <p>
              No pudimos cargar {vigente.fallos} {vigente.fallos === 1 ? 'favorito' : 'favoritos'}.
            </p>
            <button type="button" className="enlace" onClick={reintentar}>
              Reintentar
            </button>
          </div>
        )}
        <ul className="catalogo__grid">
          {visibles.map((producto) => (
            <li key={producto.id}>
              <TarjetaProducto
                producto={producto}
                acciones={<BotonAgregar producto={producto} />}
                sobreImagen={<BotonFavorito id={producto.id} titulo={producto.title} variante="tarjeta" />}
              />
            </li>
          ))}
        </ul>
      </>
    )
  }

  return (
    <section className="favoritos" aria-labelledby="titulo-favoritos">
      <h1 id="titulo-favoritos" className="favoritos__titulo">
        Tus favoritos
      </h1>
      <div aria-busy={ids.length > 0 && !vigente}>{contenido}</div>
    </section>
  )
}

/** Estado "vacío": no hay favoritos (o ninguno de los guardados existe ya). */
function FavoritosVacio() {
  return (
    <div className="aviso" role="status">
      <h3>Aún no tienes favoritos.</h3>
      <p>Guarda productos desde su ficha para encontrarlos aquí.</p>
      <Link className="boton boton--azul" to="/">
        Ir al catálogo
      </Link>
    </div>
  )
}

/** Estado "error": no llegó ningún producto y hubo fallos de red o servidor. */
function ErrorFavoritos({ alReintentar }: { alReintentar: () => void }) {
  return (
    <div className="aviso aviso--error" role="alert">
      <h3>No pudimos cargar tus favoritos.</h3>
      <p>Revisa tu conexión e inténtalo de nuevo.</p>
      <button type="button" className="boton boton--azul" onClick={alReintentar}>
        Reintentar
      </button>
    </div>
  )
}
