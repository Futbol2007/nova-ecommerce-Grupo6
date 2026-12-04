import type { ConsultaCatalogo, RespuestaProductos } from '../types/producto'

/** Base de la API educativa. Todos los servicios parten de aquí. */
export const API_BASE_URL = 'https://dummyjson.com'

/** Error de red con el código HTTP, para que la interfaz pueda distinguirlo. */
export class ErrorHttp extends Error {
  readonly estado: number

  constructor(estado: number, mensaje: string) {
    super(mensaje)
    this.name = 'ErrorHttp'
    this.estado = estado
  }
}

type Parametros = Record<string, string | number>

/**
 * Cliente HTTP mínimo y compartido.
 * - Codifica los parámetros con URLSearchParams (espacios, tildes, &, etc.).
 * - Comprueba response.ok: fetch NO falla con 404 o 500, hay que revisarlo.
 * - Acepta un AbortSignal para poder cancelar la petición.
 */
export async function pedirJson<T>(
  ruta: string,
  parametros: Parametros = {},
  signal?: AbortSignal,
): Promise<T> {
  const url = new URL(ruta, API_BASE_URL)
  const busqueda = new URLSearchParams()
  for (const [clave, valor] of Object.entries(parametros)) {
    busqueda.set(clave, String(valor))
  }
  url.search = busqueda.toString()

  const respuesta = await fetch(url, { signal })
  if (!respuesta.ok) {
    throw new ErrorHttp(
      respuesta.status,
      `El servidor respondió ${respuesta.status} al consultar ${ruta}.`,
    )
  }
  return (await respuesta.json()) as T
}

/** Campos que necesita el catálogo; reduce el tamaño de la respuesta. */
const CAMPOS_CATALOGO =
  'id,title,description,category,price,discountPercentage,rating,stock,brand,thumbnail,images'

/**
 * Servicio de productos.
 * - Con término: GET /products/search?q=phone&limit=6&skip=0
 * - Sin término: GET /products?limit=6&skip=6
 */
export function obtenerProductos(
  { termino, pagina, porPagina }: ConsultaCatalogo,
  signal?: AbortSignal,
): Promise<RespuestaProductos> {
  const paginacion = {
    limit: porPagina,
    skip: (pagina - 1) * porPagina,
    select: CAMPOS_CATALOGO,
  }
  const texto = termino.trim()

  if (texto) {
    return pedirJson<RespuestaProductos>('/products/search', { q: texto, ...paginacion }, signal)
  }
  return pedirJson<RespuestaProductos>('/products', paginacion, signal)
}
