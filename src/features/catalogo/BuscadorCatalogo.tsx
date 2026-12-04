import type { FormEvent } from 'react'

interface Props {
  valor: string
  alCambiar: (valor: string) => void
  alBuscar: () => void
  cargando: boolean
}

export function BuscadorCatalogo({ valor, alCambiar, alBuscar, cargando }: Props) {
  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    alBuscar()
  }

  return (
    <form className="buscador" role="search" onSubmit={enviar}>
      <label htmlFor="buscador-catalogo" className="buscador__etiqueta">
        Buscar productos
      </label>
      <div className="buscador__fila">
        <input
          id="buscador-catalogo"
          type="search"
          value={valor}
          onChange={(e) => alCambiar(e.target.value)}
          placeholder="Ej.: phone, laptop, perfume…"
          autoComplete="off"
        />
        <button type="submit" className="boton boton--primario">
          {cargando ? 'Buscando…' : 'Buscar'}
        </button>
      </div>
    </form>
  )
}
