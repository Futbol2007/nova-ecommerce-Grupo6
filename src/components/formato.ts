const formatoPrecio = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Formato de precio compartido por toda la tienda: "USD 99,99". */
export function formatearPrecio(valor: number): string {
  return `USD ${formatoPrecio.format(valor)}`
}
