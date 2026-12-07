/** Clave en localStorage de los favoritos (prefijo nova: como el resto de la tienda). */
export const CLAVE_FAVORITOS = 'nova:favoritos'

/** ¿Es un id de producto válido? Entero mayor que 0, como los de DummyJSON. */
function esIdValido(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor) && valor > 0
}

/**
 * Lista inicial de favoritos: lo guardado en localStorage o una lista vacía.
 * Se usa como inicialización perezosa de useState, así solo se lee una vez al montar.
 * Descarta lo que no sirva (datos viejos o editados a mano) y quita duplicados.
 */
export function cargarFavoritos(): number[] {
  try {
    const guardado = localStorage.getItem(CLAVE_FAVORITOS)
    if (!guardado) return []
    const ids: unknown = JSON.parse(guardado)
    if (!Array.isArray(ids)) return []
    // Set elimina repetidos y conserva el orden en que se guardaron.
    return [...new Set(ids.filter(esIdValido))]
  } catch {
    // Navegación privada, JSON roto o storage bloqueado: empezamos sin favoritos.
    return []
  }
}

/** Guarda la lista de ids. Si falla, los favoritos siguen funcionando en memoria. */
export function guardarFavoritos(ids: number[]): void {
  try {
    localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(ids))
  } catch {
    // Sin espacio o storage bloqueado: no rompemos la tienda por esto.
  }
}
