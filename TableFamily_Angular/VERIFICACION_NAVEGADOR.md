# Verificación real en Chromium

Revisión del 18 de noviembre de 2026 sobre la versión 1.1.1.

Se ejecutó Angular en un navegador Chromium real, sin sustituir Element.animate ni sus tiempos por funciones simuladas. Se probó tanto la compilación de producción como el servidor ng serve.

## Resultados observados

- Estrategia, Familiares, Cartas y Cooperativos: imagen expandida visible, texto Explora visible, desenfoque y catálogo al finalizar. Capturas realizadas con el texto visible. Sin errores JavaScript.
- Login como cliente desde el modal, agregar Catan al carrito, confirmación de compra simulada, aparición del pedido en Mis compras y stock reducido.
- Login como administrador y visualización del inventario, usuarios y pedido del cliente en el panel.
- El modal conserva la tienda como fondo. Se ajustó el foco inicial al nombre de usuario, como en el original.
- Comparación de capturas de Inicio del original y Angular a 1536 píxeles: se conserva el diseño principal. No se afirma igualdad absoluta de todos los píxeles y estados.

Estas pruebas confirman el comportamiento de esta copia. No identifican por sí solas la causa del problema comunicado en el equipo del usuario.

Se adjunta por separado TableFamily_Animacion_Prueba_Real.mp4, un extracto de la grabación del navegador. Es una ejecución real; no es un montaje de una animación diseñada aparte.

## Arranque inequívoco de esta revisión

1. Detener el servidor anterior con Ctrl+C.
2. Extraer este ZIP en una carpeta nueva y abrir TableFamily_Angular_Verificado en VS Code.
3. Ejecutar npm ci y npm run dev.
4. La terminal debe mostrar tablefamily-angular@1.1.1. Abrir la dirección que imprima esa terminal.

La transición se activa al pulsar las tarjetas de categorías del Inicio. Como el original, respeta la preferencia del sistema de reducir movimiento.
