import type { ColeccionId, OrdenCatalogo } from '../../types/producto'
import { COLECCION_INICIAL, esColeccion, esOrden } from './colecciones'

/** Guarda la última búsqueda y filtros para recuperarlos al volver a la tienda. */
const CLAVE = 'nova:ultima-busqueda'

export interface FiltrosCatalogo {
  termino: string
  coleccion: ColeccionId
  orden: OrdenCatalogo
  precioMaximo: number | null
  pagina: number
}

export const FILTROS_INICIALES: FiltrosCatalogo = {
  termino: '',
  coleccion: COLECCION_INICIAL,
  orden: 'original',
  precioMaximo: null,
  pagina: 1,
}

export function leerUltimaBusqueda(): FiltrosCatalogo {
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as Partial<FiltrosCatalogo> | null
    if (!g || typeof g !== 'object') return FILTROS_INICIALES
    return {
      termino: typeof g.termino === 'string' ? g.termino : '',
      coleccion: esColeccion(g.coleccion) ? g.coleccion : COLECCION_INICIAL,
      orden: esOrden(g.orden) ? g.orden : 'original',
      precioMaximo:
        typeof g.precioMaximo === 'number' && g.precioMaximo > 0 ? g.precioMaximo : null,
      pagina: typeof g.pagina === 'number' && Number.isInteger(g.pagina) && g.pagina > 0 ? g.pagina : 1,
    }
  } catch {
    return FILTROS_INICIALES
  }
}

export function guardarUltimaBusqueda(filtros: FiltrosCatalogo): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(filtros))
  } catch {
    // Sin almacenamiento disponible (modo privado, cuota llena): no es crítico.
  }
}
