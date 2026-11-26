# Validación de la migración

## Comprobaciones realizadas

- Instalación reproducible con npm ci y compilación de producción con npm run build, con TypeScript y plantillas Angular en modo estricto.
- 17 imágenes comparadas byte a byte con el proyecto original, sin cambios.
- 12 hojas CSS comparadas con el original, descontando únicamente la adaptación de rutas de imágenes. Ajustes de integración Angular concentrados en src/styles.css.
- Prueba de integración del bundle Angular compilado en un DOM simulado (Happy DOM): cuatro categorías, búsqueda, carrito de invitado, login erróneo y correcto, combinación del carrito con la cuenta, cantidades y descuentos, confirmación de compra, descuento del stock, vaciado del carrito, historial, perfil, restricciones de roles, administración de productos y usuarios, pedidos e informes y registro/recuperación.
- La prueba ejecutó el servicio de transición, comprobó navegación y limpieza del portal y verificó sus duraciones: 3000, 3000, 1000, 700, 900 y 2400 ms. La API de animaciones se simuló en la prueba; no se observó la reproducción visual real.
- Prueba de compra: dos Catan a $32.000 generan un pedido de $64.000, reducen el stock de 10 a 8 y vacían el carrito. Cambiar el precio después desde administración conserva el total histórico de $64.000.

## Límites de la revisión

Chromium no pudo iniciar en el entorno por restricciones de sockets. El navegador remoto tampoco pudo acceder al servidor local. No se verificaron capturas, tamaños reales de pantalla, foco real de los diálogos, carga de fotos mediante canvas ni equivalencia visual píxel a píxel. Las imágenes, estilos, secuencia de animación y estructura de las vistas se conservaron o adaptaron a partir del código fuente original.

## Revisión visual en tu equipo

1. Ejecutar npm ci y npm start; abrir http://localhost:4200.
2. Entrar en una categoría desde su tarjeta: imagen expandida, texto Explora, desenfoque y revelado gradual. Regresar y repetir con las otras tres categorías.
3. Revisar Inicio y las páginas de categoría a 390, 768 y 1440 px; comprobar menús, imágenes, tablas y formularios.
4. Abrir el modal de acceso, alternar formularios y cerrarlo con Escape. Comprobar indicadores rojos y azules y botón de registro habilitado solo al completar los requisitos.
5. Probar cliente/Cliente123 y admin/Admin123. Completar una compra, revisar el historial y luego el pedido en administración.
6. Editar un producto, comprobar el catálogo, retirar/publicar un juego y subir una foto PNG/JPG/WebP desde el computador.
7. Modificar un perfil, descartar cambios y editar/desactivar/reactivar un cliente desde administración.
8. Activar la preferencia del sistema de reducir movimiento y comprobar que la navegación omita el portal.

Los datos de pruebas no se incluyen en el ZIP: al abrirlo se crean las cuentas y productos originales del mock. Si el mismo origen ya contiene datos, se conservan.

## Revisión de las capturas de la primera migración

Se verificó que la frase de la captura Formularios de demostración de la semana 4 no existe en las plantillas corregidas. El menú invitado conserva solo Inicio y Categorías. Iniciar sesión abre el modal sobre la portada, incluso entrando por /acceso o por una ruta protegida.

Prueba adicional del bundle compilado: las cuatro categorías ejecutan la secuencia original de animación; compra de un Catan por $32.000 genera el pedido y reduce el stock a 9; administrador edita su precio sin cambiar la compra histórica; acceso directo a /perfil retorna al perfil tras iniciar sesión. Sin errores de ejecución registrados en el DOM simulado. La API de animaciones y el diálogo nativo se simularon; no sustituyen una inspección visual real.

## Actualización del 18 de noviembre de 2026

La limitación anterior del navegador se resolvió utilizando Chromium headless y un servidor en el mismo proceso de prueba. Las cuatro transiciones se verificaron visualmente con la API de animación real y con ng serve. También se verificaron en navegador el acceso, la compra y la administración. Ver VERIFICACION_NAVEGADOR.md.
