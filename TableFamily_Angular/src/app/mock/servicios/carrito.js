    import { leerDatos, guardarDatos } from './almacenamiento.js';
    import { obtenerSesion } from './sesion.js';
    import { precioVenta } from './productos.js';

    /** @typedef {import('../../models/producto').Producto} Producto */

    /**
     * Obtiene el propietario del carrito de esta sesión.
     *
     * @returns {string} Identificador del cliente o "invitado".
     */
    export function propietarioCarrito() {
    const usuario = obtenerSesion();

    if (usuario?.rol === 'administrador') {
        throw new Error('Para comprar utiliza una cuenta de cliente.');
    }

    return usuario?.id ?? 'invitado';
    }

    /**
     * Obtiene las líneas guardadas para un propietario.
     */
    function lineasGuardadas(base, propietario) {
    const lineas = Object.hasOwn(base.carritos, propietario)
        ? base.carritos[propietario]
        : [];

    if (!Array.isArray(lineas)) {
        throw new Error('El carrito guardado tiene un formato inválido.');
    }

    return lineas;
    }

    /**
     * Calcula el resumen utilizando el catálogo recibido.
     *
     * El catálogo puede proceder de la API. Si se omite, se utilizan
     * los productos locales para conservar la compatibilidad del mock.
     *
     * Un catálogo vacío se respeta y no se sustituye por datos locales.
     *
     * @param {object} base Datos locales con las líneas del carrito.
     * @param {string} propietario Identificador del cliente o invitado.
     * @param {Producto[]} [catalogo] Productos utilizados para los cálculos.
     * @returns {object} Líneas, totales, disponibilidad y cotización.
     */
    export function construirResumen(base, propietario, catalogo) {
    const productos = catalogo ?? base.productos;

    const lineas = lineasGuardadas(base, propietario).map(linea => {
        const producto = productos.find(
        item => item.id === linea.productoId
        );

        let error = '';

        if (!producto?.activo) {
        error =
            'Este juego ya no está publicado. Quítalo del carrito para continuar.';
        } else if (
        !Number.isSafeInteger(linea.cantidad) ||
        linea.cantidad < 1
        ) {
        error = 'La cantidad no es válida.';
        } else if (producto.stock < linea.cantidad) {
        error = producto.stock === 0
            ? 'Este juego se agotó. Quítalo del carrito para continuar.'
            : `Solo quedan ${producto.stock} unidades. Ajusta la cantidad.`;
        }

        const cantidadValida =
        Number.isSafeInteger(linea.cantidad) &&
        linea.cantidad > 0;

        const precioUnitario = producto
        ? precioVenta(producto)
        : 0;

        return {
        productoId: linea.productoId,
        nombre: producto?.nombre ?? 'Juego no disponible',
        imagen: producto?.imagen ?? '',
        categoria: producto?.categoria ?? '',
        cantidad: linea.cantidad,
        stock: producto?.stock ?? 0,
        precioNormal: producto?.precio ?? 0,
        descuento: producto?.descuento ?? 0,
        precioUnitario,
        subtotal: producto && cantidadValida
            ? precioUnitario * linea.cantidad
            : 0,
        error
        };
    });

    const total = lineas.reduce(
        (suma, linea) => suma + linea.subtotal,
        0
    );

    const totalNormal = lineas.reduce((suma, linea) => {
        const cantidadValida =
        Number.isSafeInteger(linea.cantidad) &&
        linea.cantidad > 0;

        return suma + (
        cantidadValida
            ? linea.precioNormal * linea.cantidad
            : 0
        );
    }, 0);

    /*
    * La cotización identifica los productos, cantidades y precios.
    * La API utiliza el mismo formato al confirmar la compra.
    */
    const cotizacion = JSON.stringify([
        propietario,
        lineas.map(linea => [
        linea.productoId,
        linea.cantidad,
        linea.precioNormal,
        linea.descuento
        ])
    ]);

    const unidades = lineas.reduce((suma, linea) => {
        const cantidadValida =
        Number.isSafeInteger(linea.cantidad) &&
        linea.cantidad > 0;

        return suma + (cantidadValida ? linea.cantidad : 0);
    }, 0);

    return {
        lineas,
        total,
        totalNormal,
        ahorro: totalNormal - total,
        unidades,
        valido:
        lineas.length > 0 &&
        lineas.every(linea => !linea.error),
        cotizacion
    };
    }

    /**
     * Consulta el carrito utilizando el catálogo recibido.
     *
     * @param {Producto[]} [catalogo] Productos obtenidos desde la API.
     * @returns {object} Resumen del carrito actual.
     */
    export function obtenerCarrito(catalogo) {
    return construirResumen(
        leerDatos(),
        propietarioCarrito(),
        catalogo
    );
    }

    /**
     * Comprueba la cantidad contra el catálogo elegido.
     *
     * @param {object} base Datos del mock.
     * @param {string} productoId Identificador del juego.
     * @param {number} cantidad Unidades solicitadas.
     * @param {Producto[]} [catalogo] Productos obtenidos desde la API.
     */
    function cantidadDisponible(
    base,
    productoId,
    cantidad,
    catalogo
    ) {
    if (
        !Number.isSafeInteger(cantidad) ||
        cantidad < 1
    ) {
        throw new Error(
        'La cantidad debe ser un entero mayor que cero.'
        );
    }

    const productos = catalogo ?? base.productos;

    const producto = productos.find(
        item => item.id === productoId && item.activo
    );

    if (!producto) {
        throw new Error('Este juego ya no está publicado.');
    }

    if (producto.stock === 0) {
        throw new Error('Este juego está agotado.');
    }

    if (cantidad > producto.stock) {
        throw new Error(
        `Solo hay ${producto.stock} unidades disponibles de ${producto.nombre}.`
        );
    }
    }

    /**
     * Guarda las líneas y notifica el cambio del carrito.
     */
    function guardarCarrito(base, propietario, lineas) {
    base.carritos[propietario] = lineas;

    guardarDatos(base);

    document.dispatchEvent(
        new CustomEvent('carrito:cambio')
    );
    }

    /**
     * Agrega un juego comprobando el stock del catálogo recibido.
     *
     * @param {string} productoId Identificador del juego.
     * @param {number} [cantidad=1] Unidades que se desean agregar.
     * @param {Producto[]} [catalogo] Productos obtenidos desde la API.
     */
    export function agregarAlCarrito(
    productoId,
    cantidad = 1,
    catalogo
    ) {
    const propietario = propietarioCarrito();
    const base = leerDatos();
    const lineas = lineasGuardadas(base, propietario);

    if (
        !Number.isSafeInteger(cantidad) ||
        cantidad < 1
    ) {
        throw new Error(
        'La cantidad debe ser un entero mayor que cero.'
        );
    }

    const existente = lineas.find(
        linea => linea.productoId === productoId
    );

    const nuevaCantidad =
        (existente?.cantidad ?? 0) + cantidad;

    cantidadDisponible(
        base,
        productoId,
        nuevaCantidad,
        catalogo
    );

    if (existente) {
        existente.cantidad = nuevaCantidad;
    } else {
        lineas.push({
        productoId,
        cantidad
        });
    }

    guardarCarrito(base, propietario, lineas);
    }

    /**
     * Cambia las unidades de una línea del carrito.
     *
     * @param {string} productoId Identificador del juego.
     * @param {number} cantidad Nueva cantidad solicitada.
     * @param {Producto[]} [catalogo] Productos obtenidos desde la API.
     */
    export function cambiarCantidad(
    productoId,
    cantidad,
    catalogo
    ) {
    const propietario = propietarioCarrito();
    const base = leerDatos();
    const lineas = lineasGuardadas(base, propietario);

    const linea = lineas.find(
        item => item.productoId === productoId
    );

    if (!linea) {
        throw new Error('Ese juego no está en tu carrito.');
    }

    cantidadDisponible(
        base,
        productoId,
        cantidad,
        catalogo
    );

    linea.cantidad = cantidad;

    guardarCarrito(base, propietario, lineas);
    }

    /**
     * Elimina una línea del carrito actual.
     *
     * @param {string} productoId Identificador del juego.
     */
    export function quitarDelCarrito(productoId) {
    const propietario = propietarioCarrito();
    const base = leerDatos();

    const lineas = lineasGuardadas(base, propietario).filter(
        linea => linea.productoId !== productoId
    );

    guardarCarrito(base, propietario, lineas);
    }

    /**
     * Vacía el carrito actual sin modificar los productos.
     */
    export function vaciarCarrito() {
    const propietario = propietarioCarrito();

    guardarCarrito(
        leerDatos(),
        propietario,
        []
    );
    }

    /**
     * Combina el carrito invitado con el del cliente
     * que acaba de iniciar sesión.
     */
    export function fusionarCarritoInvitado() {
    const usuario = obtenerSesion();

    if (
        !usuario ||
        usuario.rol !== 'cliente'
    ) {
        return;
    }

    const base = leerDatos();
    const invitado = lineasGuardadas(base, 'invitado');

    if (!invitado.length) {
        return;
    }

    const propias = lineasGuardadas(base, usuario.id);

    for (const linea of invitado) {
        const existente = propias.find(
        item => item.productoId === linea.productoId
        );

        if (existente) {
        existente.cantidad += linea.cantidad;
        } else {
        propias.push({
            ...linea
        });
        }
    }

    /*
    * Conserva las cantidades solicitadas por el comprador.
    * Si superan el stock, el resumen pedirá corregirlas.
    */
    base.carritos[usuario.id] = propias;
    base.carritos.invitado = [];

    guardarDatos(base);

    document.dispatchEvent(
        new CustomEvent('carrito:cambio')
    );
    }