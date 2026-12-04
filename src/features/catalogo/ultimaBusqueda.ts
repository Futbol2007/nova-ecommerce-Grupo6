/** Guarda la última búsqueda para recuperarla al volver a abrir la tienda. */
const CLAVE = 'nova:ultima-busqueda'

export interface UltimaBusqueda {
  termino: string
  pagina: number
}

export function leerUltimaBusqueda(): UltimaBusqueda {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Partial<UltimaBusqueda> | null
    return {
      termino: typeof guardado?.termino === 'string' ? guardado.termino : '',
      pagina: Number.isInteger(guardado?.pagina) && guardado!.pagina! > 0 ? guardado!.pagina! : 1,
    }
  } catch {
    return { termino: '', pagina: 1 }
  }
}

export function guardarUltimaBusqueda(busqueda: UltimaBusqueda): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(busqueda))
  } catch {
    // Sin almacenamiento disponible (modo privado, cuota llena): no es crítico.
  }
}
