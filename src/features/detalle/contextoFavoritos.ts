import { createContext, useContext } from 'react'

/** Lo que cualquier componente puede leer y hacer con los favoritos. */
export interface ValorFavoritos {
  /** Ids de los productos guardados, en el orden en que se agregaron. */
  ids: number[]
  /** ¿Este producto está en favoritos? */
  esFavorito: (id: number) => boolean
  agregar: (id: number) => void
  quitar: (id: number) => void
  /** Si está, lo quita; si no está, lo agrega (lo usa el botón con aria-pressed). */
  alternar: (id: number) => void
}

/**
 * Contexto de favoritos (grupo 4). Arranca en null para detectar el uso
 * fuera del proveedor. Vive en un archivo .ts separado del proveedor porque
 * un archivo con componentes solo debe exportar componentes (react/only-export-components).
 */
export const ContextoFavoritos = createContext<ValorFavoritos | null>(null)

/** Hook para usar los favoritos desde cualquier componente dentro de <FavoritosProvider>. */
export function useFavoritos(): ValorFavoritos {
  const valor = useContext(ContextoFavoritos)
  if (!valor) {
    throw new Error('useFavoritos debe usarse dentro de <FavoritosProvider>.')
  }
  return valor
}
