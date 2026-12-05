import { useCallback, useMemo, useReducer, useState, type ReactNode } from 'react'
import { carritoReducer, ESTADO_INICIAL } from './carritoReducer'
import { ContextoCarrito, type ValorCarrito } from './contextoCarrito'
import type { ProductoEnCarrito } from './tipos'
import { PanelBolsa } from './PanelBolsa'
import './carrito.css'

/**
 * Proveedor del carrito (grupo 2).
 *
 * Flujo: catálogo/detalle → acciones (dispatch) → carritoReducer → estado
 * → Context → contador de la cabecera, líneas del panel y checkout.
 *
 * Envuelve las vistas en App.tsx, así la cabecera, el catálogo y el checkout
 * comparten la MISMA bolsa aunque no sean padre e hijo directos.
 */
export function CarritoProvider({ children }: { children: ReactNode }) {
  const [estado, dispatch] = useReducer(carritoReducer, ESTADO_INICIAL)
  const [panelAbierto, setPanelAbierto] = useState(false)

  // Valores DERIVADOS: se calculan en cada render desde las líneas.
  // No hay useEffect que copie el total a otro estado (eso podría desincronizarse).
  const unidades = estado.lineas.reduce((suma, l) => suma + l.cantidad, 0)
  const total = estado.lineas.reduce((suma, l) => suma + l.producto.price * l.cantidad, 0)

  // Funciones estables para que los botones no se re-rendericen sin necesidad.
  const agregar = useCallback((producto: ProductoEnCarrito) => {
    // Copiamos solo los campos que el carrito necesita.
    const { id, title, price, thumbnail, stock } = producto
    dispatch({ tipo: 'agregar', producto: { id, title, price, thumbnail, stock } })
  }, [])
  const cambiarCantidad = useCallback(
    (id: number, cantidad: number) => dispatch({ tipo: 'cambiarCantidad', id, cantidad }),
    [],
  )
  const retirar = useCallback((id: number) => dispatch({ tipo: 'retirar', id }), [])
  const vaciar = useCallback(() => dispatch({ tipo: 'vaciar' }), [])
  const abrirPanel = useCallback(() => setPanelAbierto(true), [])
  const cerrarPanel = useCallback(() => setPanelAbierto(false), [])

  const valor = useMemo<ValorCarrito>(
    () => ({
      lineas: estado.lineas,
      unidades,
      total,
      agregar,
      cambiarCantidad,
      retirar,
      vaciar,
      panelAbierto,
      abrirPanel,
      cerrarPanel,
    }),
    [estado.lineas, unidades, total, agregar, cambiarCantidad, retirar, vaciar, panelAbierto, abrirPanel, cerrarPanel],
  )

  return (
    <ContextoCarrito.Provider value={valor}>
      {children}
      <PanelBolsa />
    </ContextoCarrito.Provider>
  )
}
