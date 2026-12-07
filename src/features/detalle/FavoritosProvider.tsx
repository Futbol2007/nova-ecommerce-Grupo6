import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ContextoFavoritos, type ValorFavoritos } from './contextoFavoritos'
import { cargarFavoritos, guardarFavoritos } from './persistenciaFavoritos'

/**
 * Proveedor de favoritos (grupo 4). Imita a CarritoProvider:
 * estado en memoria, leído una vez de localStorage y guardado en cada cambio.
 *
 * Envuelve las rutas en App.tsx, así el detalle, la tarjeta, la cabecera y
 * la vista /favoritos comparten la MISMA lista aunque no sean padre e hijo.
 */
export function FavoritosProvider({ children }: { children: ReactNode }) {
  // Inicialización perezosa: se pasa la FUNCIÓN, no su resultado,
  // para que localStorage se lea una sola vez al montar y no en cada render.
  const [ids, setIds] = useState<number[]>(cargarFavoritos)

  // Sincronizar con un sistema EXTERNO (localStorage) sí es trabajo de un efecto.
  useEffect(() => {
    guardarFavoritos(ids)
  }, [ids])

  const esFavorito = useCallback((id: number) => ids.includes(id), [ids])

  // Actualizaciones funcionales (actual => …): no dependen de `ids`, así estas
  // funciones no cambian entre renders y no hay que listarlo como dependencia.
  const agregar = useCallback(
    (id: number) => setIds((actual) => (actual.includes(id) ? actual : [...actual, id])),
    [],
  )
  const quitar = useCallback(
    (id: number) => setIds((actual) => actual.filter((guardado) => guardado !== id)),
    [],
  )
  const alternar = useCallback(
    (id: number) =>
      setIds((actual) =>
        actual.includes(id) ? actual.filter((guardado) => guardado !== id) : [...actual, id],
      ),
    [],
  )

  const valor = useMemo<ValorFavoritos>(
    () => ({ ids, esFavorito, agregar, quitar, alternar }),
    [ids, esFavorito, agregar, quitar, alternar],
  )

  return <ContextoFavoritos.Provider value={valor}>{children}</ContextoFavoritos.Provider>
}
