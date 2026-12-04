import type { FormEvent } from 'react'
import { IconoLupa } from '../../components/IconoLupa'
import { formatearPrecio } from '../../components/formato'
import { COLECCIONES, ORDENES, esColeccion, esOrden } from './colecciones'
import type { ControlFiltros } from './useFiltrosCatalogo'

/** Buscador + Colección + Ordenar + Precio máximo, sobre el catálogo. */
export function BarraFiltros({ control }: { control: ControlFiltros }) {
  const { filtros, texto, textoPrecio } = control

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    control.buscarAhora()
  }

  return (
    <div className="filtros">
      <form className="filtros__barra" role="search" onSubmit={enviar}>
        <label className="filtros__busqueda">
          <IconoLupa />
          <span className="filtros__etiqueta">Buscar productos</span>
          <input
            type="text"
            value={texto}
            onChange={(e) => control.setTexto(e.target.value)}
            placeholder="¿Qué estás buscando?"
            autoComplete="off"
          />
        </label>

        <label className="filtros__campo">
          <span className="filtros__etiqueta">Colección</span>
          <select
            value={filtros.coleccion}
            onChange={(e) => esColeccion(e.target.value) && control.cambiarColeccion(e.target.value)}
          >
            {COLECCIONES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.etiqueta}
              </option>
            ))}
          </select>
        </label>

        <label className="filtros__campo">
          <span className="filtros__etiqueta">Ordenar</span>
          <select
            value={filtros.orden}
            onChange={(e) => esOrden(e.target.value) && control.cambiarOrden(e.target.value)}
          >
            {ORDENES.map((o) => (
              <option key={o.id} value={o.id}>
                {o.etiqueta}
              </option>
            ))}
          </select>
        </label>

        <label className="filtros__campo filtros__campo--precio">
          <span className="filtros__etiqueta">Precio máximo (USD)</span>
          <input
            type="text"
            inputMode="decimal"
            value={textoPrecio}
            onChange={(e) => control.setTextoPrecio(e.target.value)}
            placeholder="Sin límite"
          />
        </label>
      </form>

      <div className="filtros__pie">
        <p>
          {filtros.precioMaximo === null
            ? 'Sin límite de precio. 0 o vacío desactiva el límite.'
            : `Hasta ${formatearPrecio(filtros.precioMaximo)}. 0 o vacío desactiva el límite.`}
        </p>
        <button type="button" className="enlace" onClick={control.restablecer}>
          Restablecer filtros
        </button>
      </div>
    </div>
  )
}
