# Abrir la versión corregida de TableFamily

Esta carpeta se llama TableFamily_Angular_Verificado para distinguirla de la primera migración. No mezclar archivos de ambas carpetas.

1. Detener el servidor Angular anterior con Ctrl+C en su terminal.
2. Abrir esta carpeta en VS Code: aquí están package.json y angular.json.
3. Ejecutar npm ci y después npm run dev.
4. Abrir la dirección que muestre esa terminal, normalmente http://localhost:4200.

## Cómo distinguir esta versión

- El menú de invitado muestra Inicio y Categorías.
- Iniciar sesión abre un modal sobre la tienda y mantiene la portada de fondo.
- También el acceso directo a una vista protegida abre ese modal.
- No aparece el texto Formularios de demostración de la semana 4.
- La tarjeta de cada categoría expande su imagen, muestra Explora y revela el catálogo con desenfoque.
- La compra simulada y la administración están conectadas a los mismos datos.

## Cuentas ficticias

Cliente: cliente / Cliente123
Administrador: admin / Admin123

En el formulario se escribe el nombre de usuario, no el correo electrónico.

## Alcance

No hay backend ni base de datos real. Los datos se simulan en el navegador. Esta versión completa conserva las funciones y validaciones anteriores por petición del usuario.

Las instrucciones adjuntas de Semana 4 piden Angular, componentes, HTML/CSS, Bootstrap, ngIf, ngFor, ngModel y comunicación entre páginas. Indican expresamente no incluir las validaciones ni los JS de formularios, que se abordarán después. Por tanto, la versión completa excede ese alcance y no debe confundirse con una entrega ajustada exclusivamente a Semana 4.

## Comprobaciones y límite visual

La aplicación compila y pasó las pruebas del bundle Angular en un DOM simulado. No se ha confirmado equivalencia visual píxel a píxel en un navegador real. Ver VALIDACION.md.

Esta revisión se identifica como tablefamily-angular@1.1.1 en la terminal. Ahora se verificó en Chromium real: ver VERIFICACION_NAVEGADOR.md.
