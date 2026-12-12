# TableFamily — Desarrollo Full Stack II

Proyecto académico desarrollado para el curso DSY2202.

TableFamily simula una tienda de juegos de mesa con dos roles:
cliente y administrador.

La aplicación utiliza Angular, una API REST con JSON Server y
ejecución local mediante Docker Compose. La autenticación y los
pagos son simulados.

## Tecnologías

- Angular 21.
- TypeScript 5.9.3.
- Bootstrap 5.
- HttpClient para las solicitudes HTTP.
- JSON Server 0.17.4.
- Docker y Docker Compose.
- Nginx para servir Angular y comunicarlo con la API.
- Jasmine y Karma para pruebas unitarias.
- JSDoc y Compodoc para documentación técnica.

## Funcionalidades

### Tienda y clientes

- Catálogo organizado por categorías.
- Transición animada al ingresar a una categoría desde Inicio.
- Búsqueda y detalle de juegos.
- Inicio de sesión, registro y recuperación simulada.
- Modificación del perfil.
- Carrito con cantidades, descuentos y totales.
- Compra simulada con retiro o despacho.
- Historial de compras.
- Diseño adaptable a computador, tablet y celular.

### Administración

- Consulta del inventario.
- Creación y edición de juegos.
- Modificación de precios, descuentos y stock.
- Selección de imágenes y carga desde el computador.
- Publicación y retiro de juegos.
- Eliminación definitiva con confirmación.
- Edición y activación o desactivación de clientes.
- Consulta de pedidos por período.
- Informe de ventas y productos más vendidos.
- Exportación de pedidos a CSV.

## Ejecución con Docker

### Requisitos

- Docker Desktop iniciado con el motor de contenedores Linux.
- Docker Compose disponible.
- Puertos 4200 y 3000 libres.
- Carpeta `data` con el archivo `db.json`.

Los comandos se ejecutan desde la carpeta que contiene `compose.yaml`.

### Construir e iniciar

```powershell
docker compose up -d --build
```

### Consultar el estado

```powershell
docker compose ps
```

La API debe aparecer como `healthy` y el servicio web como `Up`.

### Direcciones

| Servicio | Dirección |
|---|---|
| Tienda Angular | http://localhost:4200 |
| API de productos | http://localhost:3000/productos |
| API a través de Nginx | http://localhost:4200/api/productos |

### Detener y eliminar los contenedores

```powershell
docker compose down
```

### Volver a iniciarlos con las imágenes existentes

```powershell
docker compose up -d
```

### Consultar registros

```powershell
docker compose logs --tail=100 api web
```

Cuando se modifica el código o la configuración incluida en las
imágenes, se reconstruyen mediante:

```powershell
docker compose up -d --build
```

## Organización de Docker

| Archivo | Responsabilidad |
|---|---|
| `Dockerfile` | Compila Angular y prepara la imagen con Nginx. |
| `nginx.conf` | Sirve Angular, permite recargar sus rutas y reenvía `/api/`. |
| `Dockerfile.api` | Construye la imagen de la API. |
| `api/package.json` | Define las dependencias del servidor. |
| `api/package-lock.json` | Registra las versiones de esas dependencias. |
| `compose.yaml` | Conecta y ejecuta los servicios `web` y `api`. |
| `.dockerignore` | Excluye archivos innecesarios de la construcción. |

La tienda se inicia después de que la API supera su comprobación
de disponibilidad.

## Cuentas de demostración

| Rol | Usuario | Contraseña |
|---|---|---|
| Cliente | cliente | Cliente123 |
| Administrador | admin | Admin123 |

Las opciones del encabezado y el acceso a las rutas dependen del rol.

Los controles de sesión y permisos corresponden a una simulación
académica en el navegador; la API de JSON Server no implementa
autenticación real.

## API REST de productos

La entidad principal del CRUD es el producto.

Las siguientes rutas corresponden a la API en
`http://localhost:3000`:

| Método | Ruta | Operación |
|---|---|---|
| GET | `/productos` | Consultar productos. |
| GET | `/productos/:id` | Consultar un producto. |
| POST | `/productos` | Crear un producto. |
| PUT | `/productos/:id` | Actualizar un producto. |
| DELETE | `/productos/:id` | Eliminar un producto. |
| POST | `/compras-simuladas` | Confirmar una compra simulada. |

Angular utiliza el prefijo `/api`. Durante el desarrollo, el proxy
de Angular reenvía esas solicitudes. En Docker, Nginx realiza
ese reenvío hacia el servicio `api`.

Retirar un producto cambia su estado de publicación mediante PUT.
Eliminarlo ejecuta DELETE y lo quita definitivamente del inventario.

## Persistencia

### Datos de la API

El archivo `data/db.json` guarda:

- Productos y stock.
- Confirmaciones de compras simuladas.

Docker Compose conecta la carpeta local `data` con `/app/data`
dentro del contenedor de la API.

Por ello, los cambios permanecen al ejecutar `docker compose down`
y crear nuevamente los contenedores.

### Datos del navegador

Las cuentas simuladas, las cantidades del carrito y la copia del
historial utilizada por las vistas se conservan en el navegador.

Se utilizan las claves:

- `tablefamily.mock.v1` en localStorage.
- `tablefamily.mock.sesion` en sessionStorage.

Estos datos dependen del navegador y del origen del sitio.

## Confirmación de compra

La API comprueba las cantidades, la disponibilidad y los precios
antes de confirmar una compra.

El pedido y el descuento de stock se guardan en una misma escritura
del archivo JSON.

Cada confirmación tiene un identificador de solicitud. Repetir
esa solicitud recupera el mismo pedido y evita descontar nuevamente
el stock.

Las líneas del pedido conservan los nombres y precios registrados
al momento de la compra.

## Desarrollo con npm

Entorno local comprobado: Node.js 22.24.0.

Para utilizar los mismos puertos desde npm, detener primero
los contenedores:

```powershell
docker compose down
```

Instalar las dependencias del proyecto:

```powershell
npm ci
```

En una terminal, iniciar la API:

```powershell
npm run api
```

En otra terminal, iniciar Angular con su proxy:

```powershell
npm start -- --proxy-config proxy.conf.json
```

Abrir http://localhost:4200.

## Compilación de producción

```powershell
npm run build
```

La aplicación compilada se genera en:

`dist/tablefamily/browser`

## Pruebas unitarias

Las pruebas utilizan Jasmine y Karma.

Archivo:

`src/app/pages/acceso/acceso.component.spec.ts`

Se comprueban cuatro comportamientos del formulario de registro:

1. Reglas y límites de longitud de la contraseña.
2. Coincidencia y actualización de las contraseñas.
3. Edad mínima de 13 años y rechazo de fechas inexistentes.
4. Limpieza del formulario y bloqueo del registro vacío.

Ejecutar una vez:

```powershell
npm run test:ci
```

Ejecutar durante el desarrollo:

```powershell
npm test
```

Se requiere Google Chrome instalado para estas ejecuciones locales.

El servicio de la tienda se sustituye por un objeto de prueba para
evitar modificar los datos almacenados.

## Documentación técnica

Los comentarios JSDoc describen responsabilidades y funcionamiento
del código documentado.

Generar la documentación:

```powershell
npm run docs
```

Generarla y abrir un servidor local en el puerto 8090:

```powershell
npm run docs -- --serve --host 127.0.0.1 --port 8090
```

Abrir http://127.0.0.1:8090.

La salida se guarda en `documentation`.

`tsconfig.doc.json` selecciona los archivos TypeScript de `src`
y excluye las pruebas y la documentación generada.

La documentación debe regenerarse después de modificar el código,
sus comentarios o este README.

## Organización del código

| Ubicación | Contenido |
|---|---|
| `src/app/pages` | Páginas y formularios. |
| `src/app/shared` | Componentes y directivas reutilizables. |
| `src/app/core` | Servicios compartidos y guards. |
| `src/app/models` | Interfaces de datos. |
| `src/app/data` | Definiciones de categorías y datos del proyecto. |
| `src/app/mock` | Servicios y validaciones de la simulación. |
| `api/server.cjs` | JSON Server y confirmación de compras. |
| `data/db.json` | Datos persistentes de la API. |

`ProductosApiService` realiza las solicitudes HTTP del CRUD.

`TiendaService` conecta las vistas con la API y con los servicios
de la simulación.

## Verificaciones realizadas

- Creación, consulta, edición y eliminación de productos desde Angular.
- Compra simulada con actualización del stock en `data/db.json`.
- Construcción de las imágenes del frontend y de la API.
- Ejecución de ambos servicios con Docker Compose.
- Persistencia de un producto al eliminar y recrear los contenedores.
- Ejecución satisfactoria de las cuatro pruebas unitarias.
- Generación de Compodoc excluyendo su propia carpeta de salida.