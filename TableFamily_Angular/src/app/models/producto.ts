    /** Representa un juego de mesa del catálogo y del inventario. */
    export interface Producto {
    /** Identificador único que utiliza la API para localizar el producto. */
    id: string;

    /** Nombre que se muestra en el catálogo y en el inventario. */
    nombre: string;

    /** Identificador de la categoría que agrupa el juego en el catálogo. */
    categoria: string;

    /** Información del juego que se muestra en la página de detalle. */
    descripcion: string;

    /** Ruta o referencia de la imagen que se muestra en la tienda. */
    imagen: string;

    /** Precio normal del juego en pesos chilenos, antes del descuento. */
    precio: number;

    /** Porcentaje de descuento aplicado al precio normal. */
    descuento: number;

    /** Cantidad de unidades disponibles en el inventario. */
    stock: number;

    /** Indica si el juego está publicado en el catálogo. */
    activo: boolean;
    }