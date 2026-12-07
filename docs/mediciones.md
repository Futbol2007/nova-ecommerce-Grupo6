# Mediciones de rendimiento

Este protocolo compara el build de producción integrado con el mismo build después de una mejora. Mantiene la consulta del catálogo en 8 productos por página y usa DummyJSON en ambos casos. No use `npm run dev` para medir.

## Entorno y método

- Navegador observado en este equipo: Google Chrome **158.0.8127.38** en Windows. Comprueba la versión de tu equipo en `chrome://version` y anótala al completar resultados.
- Herramienta de laboratorio: Lighthouse **12.8.2**, lanzado por CLI en Chrome incógnito/headless.
- Dispositivo móvil: emulación móvil de Lighthouse con throttling simulado (`mobile`, `simulate`).
- Escritorio: preset `desktop`, throttling `provided` (sin throttling simulado).
- Corridas: **3 por cada ruta y modo**. Reporta la mediana, no la mejor corrida.
- Cada auditoría inicia una sesión de Chrome aislada. Lighthouse limpia el almacenamiento y la caché antes de medir. Mantén el mismo equipo, versión de Chrome, red y dataset entre antes y después.
- Rutas: `/`, `/producto/1`, `/favoritos` y `/cuenta`. En `/favoritos`, el estado inicial sin favoritos se conserva en ambas comparaciones.

Lighthouse es una medición de laboratorio. Su **TBT** estima bloqueo del hilo principal durante esa corrida; no es **INP**. INP mide las interacciones durante la vida de la página y se debe observar con `web-vitals`. No hay suficientes datos de campo de usuarios reales para esta tienda.

## Reproducir Lighthouse

En PowerShell, desde la raíz del repositorio:

```powershell
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
```

Deja `preview` ejecutándose. En otra terminal PowerShell, ejecuta las 24 corridas (4 rutas × 2 modos × 3 corridas). `npx` descarga la versión fijada de Lighthouse si aún no está en la caché de npm:

```powershell
$base = 'http://127.0.0.1:4173'
$rutas = @('/', '/producto/1', '/favoritos', '/cuenta')
$directorio = '.\docs\resultados-lighthouse'
New-Item -ItemType Directory -Force $directorio | Out-Null

foreach ($modo in @('mobile', 'desktop')) {
  foreach ($ruta in $rutas) {
    $nombreRuta = if ($ruta -eq '/') { 'inicio' } else { $ruta.Trim('/').Replace('/', '-') }
    for ($corrida = 1; $corrida -le 3; $corrida++) {
      $archivo = Join-Path $directorio "$nombreRuta-$modo-$corrida.json"
      $url = "$base$ruta"
      if ($modo -eq 'mobile') {
        npx --yes lighthouse@12.8.2 $url --quiet --output=json --output-path=$archivo --chrome-flags='--headless=new --incognito' --form-factor=mobile --throttling-method=simulate
      } else {
        npx --yes lighthouse@12.8.2 $url --quiet --output=json --output-path=$archivo --chrome-flags='--headless=new --incognito' --preset=desktop --throttling-method=provided
      }
    }
  }
}
```

Cada JSON contiene `audits.'largest-contentful-paint'.numericValue` (ms), `audits.'cumulative-layout-shift'.numericValue` (sin unidad) y `audits.'total-blocking-time'.numericValue` (ms). Calcula y reporta la mediana de los tres valores para LCP y CLS por vista/modo. Conserva también TBT como diagnóstico de laboratorio, claramente separado de INP.

## Medir INP

En cada ruta y corrida, abre DevTools → Console en el mismo Chrome, recarga la vista, instala el medidor y realiza el mismo conjunto de interacciones (por ejemplo, enfocar y escribir en el buscador, cambiar una colección y abrir/cerrar la bolsa). Anota el INP en ms después de cada corrida y usa la mediana de tres. La consola reporta cambios cuando se registra una interacción más lenta; espera a completar el conjunto antes de copiar el valor.

```js
const script = document.createElement('script');
script.src = 'https://unpkg.com/web-vitals@4/dist/web-vitals.attribution.iife.js';
script.onload = () => webVitals.onINP(console.log, { reportAllChanges: true });
document.head.appendChild(script);
```

Este INP es una observación de laboratorio con interacciones elegidas, no una estadística de campo. El codelab oficial explica la medición y sus límites: [Medir INP con web-vitals](https://web.dev/codelabs/measuring-inp). Ver también [Web Vitals](https://web.dev/articles/vitals).

## Solicitudes, bytes y percepción

En DevTools → Network, recarga con la caché desactivada y registra por separado el número de solicitudes y los bytes transferidos (incluye la columna `Transferred`). Usa el mismo viewport, red, caché y estado de la aplicación para ambas versiones. Las solicitudes y los bytes describen trabajo de red; no son LCP ni CLS. Para revisar el candidato a LCP, mira Lighthouse/Performance y no apliques `loading="lazy"` a la imagen principal. Las imágenes del catálogo ya reservan `width`/`height` y usan `loading="lazy"` fuera de la portada; las de la portada reservan dimensiones.

## Resultado medido: división de rutas

| Build | JS de entrada | Gzip de entrada | Diferencia frente a base |
| --- | ---: | ---: | ---: |
| Base integrada, antes de `React.lazy` | 421,82 kB | 130,87 kB | — |
| Después, chunk inicial de `/` | 287,41 kB | 90,98 kB | −134,41 kB (−31,9 %) · −39,89 kB gzip (−30,5 %) |

Los números salen de `npm run build` (Vite 8.4.1), no de Lighthouse ni de una impresión visual. Tras la mejora, el código de las vistas se descarga al entrar a su ruta: detalle 4,47 kB, favoritos 2,39 kB, cuenta 3,87 kB, checkout 126,39 kB y registro 3,72 kB (tamaños sin gzip). La mejora compara el JS requerido al abrir `/`; el código total de todas las rutas sigue existiendo en el build.

LCP, CLS, INP, solicitudes y bytes de red quedan pendientes de completar con corridas locales reproducibles. No se reportan números de Lighthouse inventados: en el entorno de preparación Chrome no pudo conectar al puerto local de `vite preview`. Completa el panel **Mediciones de rendimiento** y la tabla siguiente al correr el protocolo en una sesión local.

| Vista | Modo | Corrida | LCP (ms) | CLS | INP (ms) | TBT (ms) | Solicitudes | Bytes transferidos |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | móvil/escritorio | 1–3, mediana |  |  |  |  |  |  |
| `/producto/1` | móvil/escritorio | 1–3, mediana |  |  |  |  |  |  |
| `/favoritos` | móvil/escritorio | 1–3, mediana |  |  |  |  |  |  |
| `/cuenta` | móvil/escritorio | 1–3, mediana |  |  |  |  |  |  |

## Fuentes

- [Web Vitals](https://web.dev/articles/vitals)
- [React `lazy`](https://react.dev/reference/react/lazy)
- [Selección de campos en DummyJSON](https://dummyjson.com/docs/products)
- [Lighthouse CLI](https://github.com/GoogleChrome/lighthouse#using-the-node-cli)
