/**
 * Contratos compartidos del catálogo (definidos por el grupo 1).
 *
 * Reflejan la forma de los datos que devuelve DummyJSON. Los demás grupos
 * (carrito, detalle, favoritos, comparador…) deben reutilizar estos tipos en
 * lugar de declarar los suyos, para que todos hablen del mismo "Producto".
 */

/** Un producto tal como lo entrega https://dummyjson.com/products */
export interface Producto {
  id: number
  title: string
  description: string
  category: string
  price: number
  discountPercentage: number
  rating: number
  stock: number
  brand?: string
  thumbnail: string
  images: string[]
}

/**
 * Respuesta paginada de DummyJSON.
 * - `total`: cuántos elementos hay en total para la consulta.
 * - `skip`: cuántos se saltaron (desplazamiento).
 * - `limit`: cuántos se pidieron por página.
 */
export interface RespuestaPaginada<T> {
  products: T[]
  total: number
  skip: number
  limit: number
}

/** Atajo para la respuesta de los endpoints de productos. */
export type RespuestaProductos = RespuestaPaginada<Producto>

/** Parámetros con los que la interfaz pide una página del catálogo. */
export interface ConsultaCatalogo {
  /** Texto a buscar. Vacío = todo el catálogo. */
  termino: string
  /** Página empezando en 1. */
  pagina: number
  /** Productos por página. */
  porPagina: number
}
