# Mediciones de rendimiento

Este protocolo compara el build de producción integrado con el mismo build después de una mejora. Mantiene la consulta del catálogo en 8 productos por página y usa DummyJSON en ambos casos. No use `npm run dev` para medir.

## Entorno y método

- Navegador observado en este equipo: Google Chrome **158.0.8127.38** en Windows. Comprueba la versión de tu equipo en `chrome://version` y anótala al completar resultados.
- Herramienta de laboratorio: Lighthouse **12.8.2**, lanzado por CLI en Chrome incógnito/headless.
- Navegador de auditoría: Headless Chrome **158.0.0.0** (`Mozilla/5.0 (Windows NT 10.0; Win64; x64) ... HeadlessChrome/158.0.0.0`). En móvil, Lighthouse emula `moto g power (2022)` con user agent Android 11.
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

Para obtener las medianas de los 3 JSON de cada ruta/modo:

```powershell
function Mediana([double[]]$valores) {
  $ordenados = @($valores | Sort-Object)
  return $ordenados[1]
}

$corridas = foreach ($archivo in Get-ChildItem $directorio -Filter '*.json') {
  if ($archivo.BaseName -match '^(.*)-(mobile|desktop)-(\d+)$') {
    $nombreRuta = $Matches[1]
    $modo = $Matches[2]
    $auditoria = Get-Content $archivo.FullName -Raw | ConvertFrom-Json
    [PSCustomObject]@{
      Ruta = switch ($nombreRuta) {
        'inicio' { '/' }
        'producto-1' { '/producto/1' }
        'favoritos' { '/favoritos' }
        'cuenta' { '/cuenta' }
      }
      Modo = $modo
      LCP = $auditoria.audits.'largest-contentful-paint'.numericValue
      CLS = $auditoria.audits.'cumulative-layout-shift'.numericValue
      TBT = $auditoria.audits.'total-blocking-time'.numericValue
    }
  }
}

$corridas | Group-Object Ruta, Modo | ForEach-Object {
  $grupo = $_.Group
  [PSCustomObject]@{
    Ruta = $grupo[0].Ruta
    Modo = $grupo[0].Modo
    LCP_mediana_ms = Mediana ([double[]]$grupo.LCP)
    CLS_mediana = Mediana ([double[]]$grupo.CLS)
    TBT_mediana_ms = Mediana ([double[]]$grupo.TBT)
  }
} | Format-Table
```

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
| Después, chunk inicial de `/` | 287,34 kB | 90,94 kB | −134,48 kB (−31,9 %) · −39,93 kB gzip (−30,5 %) |

Los números salen de `npm run build` (Vite 8.4.1), no de Lighthouse ni de una impresión visual. Tras la mejora, el código de las vistas se descarga al entrar a su ruta: detalle 4,47 kB, favoritos 2,39 kB, cuenta 3,86 kB, checkout 126,39 kB y registro 4,15 kB (tamaños sin gzip). La mejora compara el JS requerido al abrir `/`; el código total de todas las rutas sigue existiendo en el build.

El catálogo conserva los mismos 8 productos por página, pero reduce la proyección de **11 a 7 campos**. Antes solicitaba `id,title,description,category,price,discountPercentage,rating,stock,brand,thumbnail,images`; ahora solicita `id,title,category,price,rating,stock,thumbnail`. Los 7 campos mantienen la tarjeta y el agregado a la bolsa; la ficha continúa pidiendo los datos completos al abrirse. El número de campos cambió de 11 a 7; los bytes transferidos de esta respuesta aún requieren una medición en DevTools, así que no se atribuye una reducción en bytes todavía.

Se ejecutaron las 24 auditorías del protocolo sobre el build de producción. Sus medianas posteriores a las mejoras están en la tabla de resultados al final, y las 24 filas individuales se conservan en [`resultados-lighthouse.csv`](resultados-lighthouse.csv). No se obtuvo una línea base Lighthouse comparable anterior a los cambios, así que las mejoras de Lighthouse antes/después siguen pendientes. La tabla siguiente sirve para completar esa comparación cuando se mida el build base con el mismo equipo y condiciones.

| Vista | Modo | LCP antes / después (ms) | CLS antes / después | INP antes / después (ms) | TBT antes / después (ms) | Condiciones |
| --- | --- | ---: | ---: | ---: | ---: | --- |
| `/` | móvil |  |  |  |  |  |
| `/` | escritorio |  |  |  |  |  |
| `/producto/1` | móvil |  |  |  |  |  |
| `/producto/1` | escritorio |  |  |  |  |  |
| `/favoritos` | móvil |  |  |  |  |  |
| `/favoritos` | escritorio |  |  |  |  |  |
| `/cuenta` | móvil |  |  |  |  |  |
| `/cuenta` | escritorio |  |  |  |  |  |

| Vista | Modo | Solicitudes antes / después | Bytes antes / después | Condiciones |
| --- | --- | ---: | ---: | --- |
| `/` | móvil |  |  |  |
| `/` | escritorio |  |  |  |
| `/producto/1` | móvil |  |  |  |
| `/producto/1` | escritorio |  |  |  |
| `/favoritos` | móvil |  |  |  |
| `/favoritos` | escritorio |  |  |  |
| `/cuenta` | móvil |  |  |  |
| `/cuenta` | escritorio |  |  |  |

## Fuentes

- [Web Vitals](https://web.dev/articles/vitals)
- [React `lazy`](https://react.dev/reference/react/lazy)
- [Selección de campos en DummyJSON](https://dummyjson.com/docs/products)
- [Lighthouse CLI](https://github.com/GoogleChrome/lighthouse#using-the-node-cli)

## Resultados Lighthouse del build optimizado

Corridas ejecutadas en el build local de producción (`npm run build` + `npm run preview`, puerto 4173), con Lighthouse 12.8.2 y 3 corridas por ruta/modo. Las cifras siguientes son las medianas extraídas de los reportes JSON que quedaron en `docs/resultados-lighthouse/`. LCP y TBT están en ms; CLS no tiene unidad; solicitudes y bytes son medianas de los recursos registrados por Lighthouse.

| Vista | Modo | LCP mediana (ms) | CLS mediana | TBT mediana (ms) | Solicitudes mediana | Transferidos mediana (bytes) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| `/` | Móvil | 3048,6 | 0,0000 | 0,0 | 15 | 198932 |
| `/` | Escritorio | 1128,0 | 0,0100 | 0,0 | 18 | 222434 |
| `/producto/1` | Móvil | 3811,2 | 0,0000 | 0,0 | 11 | 211970 |
| `/producto/1` | Escritorio | 1471,8 | 0,4000 | 0,0 | 11 | 211967 |
| `/favoritos` | Móvil | 2736,1 | 0,0000 | 0,0 | 9 | 146007 |
| `/favoritos` | Escritorio | 913,1 | 0,1100 | 0,0 | 9 | 146007 |
| `/cuenta` | Móvil | 2694,4 | 0,0000 | 0,0 | 8 | 145433 |
| `/cuenta` | Escritorio | 880,8 | 0,3500 | 0,0 | 8 | 145433 |

Estos números describen este entorno de laboratorio y no usuarios reales. INP no lo calcula Lighthouse CLI; TBT no se presenta como sustituto. Se observó una interacción de teclado en `/` en escritorio: INP de 40 ms. Es una sola observación exploratoria, sin mediana ni cobertura de las otras rutas, por lo que no completa la medición de INP del protocolo. Los CLS altos observados en desktop en rutas internas necesitan investigación adicional; no se afirman mejoras de CLS. Las corridas individuales, incluidas las variaciones, están disponibles en [`resultados-lighthouse.csv`](resultados-lighthouse.csv).
