import type { ColeccionId, OrdenCatalogo } from '../../types/producto'

interface Coleccion {
  id: ColeccionId
  etiqueta: string
  /** Categoría de DummyJSON. `null` = todo el catálogo. */
  categoria: string | null
}

export const COLECCIONES: Coleccion[] = [
  { id: 'accesorios', etiqueta: 'Accesorios', categoria: 'mobile-accessories' },
  { id: 'smartphones', etiqueta: 'Smartphones', categoria: 'smartphones' },
  { id: 'portatiles', etiqueta: 'Portátiles', categoria: 'laptops' },
  { id: 'tablets', etiqueta: 'Tablets', categoria: 'tablets' },
  { id: 'todo', etiqueta: 'Todo el catálogo', categoria: null },
]

export const COLECCION_INICIAL: ColeccionId = 'accesorios'

export const ORDENES: { id: OrdenCatalogo; etiqueta: string }[] = [
  { id: 'original', etiqueta: 'Selección original' },
  { id: 'precio-asc', etiqueta: 'Precio: menor a mayor' },
  { id: 'precio-desc', etiqueta: 'Precio: mayor a menor' },
  { id: 'nombre-asc', etiqueta: 'Nombre A–Z' },
]

export function categoriaDe(id: ColeccionId): string | null {
  return COLECCIONES.find((c) => c.id === id)?.categoria ?? null
}

/** Nombre en español para mostrar la categoría de un producto. */
export function nombreCategoria(categoria: string): string {
  const conocida = COLECCIONES.find((c) => c.categoria === categoria)
  if (conocida) return conocida.etiqueta
  const texto = categoria.replace(/-/g, ' ')
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

export function esColeccion(valor: unknown): valor is ColeccionId {
  return COLECCIONES.some((c) => c.id === valor)
}

export function esOrden(valor: unknown): valor is OrdenCatalogo {
  return ORDENES.some((o) => o.id === valor)
}
