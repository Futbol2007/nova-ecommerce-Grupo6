import type { EstadoCarrito, LineaCarrito } from './tipos'
import { ESTADO_INICIAL } from './carritoReducer'

/** Clave en localStorage acordada con el grupo 1. */
export const CLAVE_CARRITO = 'nova:carrito'

/** ¿Parece una línea válida? Protege contra datos viejos o editados a mano. */
function esLineaValida(valor: unknown): valor is LineaCarrito {
  if (typeof valor !== 'object' || valor === null) return false
  const { producto, cantidad } = valor as Partial<LineaCarrito>
  return (
    typeof cantidad === 'number' &&
    cantidad >= 1 &&
    typeof producto === 'object' &&
    producto !== null &&
    typeof producto.id === 'number' &&
    typeof producto.title === 'string' &&
    typeof producto.price === 'number' &&
    typeof producto.stock === 'number'
  )
}

/**
 * Estado inicial del reducer: lo guardado en localStorage o la bolsa vacía.
 * Se usa como tercer argumento de useReducer (inicialización perezosa),
 * así solo se lee una vez al montar, no en cada render.
 */
export function cargarCarrito(): EstadoCarrito {
  try {
    const guardado = localStorage.getItem(CLAVE_CARRITO)
    if (!guardado) return ESTADO_INICIAL
    const lineas: unknown = JSON.parse(guardado)
    return Array.isArray(lineas) ? { lineas: lineas.filter(esLineaValida) } : ESTADO_INICIAL
  } catch {
    // Navegación privada, JSON roto o storage bloqueado: empezamos vacíos.
    return ESTADO_INICIAL
  }
}

/** Guarda solo las líneas (lo único que es estado; el total se deriva). */
export function guardarCarrito(lineas: LineaCarrito[]): void {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(lineas))
  } catch {
    // Si no se puede guardar, la bolsa sigue funcionando en memoria.
  }
}
