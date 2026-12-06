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
 * Así "/producto/abc", "/producto/0" o "/producto/-3" no hacen petición.
 */
function aIdProducto(id: string | undefined): number | null {
  if (id === undefined || !/^\d+$/.test(id)) return null
  const numero = Number(id)
  return Number.isSafeInteger(numero) && numero > 0 ? numero : null
}

/**
 * Grupo 4: hook de la ficha de producto. Imita a useCatalogo:
 *   1. un AbortController por efecto,
 *   2. la petición lleva su signal,
 *   3. la limpieza aborta la anterior (al cambiar de producto o salir de la ficha).
 * Así la respuesta de un producto viejo nunca pisa a la del nuevo.
 *
 * "cargando" no se guarda: se deduce. Si la última respuesta no corresponde
 * a la clave actual (id + intento), todavía estamos esperando.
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
        setRespuesta({
          clave,
          error: causa instanceof Error ? causa.message : 'Error desconocido.',
        })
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