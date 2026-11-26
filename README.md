# TableFamily — Desarrollo Full Stack II

Proyecto FrontEnd desarrollado con Angular para el curso DSY2202.

TableFamily simula una tienda de juegos de mesa con dos roles:
cliente y administrador. Utiliza datos ficticios y almacenamiento
en el navegador. No incorpora backend, base de datos ni cobros reales.

## Tecnologías

- Angular 21.2.26.
- TypeScript.
- Bootstrap 5.
- Formularios reactivos de Angular.
- Jasmine y Karma para pruebas unitarias.
- JSDoc y Compodoc para documentación técnica.

## Instalación y ejecución

Abrir la carpeta del proyecto en VS Code y ejecutar:

```bash
npm ci
npm start
```

Abrir http://localhost:4200.

Si ya hay otro servidor Angular ejecutándose, detenerlo antes
con Ctrl+C.

## Cuentas de demostración

| Rol | Usuario | Contraseña |
|---|---|---|
| Cliente | cliente | Cliente123 |
| Administrador | admin | Admin123 |

También es posible completar las credenciales mediante los botones
de cuentas de prueba del modal de acceso.

## Funcionalidades

### Tienda

- Catálogo organizado por categorías.
- Transición animada al ingresar desde las tarjetas de categorías.
- Detalle de productos, precios, descuentos y disponibilidad.
- Diseño adaptable mediante Bootstrap y CSS.

### Cuenta de cliente

- Inicio de sesión en modal.
- Registro de cuenta.
- Recuperación de contraseña simulada.
- Modificación del perfil.
- Carrito con cantidades, descuentos y totales.
- Compra simulada con retiro o despacho.
- Historial de compras.

### Administración

- Creación y edición de juegos.
- Modificación de precios, descuentos y stock.
- Selección de imágenes o carga desde el computador.
- Publicación y retiro de productos.
- Edición y activación o desactivación de clientes.
- Consulta de pedidos por período.
- Resumen de ventas y productos más vendidos.
- Exportación de pedidos a CSV.

## Formularios reactivos — Semana 5

Se adaptaron los formularios de acceso, registro, recuperación,
perfil, confirmación de compra y administración.

Las validaciones incluyen, según el formulario:

- Campos obligatorios.
- Rechazo de campos obligatorios completados solo con espacios.
- Formato de correo electrónico.
- Contraseña de 6 a 18 caracteres.
- Mayúscula, minúscula y número en la contraseña.
- Coincidencia entre contraseña y confirmación.
- Fecha válida y edad mínima de 13 años.
- Dirección opcional en registro y perfil.
- Dirección obligatoria cuando la compra requiere despacho.
- Selección del medio de pago simulado.
- Aceptación de las condiciones de compra simulada.
- Precios, descuentos y stock dentro de sus límites.
- Comprobación de imágenes de productos.

Los formularios incluyen acciones de envío y limpieza.

## Pruebas unitarias — Semanas 5 y 6

El archivo de pruebas se encuentra en:

src/app/pages/acceso/acceso.component.spec.ts

Contiene cuatro pruebas:

1. Reglas y límites de la contraseña.
2. Coincidencia y actualización de contraseñas.
3. Edad mínima y fechas inexistentes.
4. Limpieza del formulario y bloqueo del registro vacío.

Para ejecutarlas una vez:

```bash
npm run test:ci
```

Para mantenerlas ejecutándose durante el desarrollo:

```bash
npm test
```

Se requiere Google Chrome instalado.

Las pruebas sustituyen el servicio de la tienda por un objeto
de prueba para evitar modificar los datos almacenados.

## Documentación técnica — Semana 6

Los comentarios JSDoc describen responsabilidades, parámetros
y resultados del código documentado.

Para generar la documentación HTML:

```bash
npm run docs
```

Para generarla y consultarla en un servidor local:

```bash
npm run docs -- --serve --host 127.0.0.1 --port 8090
```

Abrir http://127.0.0.1:8090.

La documentación se guarda en la carpeta documentation.
Debe regenerarse después de modificar el código o sus comentarios.

## Organización del proyecto

- src/app/pages: páginas y formularios.
- src/app/shared: componentes reutilizables y directiva de transición.
- src/app/core: servicios compartidos y guards de navegación.
- src/app/models: interfaces de datos.
- src/app/data: datos del catálogo y categorías.
- src/app/mock: lógica y datos de la simulación.

## Almacenamiento y roles

Los datos simulados utilizan localStorage y sessionStorage.

Claves utilizadas:

- tablefamily.mock.v1
- tablefamily.mock.sesion

El almacenamiento depende del origen del sitio: dominio y puerto.
Los controles de acceso por rol corresponden únicamente al mock
del navegador y deberán complementarse con autorización en servidor
cuando se incorpore un backend.

## Estado de verificación

Los cambios de formularios, las cuatro pruebas y la configuración
de documentación están preparados para la revisión final.

Queda pendiente comprobar:

- Compilación de producción.
- Ejecución satisfactoria de las cuatro pruebas.
- Navegación y permisos de ambos roles.
- Formularios, compras y administración.
- Animaciones y presentación en tres tamaños de pantalla.
- Contenido y navegación de la documentación técnica.

Los documentos de verificación de la versión anterior describen
aquella revisión; no certifican estos cambios posteriores.

## Entrega académica

Para la entrega se debe preparar:

- Código fuente en ZIP o RAR.
- Enlace al repositorio Git/GitHub actualizado.
- Enlace al tablero Trello actualizado.
- Documentación generada con Compodoc.
- Presentación en Kaltura según las instrucciones de la evaluación.