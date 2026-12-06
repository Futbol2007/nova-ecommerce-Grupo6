import { useState, type FormEvent, type ReactNode } from 'react'
import { Logo } from './Logo'
import { IconoLupa } from './IconoLupa'

interface Props {
  /** Se llama al enviar el buscador de la cabecera. */
  alBuscar: (termino: string) => void
  /** Menú de colecciones (u otra navegación) bajo la cabecera. */
  children?: ReactNode
  /** Botones a la derecha de la cabecera (grupo 2: bolsa; grupo 5: cuenta). */
  acciones?: ReactNode
}

export function Cabecera({ alBuscar, children, acciones }: Props) {
  const [termino, setTermino] = useState('')

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    alBuscar(termino)
  }

  return (
    <header className="cabecera">
      <div className="barra-superior">
        <div className="contenedor barra-superior__fila">
          <span>Compra de práctica · Precios en USD</span>
          <a href="https://github.com/Sperezz33/nova-ecommerce#readme" target="_blank" rel="noreferrer">
            Proyecto del curso / 10 exposiciones
          </a>
        </div>
      </div>

      <div className="contenedor cabecera__fila">
        <Logo />
        <form className="cabecera__buscador" role="search" onSubmit={enviar}>
          <IconoLupa />
          <input
            type="text"
            aria-label="Buscar en la tienda"
            placeholder="Busca un producto, una marca…"
            value={termino}
            onChange={(e) => setTermino(e.target.value)}
          />
        </form>
        <div className="cabecera__acciones">{acciones}</div>
      </div>

      {children}
    </header>
  )
}
