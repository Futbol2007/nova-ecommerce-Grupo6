# NOVA · ecommerce del curso de Frontend

Proyecto acumulativo de las exposiciones de los módulos 4, 5 y 6. Cada grupo
añade una funcionalidad a la misma tienda mediante **fork + pull request**.
El **grupo 1** creó la base (este repositorio), el catálogo y los contratos
compartidos, y coordina la integración.

- Stack: **React 19 + TypeScript + Vite**
- API: [DummyJSON](https://dummyjson.com/docs/products) (educativa: los POST/PUT/DELETE no persisten)

---

## 1. Instalar y ejecutar en VS Code

Requisitos: [Node.js](https://nodejs.org) 20.19 o superior (recomendado 22, el de `.nvmrc`)
y [Git](https://git-scm.com). En VS Code instalen la extensión **EditorConfig** (la sugiere
al abrir el proyecto) para respetar el formato de `.editorconfig`.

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
Al abrir el PR, GitHub Actions los vuelve a correr solo (`.github/workflows/ci.yml`)
y el PR muestra ✅ o ❌; el grupo 1 igual revisa cada PR a mano.

---

## 2. Estructura

```
nova-ecommerce/
├── .github/workflows/  ci.yml: build y lint automáticos en cada PR
├── src/
│   ├── main.tsx        punto de entrada: BrowserRouter > App
│   ├── app/            App.tsx: proveedores, cabecera y rutas
│   ├── components/     interfaz compartida (Cabecera, Logo, formato de precios)
│   ├── features/
│   │   ├── catalogo/   grupo 1: búsqueda, filtros, paginación, useCatalogo
│   │   ├── carrito/    grupo 2: CarritoProvider, bolsa lateral
│   │   ├── checkout/   grupo 3: formulario de pago y confirmación
│   │   ├── detalle/    grupo 4: detalle de producto y favoritos
│   │   ├── cuenta/     grupo 5: login y sesión de prueba
│   │   └── mediciones/ grupo 6: registro de mediciones de rendimiento
│   ├── services/       api.ts: cliente HTTP compartido
│   ├── types/          producto.ts: contratos compartidos
│   └── styles/         estilos globales de la tienda
├── docs/               arquitectura.md y mediciones.md (grupo 6)
├── .editorconfig       formato común (LF, 2 espacios, salto final)
├── .nvmrc              versión de Node recomendada
└── README.md
```

Flujo de datos: **Interfaz → hooks y proveedores (catálogo, carrito, favoritos, sesión) → `services/api.ts` → DummyJSON**.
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

| Exportación                                          | Uso                                                                                  |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `API_BASE_URL`                                       | `https://dummyjson.com`                                                              |
| `pedirJson<T>(ruta, parametros, signal, cabeceras?)` | GET genérico: codifica parámetros, comprueba `response.ok`, acepta `AbortSignal` y cabeceras opcionales (p. ej. `Authorization: Bearer …`) |
| `enviarJson<T>(ruta, cuerpo)`                        | POST con cuerpo JSON; comprueba `response.ok` igual que `pedirJson` (checkout y login) |
| `obtenerProductos(consulta, signal)`                 | Página del catálogo (`/products`, `/products/search` o `/products/category/…`)       |
| `ErrorHttp`                                          | Error con el código HTTP en `.estado` (p. ej. 404, 400, 401)                         |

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
Los filtros se guardan en `localStorage` (ver [claves](#claves-de-localstorage)).

### Rutas

El router está en `main.tsx` (`BrowserRouter`) y las rutas en `app/App.tsx`.
La cabecera y el pie no cambian al navegar. Salvo `/`, cada vista se carga
con `React.lazy` al entrar a su ruta (grupo 6); mientras llega se ve
"Cargando vista…". Una vista nueva se agrega igual:

```tsx
const MiVista = lazy(() => import('../features/…/MiVista').then((m) => ({ default: m.MiVista })))
```

| Ruta            | Vista                                   | Grupo |
| --------------- | --------------------------------------- | ----- |
| `/`             | Destacados y catálogo                   | 1     |
| `/producto/:id` | Detalle del producto (404 si no existe) | 4     |
| `/favoritos`    | Productos guardados                     | 4     |
| `/pago`         | Checkout y confirmación del pedido      | 3     |
| `/cuenta`       | Login de prueba y perfil                | 5     |
| `/mediciones`   | Registro de mediciones de rendimiento   | 6     |

Para enlazar usen `<Link to="…">` de `react-router`, no `<a href>` (recargaría la página).

### Estado compartido (proveedores y hooks)

En `App.tsx` los proveedores envuelven la cabecera, las rutas y el pie:
`CarritoProvider > FavoritosProvider > SesionProvider`. Cualquier vista puede
usar sus hooks; fuera del proveedor lanzan un error.

| Hook               | Grupo | Archivo                                | Qué da                                                                                           |
| ------------------ | ----- | -------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `useCarrito()`     | 2     | `features/carrito/contextoCarrito.ts`  | `lineas`, `unidades`, `total`, `cantidadDe(id)`, `agregar`, `cambiarCantidad`, `retirar`, `vaciar`, `abrirPanel`, `cerrarPanel` |
| `useFavoritos()`   | 4     | `features/detalle/contextoFavoritos.ts` | `ids`, `esFavorito(id)`, `agregar`, `quitar`, `alternar`                                          |
| `useSesion()`      | 5     | `features/cuenta/contextoSesion.ts`    | `estado`, `perfil`, `haySesion`, `iniciarSesion`, `verificarPerfil`, `cerrarSesion`             |

### Claves de `localStorage`

Todas llevan el prefijo `nova:`. Si guardan algo nuevo, usen ese prefijo.

| Clave                  | Qué guarda                                  | Grupo |
| ---------------------- | ------------------------------------------- | ----- |
| `nova:ultima-busqueda` | Filtros del catálogo                        | 1     |
| `nova:carrito`         | Líneas de la bolsa                          | 2     |
| `nova:favoritos`       | IDs de productos favoritos (`[99, 121, 7]`) | 4     |
| `nova:mediciones-rendimiento` | Mediciones escritas a mano en `/mediciones` | 6 |

La sesión **no** se guarda: el token vive solo en memoria (ver [Sesión](#sesión-de-prueba)).

---

### Espacios en la tarjeta de producto

`TarjetaProducto` (`src/features/catalogo/TarjetaProducto.tsx`) tiene dos huecos
opcionales para que **nadie tenga que editar la tarjeta** al agregarle botones:

| Prop          | Dónde aparece                              | Para quién                                   |
| ------------- | ------------------------------------------ | -------------------------------------------- |
| `acciones`    | Junto al precio (se acomodan en fila)      | Grupo 2 (botón Agregar)                      |
| `sobreImagen` | Esquina superior derecha de la imagen      | Grupo 4 (corazón de favorito en `/favoritos`) |

Cada grupo crea su botón **en su propia carpeta** y solo lo pasa a la tarjeta
desde la vista que la dibuja (`Catalogo.tsx` o `Favoritos.tsx`):

```tsx
<TarjetaProducto
  producto={producto}
  sobreImagen={<BotonFavorito id={producto.id} />}   // grupo 4
  acciones={<BotonAgregar producto={producto} />}    // grupo 2
/>
```

Si se necesita más de un botón en el mismo espacio, se agrupan en un
fragmento: `acciones={<><BotonA /><BotonB /></>}`.

### Acciones de la cabecera

`Cabecera` recibe la prop `acciones`, que se dibuja a la derecha del buscador.
Hoy tiene, en este orden: **favoritos** (grupo 4), **bolsa** (grupo 2) y **cuenta**
(grupo 5). Los estilos del espacio (`.cabecera__acciones`) están en
`styles/global.css` y funcionan con cualquier botón, también en móvil.

### Favoritos

Los implementa el **grupo 4**: una lista de IDs numéricos en `nova:favoritos`
y el hook `useFavoritos()`. La vista `/favoritos` pide cada producto por su ID
y omite los que ya no existen (404).

### Sesión de prueba

La implementa el **grupo 5** en `/cuenta`:

- Login con `POST /auth/login` y perfil con `GET /auth/me` (`Authorization: Bearer`).
- Usuario de prueba de DummyJSON: `emilys` / `emilyspass`. No usen credenciales reales.
- El token vive **solo en memoria** (`useRef` en `SesionProvider`): no se muestra,
  no va a `localStorage` y se pierde al recargar.
- `useSesion().estado`: `'invitado' | 'comprobando' | 'autenticado' |
  'credenciales-incorrectas' | 'sesion-invalida' | 'error-conexion'`.
- "Cerrar sesión local" borra el estado del navegador; no revoca el token en el servidor.

### Rendimiento

Lo trabaja el **grupo 6**. El protocolo (build de producción, Lighthouse,
`web-vitals` para INP, 3 corridas y mediana) y los resultados están en
[`docs/mediciones.md`](docs/mediciones.md). La vista `/mediciones` sirve
para anotar los valores antes y después.

Mejora aplicada: carga diferida de rutas. El JS que descarga la portada pasó
de 422 kB a 288 kB (131 → 91 kB con gzip), según `npm run build`.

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

Son 6 grupos. Los temas 7 a 10 de la guía (Playwright, comparador, favoritos
como tema aparte e historial) no se desarrollan en este proyecto.

---

## 6. Alcance

DummyJSON es una API educativa: los cambios simulados no se guardan. El carrito
vive en el estado del cliente, la autenticación usa solo credenciales ficticias
de la documentación y ninguna vista representa pagos reales.
