import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { carritoReducer } from './carritoReducer'
import { ContextoCarrito, type AvisoCarrito, type ValorCarrito } from './contextoCarrito'
import { cargarCarrito, guardarCarrito } from './persistencia'
import type { ProductoEnCarrito } from './tipos'
import { PanelBolsa } from './PanelBolsa'
import { AvisoBolsa } from './AvisoBolsa'
import './carrito.css'

/** Cuánto dura visible el aviso "añadido a tu bolsa". */
const DURACION_AVISO_MS = 3000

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
  // Inicialización perezosa: lee localStorage una sola vez al montar.
  const [estado, dispatch] = useReducer(carritoReducer, undefined, cargarCarrito)
  const [panelAbierto, setPanelAbierto] = useState(false)
  const [aviso, setAviso] = useState<AvisoCarrito | null>(null)

  // Valores DERIVADOS: se calculan en cada render desde las líneas.
  // No hay useEffect que copie el total a otro estado (eso podría desincronizarse).
  const unidades = estado.lineas.reduce((suma, l) => suma + l.cantidad, 0)
  const total = estado.lineas.reduce((suma, l) => suma + l.producto.price * l.cantidad, 0)

  // Sincronizar con un sistema EXTERNO (localStorage) sí es trabajo de un efecto.
  useEffect(() => {
    guardarCarrito(estado.lineas)
  }, [estado.lineas])

  // El aviso se oculta solo. Cada aviso nuevo reinicia el temporizador.
  useEffect(() => {
    if (!aviso) return
    const temporizador = window.setTimeout(() => setAviso(null), DURACION_AVISO_MS)
    return () => window.clearTimeout(temporizador)
  }, [aviso])

  /** Unidades de un producto que ya están en la bolsa (0 si no está). */
  const cantidadDe = useCallback(
    (id: number) => estado.lineas.find((l) => l.producto.id === id)?.cantidad ?? 0,
    [estado.lineas],
  )

  const agregar = useCallback(
    (producto: ProductoEnCarrito) => {
      const { id, title, price, thumbnail, stock } = producto

      // Tope de stock: no despachamos y avisamos al usuario.
      if (cantidadDe(id) >= stock) {
        setAviso({ id: Date.now(), texto: `Ya tienes todas las unidades disponibles de ${title}.` })
        return
      }

      // Copiamos solo los campos que el carrito necesita.
      dispatch({ tipo: 'agregar', producto: { id, title, price, thumbnail, stock } })
      setAviso({ id: Date.now(), texto: `${title} añadido a tu bolsa.` })
      setPanelAbierto(true)
    },
    [cantidadDe],
  )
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
      cantidadDe,
      agregar,
      cambiarCantidad,
      retirar,
      vaciar,
      panelAbierto,
      abrirPanel,
      cerrarPanel,
      aviso,
    }),
    [estado.lineas, unidades, total, cantidadDe, agregar, cambiarCantidad, retirar, vaciar, panelAbierto, abrirPanel, cerrarPanel, aviso],
  )

  return (
    <ContextoCarrito.Provider value={valor}>
      {children}
      <PanelBolsa />
      {/* Con el panel cerrado, el aviso se muestra sobre la tienda. */}
      {!panelAbierto && <AvisoBolsa />}
    </ContextoCarrito.Provider>
  )
}
