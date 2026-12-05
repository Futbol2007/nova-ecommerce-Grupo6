# NOVA · ecommerce del curso de Frontend

Proyecto acumulativo de las exposiciones de los módulos 4, 5 y 6. Cada grupo
añade una funcionalidad a la misma tienda mediante **fork + pull request**.
El **grupo 1** creó la base (este repositorio), el catálogo y los contratos
compartidos, y coordina la integración.

- Stack: **React 19 + TypeScript + Vite**
- API: [DummyJSON](https://dummyjson.com/docs/products) (educativa: los POST/PUT/DELETE no persisten)

---

## 1. Instalar y ejecutar en VS Code

Requisitos: [Node.js 20 o superior](https://nodejs.org) y [Git](https://git-scm.com).

```bash
git clone https://github.com/<tu-usuario>/nova-ecommerce.git   # tu fork
cd nova-ecommerce
code .                # abre VS Code
npm install           # instala dependencias
npm run dev           # http://localhost:5173
```

| Comando           | Qué hace                                   |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Servidor de desarrollo con recarga en vivo |
| `npm run build`   | Revisa tipos (`tsc`) y genera `dist/`      |
| `npm run lint`    | Linter (oxlint)                            |
| `npm run preview` | Sirve el build de producción               |

Antes de abrir un pull request, `npm run build` y `npm run lint` deben pasar sin errores.

---

## 2. Estructura

```
nova-ecommerce/
├── src/
│   ├── app/            App.tsx: rutas y proveedores
│   ├── components/     interfaz compartida (Cabecera, formato de precios)
│   ├── features/
│   │   ├── catalogo/   grupo 1: búsqueda, paginación, useCatalogo
│   │   ├── carrito/    grupo 2
│   │   ├── checkout/   grupo 3
│   │   ├── detalle/    grupo 4
│   │   └── cuenta/     grupo 5
│   ├── services/       api.ts: cliente HTTP compartido
│   ├── types/          producto.ts: contratos compartidos
│   └── styles/         estilos globales de la tienda
├── docs/               arquitectura y mediciones
└── README.md
```

Flujo de datos: **Interfaz → hooks (catálogo, sesión…) → `services/api.ts` → DummyJSON**.
Más detalle en [`docs/arquitectura.md`](docs/arquitectura.md).

---

## 3. Contratos compartidos

No redefinan estos tipos ni hagan `fetch` directo: importen desde aquí.

### `src/types/producto.ts`

```ts
interface Producto {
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

interface RespuestaPaginada<T> {
  products: T[]
  total: number   // total de resultados de la consulta
  skip: number    // desplazamiento
  limit: number   // tamaño de página
}

type RespuestaProductos = RespuestaPaginada<Producto>
```

### `src/services/api.ts`

| Exportación                              | Uso                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------ |
| `API_BASE_URL`                           | `https://dummyjson.com`                                                        |
| `pedirJson<T>(ruta, parametros, signal)` | GET genérico: codifica parámetros, comprueba `response.ok`, acepta `AbortSignal` |
| `obtenerProductos(consulta, signal)`     | Página del catálogo (`/products`, `/products/search` o `/products/category/…`) |
| `ErrorHttp`                              | Error con el código HTTP en `.estado`                                          |

Ejemplo para otro grupo (p. ej. detalle):

```ts
import { pedirJson } from '../../services/api'
import type { Producto } from '../../types/producto'

const producto = await pedirJson<Producto>(`/products/${id}`, {}, signal)
```

### Consulta del catálogo

```ts
type ColeccionId = 'accesorios' | 'smartphones' | 'portatiles' | 'tablets' | 'todo'
type OrdenCatalogo = 'original' | 'precio-asc' | 'precio-desc' | 'nombre-asc'

interface ConsultaCatalogo {
  termino: string
  coleccion: ColeccionId
  orden: OrdenCatalogo
  precioMaximo: number | null   // null = sin límite
  pagina: number                // desde 1
  porPagina: number             // 8 en la tienda
}
```

Colecciones ↔ categorías de DummyJSON (`src/features/catalogo/colecciones.ts`):
Accesorios = `mobile-accessories`, Smartphones = `smartphones`, Portátiles = `laptops`,
Tablets = `tablets`, Todo el catálogo = todas.

### Hooks del catálogo

```ts
// Estado de los filtros (vive en App.tsx y lo comparten cabecera, menú, banners y catálogo)
const control = useFiltrosCatalogo()
control.filtros            // lo solicitado: { termino, coleccion, orden, precioMaximo, pagina }
control.texto              // lo escrito en el buscador (pasa a `termino` tras 350 ms)
control.cambiarColeccion('smartphones')
control.restablecer()

// Datos
const { productos, total, totalPaginas, estado, error, reintentar } =
  useCatalogo({ ...control.filtros, porPagina: 8 })
// estado: 'cargando' | 'exito' | 'error'
```

Otros: `formatearPrecio(valor)` en `src/components/formato.ts` ("USD 99,99").
Los filtros se guardan en `localStorage` con la clave `nova:ultima-busqueda`.
Si guardan algo en `localStorage`, usen el prefijo `nova:`.

---

### Espacios en la tarjeta de producto (grupos 2, 8 y 9)

`TarjetaProducto` (`src/features/catalogo/TarjetaProducto.tsx`) tiene dos huecos
opcionales para que **nadie tenga que editar la tarjeta**:

| Prop          | Dónde aparece                              | Para quién                                   |
| ------------- | ------------------------------------------ | -------------------------------------------- |
| `acciones`    | Junto al precio (se acomodan en fila)      | Grupo 2 (Agregar) y grupo 8 (Comparar)       |
| `sobreImagen` | Esquina superior derecha de la imagen      | Grupo 9 (botón de favorito)                  |

Cada grupo crea su botón **en su propia carpeta** y solo lo pasa desde
`src/features/catalogo/Catalogo.tsx`, donde se dibujan las tarjetas:

```tsx
<TarjetaProducto
  producto={producto}
  sobreImagen={<BotonFavorito producto={producto} />}   // grupo 9
  acciones={
    <>
      <BotonAgregar producto={producto} />              {/* grupo 2 */}
      <BotonComparar producto={producto} />             {/* grupo 8 */}
    </>
  }
/>
```

Si dos grupos tocan esa misma línea, el conflicto es de una sola línea y se
resuelve dejando los dos botones dentro del fragmento `<>…</>`.

---

## 4. Cómo contribuir (fork + pull request)

1. **Fork**: en GitHub, botón *Fork* de este repositorio.
2. **Clonar tu fork** y conectar el repositorio principal como `upstream`:
   ```bash
   git clone https://github.com/<tu-usuario>/nova-ecommerce.git
   cd nova-ecommerce
   git remote add upstream https://github.com/Sperezz33/nova-ecommerce.git
   ```
3. **Actualizar antes de empezar** (y antes de abrir el PR):
   ```bash
   git checkout main
   git pull upstream main
   git push origin main
   ```
4. **Trabajar en una rama propia**, con nombre `grupo-N/tema`:
   ```bash
   git checkout -b grupo-2/carrito
   ```
5. **Commits pequeños y claros**, por ejemplo: `feat(carrito): agrega CarritoProvider`.
6. **Subir y abrir el PR** hacia `main` del repositorio principal:
   ```bash
   git push -u origin grupo-2/carrito
   ```
   En GitHub: *Compare & pull request*. En la descripción indiquen grupo, integrantes,
   qué agregaron y cómo probarlo.
7. El grupo 1 revisa e integra. Si hay conflictos, actualicen con `upstream` (paso 3)
   y hagan merge de `main` en su rama.

### Reglas para no pisarnos

- Cada grupo trabaja dentro de **su carpeta** en `src/features/`.
- Los cambios a archivos compartidos (`types/`, `services/`, `app/App.tsx`,
  `styles/global.css`) deben ser **mínimos** y explicarse en el PR.
- No cambiar la forma de `Producto` ni de `RespuestaPaginada` sin avisar a todos.
- No subir `node_modules/`, `dist/` ni archivos `.env`.

---

## 5. Grupos y temas

| Grupo     | Tema                                              | Carpeta              |
| --------- | ------------------------------------------------- | -------------------- |
| 1         | Hooks y consumo de API: catálogo vivo y búsqueda  | `features/catalogo`  |
| 2         | Estado global con Context y useReducer            | `features/carrito`   |
| 3         | Formularios de compra con React Hook Form y Zod   | `features/checkout`  |
| 4         | Navegación, detalle y rendering                   | `features/detalle`   |
| 5         | Autenticación y sesiones de prueba                | `features/cuenta`    |
| 6         | Performance web y medición reproducible           | `docs/`              |
| 7         | Pruebas automatizadas con Playwright              | `tests/`             |
| Tema 8    | Comparador de productos                           | por definir          |
| Tema 9    | Favoritos y persistencia local                    | por definir          |
| Tema 10   | Historial de vistos y recomendaciones             | por definir          |

---

## 6. Alcance

DummyJSON es una API educativa: los cambios simulados no se guardan. El carrito
vive en el estado del cliente, la autenticación usa solo credenciales ficticias
de la documentación y ninguna vista representa pagos reales.
