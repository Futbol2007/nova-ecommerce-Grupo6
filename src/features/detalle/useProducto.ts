import { useCallback, useEffect, useState } from 'react'
import { ErrorHttp, pedirJson } from '../../services/api'
import type { Producto } from '../../types/producto'

export type EstadoDetalle = 'cargando' | 'exito' | 'error' | 'no-encontrado'

export interface ResultadoProducto {
  estado: EstadoDetalle
  producto: Producto | null
  error: string | null
  reintentar: () => void
}

/** Lo que devolvió la última petición terminada, marcado con la clave que la originó. */
type Respuesta =
  | { clave: string; producto: Producto }
  | { clave: string; noEncontrado: true }
  | { clave: string; error: string }

/**
 * Convierte el id de la URL (texto) en un número válido para la API.
 * Solo acepta dígitos y un entero mayor que 0; si no, devuelve null.
 */
function aIdProducto(id: string | undefined): number | null {
  if (id === undefined || !/^\d+$/.test(id)) return null
  const numero = Number(id)
  return Number.isSafeInteger(numero) && numero > 0 ? numero : null
}

/**
 * Traduce el error a un mensaje en español para el usuario.
 * Sin conexión, fetch lanza un TypeError con un texto del navegador en inglés
 * ("Failed to fetch"); lo reemplazamos.
 */
function mensajeDeError(causa: unknown): string {
  if (causa instanceof TypeError) return 'No pudimos conectar con el servidor. Revisa tu conexión.'
  if (causa instanceof Error) return causa.message
  return 'Error desconocido.'
}

/**
 * Grupo 4: hook que carga la ficha de un producto. Sigue el mismo patrón de useCatalogo:
 *   1. cada ejecución del efecto crea su propio AbortController,
 *   2. la petición se hace con su signal,
 *   3. al limpiar el efecto (cambio de producto o salida de la ficha) se cancela la anterior.
 * Con esto, una respuesta atrasada de otro producto no reemplaza a la actual.
 *
 * El estado "cargando" no se almacena, se calcula: si la última respuesta
 * recibida no coincide con la clave vigente (id + intento), aún falta la nueva.
 */
export function useProducto(id: string | undefined): ResultadoProducto {
  const idProducto = aIdProducto(id)
  const [respuesta, setRespuesta] = useState<Respuesta | null>(null)
  // Cambiar este número vuelve a disparar el efecto con el mismo id.
  const [intento, setIntento] = useState(0)

  const clave = `${idProducto}|${intento}`

  useEffect(() => {
    // Id inválido: no se pide nada; el estado "no-encontrado" se deduce abajo.
    if (idProducto === null) return

    const controlador = new AbortController()

    pedirJson<Producto>(`/products/${idProducto}`, {}, controlador.signal)
      .then((producto) => {
        if (controlador.signal.aborted) return
        setRespuesta({ clave, producto })
      })
      .catch((causa: unknown) => {
        // Una petición cancelada no es un error: la reemplazó otra más nueva.
        if (controlador.signal.aborted) return
        if (causa instanceof ErrorHttp && causa.estado === 404) {
          setRespuesta({ clave, noEncontrado: true })
          return
        }
        setRespuesta({ clave, error: mensajeDeError(causa) })
      })

    return () => controlador.abort()
  }, [clave, idProducto])

  const reintentar = useCallback(() => setIntento((n) => n + 1), [])

  if (idProducto === null) {
    return { estado: 'no-encontrado', producto: null, error: null, reintentar }
  }

  const vigente = respuesta?.clave === clave ? respuesta : null
  const estado: EstadoDetalle = !vigente
    ? 'cargando'
    : 'producto' in vigente
      ? 'exito'
      : 'noEncontrado' in vigente
        ? 'no-encontrado'
        : 'error'

  return {
    estado,
    producto: vigente && 'producto' in vigente ? vigente.producto : null,
    error: vigente && 'error' in vigente ? vigente.error : null,
    reintentar,
  }
}
