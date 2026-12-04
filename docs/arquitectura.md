# Arquitectura

## Visión general

```
Interfaz (features/*)  →  hooks (useCatalogo, sesión…)  →  services/api.ts  →  DummyJSON
```

- **Interfaz**: componentes de cada funcionalidad. No hacen `fetch` directamente.
- **Hooks**: encapsulan el estado de la petición (cargando / éxito / error), la
  cancelación y el reintento.
- **Servicio HTTP** (`services/api.ts`): un solo lugar para la URL base, la
  codificación de parámetros y la comprobación de `response.ok`.
- **Contratos** (`types/`): tipos que comparten todos los grupos.

Planeado por los siguientes grupos: el proveedor del carrito envuelve las vistas
en `app/App.tsx`; detalle y favoritos comparten el `id` de `Producto`; checkout
consume el carrito; la cuenta controla el acceso de práctica.

## Catálogo (grupo 1)

```
BuscadorCatalogo ─┐
PaginacionCatalogo┴→ Catalogo (termino, pagina) → useCatalogo → obtenerProductos → DummyJSON
                                     ↑                  │
                          localStorage                  ↓
                     (nova:ultima-busqueda)   EsqueletoCatalogo | ErrorCatalogo
                                              | SinResultados | TarjetaProducto[]
```

### Dónde vive cada estado

| Estado                         | Dónde                         | Por qué                                                                   |
| ------------------------------ | ----------------------------- | ------------------------------------------------------------------------- |
| `texto` (lo escrito)           | `Catalogo`                    | Cambia en cada tecla; no debe lanzar peticiones.                          |
| `termino`, `pagina` (lo pedido) | `Catalogo`                   | Cambia al enviar el formulario o al paginar; se guarda en `localStorage`. |
| respuesta / error              | `useCatalogo`                 | Detalle de la red: la vista solo consume el resultado.                    |
| `cargando`                     | derivado en `useCatalogo`     | Es "la respuesta guardada no corresponde a la consulta actual".           |
| `intento`                      | `useCatalogo`                 | Contador que vuelve a disparar el efecto con **Reintentar**.              |

### Cancelación de peticiones

Cada ejecución del efecto crea un `AbortController`. Si cambian `termino`,
`pagina` o `intento` (o el componente se desmonta), la limpieza llama a
`abort()`. Una petición abortada:

- rechaza con `AbortError`, y el `catch` la ignora (`if (signal.aborted) return`);
- nunca llama a `setRespuesta`, así que no puede cambiar el error ni el estado de carga.

Además, cada respuesta guarda la `clave` de la consulta que la originó. Si llega
una respuesta con otra clave, no se muestra.

### Endpoints usados

| Caso         | Petición                                         |
| ------------ | ------------------------------------------------ |
| Con búsqueda | `GET /products/search?q=phone&limit=6&skip=0`    |
| Sin búsqueda | `GET /products?limit=6&skip=6`                   |

`skip = (pagina - 1) * limit`. `total` viene en la respuesta y define
`totalPaginas = ceil(total / limit)`.
