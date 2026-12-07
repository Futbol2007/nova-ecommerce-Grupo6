import type { MouseEvent } from 'react'
import type { ColeccionId } from '../../types/producto'
import { useIrAlCatalogo } from '../../components/useIrAlCatalogo'

const CDN = 'https://cdn.dummyjson.com/product-images'

interface Props {
  alElegir: (coleccion: ColeccionId, termino?: string) => void
}

/** Banners de portada: llevan al catálogo con una colección elegida. */
export function Destacados({ alElegir }: Props) {
  const irAlCatalogo = useIrAlCatalogo()

  /** Grupo 4: elige la colección y baja al catálogo con el ayudante compartido. */
  const elegir = (evento: MouseEvent<HTMLAnchorElement>, coleccion: ColeccionId, termino?: string) => {
    evento.preventDefault()
    alElegir(coleccion, termino)
    irAlCatalogo()
  }

  return (
    <section className="destacados" aria-label="Destacados">
      <article className="destacado-principal">
        <div className="destacado-principal__texto">
          <p className="sobretitulo">Audio / Apple</p>
          <h1>
            AirPods
            <br />
            Max.
          </h1>
          <p>Audio de alta fidelidad y cancelación activa de ruido. Conoce los auriculares de la colección.</p>
          <a
            href="/"
            className="boton boton--naranja"
            onClick={(evento) => elegir(evento, 'accesorios', 'airpods')}
          >
            Ver auriculares <span aria-hidden="true">→</span>
          </a>
        </div>
        <div className="destacado-principal__imagen" aria-hidden="true">
          <img
            src={`${CDN}/mobile-accessories/apple-airpods-max-silver/thumbnail.webp`}
            alt=""
            width={300}
            height={300}
          />
        </div>
        <span className="destacado-principal__etiqueta">AirPods Max · Silver</span>
      </article>

      <article className="destacado-lateral destacado-lateral--naranja">
        <div>
          <p className="sobretitulo">Smartphones</p>
          <h2>
            Tu
            <br />
            próximo
            <br />
            móvil
          </h2>
          <a href="/" onClick={(evento) => elegir(evento, 'smartphones')}>
            Explorar modelos →
          </a>
        </div>
        <img src={`${CDN}/smartphones/iphone-13-pro/thumbnail.webp`} alt="" width={150} height={150} />
      </article>

      <article className="destacado-lateral destacado-lateral--lila">
        <div>
          <p className="sobretitulo">Accesorios</p>
          <h2>
            Completa
            <br />
            tu
            <br />
            equipo
          </h2>
          <a href="/" onClick={(evento) => elegir(evento, 'accesorios')}>
            Ver accesorios →
          </a>
        </div>
        <img
          src={`${CDN}/mobile-accessories/amazon-echo-plus/thumbnail.webp`}
          alt=""
          width={150}
          height={150}
        />
      </article>
    </section>
  )
}
