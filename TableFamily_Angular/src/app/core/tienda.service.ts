    import {
    DestroyRef,
    Injectable,
    inject,
    signal
    } from '@angular/core';

    import { Producto } from '../models/producto';

    import {
    Cuenta,
    DatosCompra,
    DatosCuenta,
    Pedido,
    Resumen
    } from '../models/cuenta';

    import * as sesion from '../mock/servicios/sesion.js';
    import * as usuarios from '../mock/servicios/usuarios.js';
    import * as productos from '../mock/servicios/productos.js';
    import * as carrito from '../mock/servicios/carrito.js';
    import * as pedidos from '../mock/servicios/pedidos.js';

    import * as administracion
    from '../mock/servicios/administracion-usuarios.js';

    import {
    prepararFotoProducto
    } from '../mock/media/imagenes-producto.js';

    /**
     * Conecta los componentes Angular con los servicios del mock.
     *
     * Centraliza el acceso a sesiones, usuarios, productos, carrito
     * y pedidos. Los componentes utilizan esta capa para evitar
     * depender directamente de los módulos JavaScript originales.
     *
     * La aplicación utiliza datos simulados almacenados en el navegador.
     * Una integración futura con una API puede implementarse en esta capa.
     */
    @Injectable({
    providedIn: 'root'
    })
    export class TiendaService {
    /**
     * Señal interna que notifica cambios en los datos del mock.
     *
     * Los getters consultan esta señal para que Angular pueda
     * detectar que debe actualizar las vistas que los utilizan.
     */
    private readonly revision = signal(0);

    /**
     * Indica si debe mostrarse el modal de acceso.
     */
    readonly accesoAbierto = signal(false);

    /**
     * Escucha los cambios del mock y los eventos de almacenamiento.
     *
     * Elimina los listeners cuando se destruye el servicio.
     */
    constructor() {
        const actualizar = (): void => {
        this.revision.update(numero => numero + 1);
        };

        const eventos = [
        'sesion:cambio',
        'productos:cambio',
        'carrito:cambio',
        'pedidos:cambio',
        'usuarios:cambio'
        ];

        eventos.forEach(evento => {
        document.addEventListener(evento, actualizar);
        });

        window.addEventListener('storage', actualizar);

        inject(DestroyRef).onDestroy(() => {
        eventos.forEach(evento => {
            document.removeEventListener(evento, actualizar);
        });

        window.removeEventListener('storage', actualizar);
        });
    }

    /**
     * Obtiene la cuenta de la sesión actual.
     *
     * @returns Cuenta conectada o null si no existe una sesión.
     */
    get usuario(): Cuenta | null {
        this.revision();

        return sesion.obtenerSesion();
    }

    /**
     * Obtiene los productos disponibles para el catálogo público.
     *
     * @returns Productos proporcionados por el catálogo del mock.
     */
    get productos(): Producto[] {
        this.revision();

        return productos.listarProductos();
    }

    /**
     * Obtiene el inventario para la administración.
     *
     * @returns Productos del inventario, incluidos los retirados.
     */
    get inventario(): Producto[] {
        this.revision();

        return productos.listarInventario();
    }

    /**
     * Obtiene las cuentas desde el servicio de administración.
     *
     * @returns Cuentas que permite consultar el mock.
     */
    get cuentas(): Cuenta[] {
        this.revision();

        return administracion.listarCuentas();
    }

    /**
     * Obtiene el carrito y sus totales actuales.
     *
     * @returns Líneas, cantidades, descuentos, totales y cotización.
     */
    get carrito(): Resumen {
        this.revision();

        return carrito.obtenerCarrito();
    }

    /**
     * Obtiene la cantidad de unidades para el indicador del carrito.
     *
     * @returns Cero para administradores o las unidades del carrito.
     */
    get cantidad(): number {
        return this.usuario?.rol === 'administrador'
        ? 0
        : this.carrito.unidades;
    }

    /**
     * Obtiene el historial de compras del usuario actual.
     *
     * @returns Pedidos asociados al usuario conectado.
     */
    get compras(): Pedido[] {
        this.revision();

        return pedidos.listarMisPedidos();
    }

    /**
     * Obtiene los pedidos disponibles para la administración.
     *
     * @returns Pedidos proporcionados por el servicio del mock.
     */
    get pedidos(): Pedido[] {
        this.revision();

        return pedidos.listarPedidosAdministracion();
    }

    /**
     * Inicia una sesión utilizando las cuentas del mock.
     *
     * @param nombre Nombre de usuario.
     * @param clave Contraseña ingresada.
     * @returns Promesa con la cuenta que inició sesión.
     */
    async login(
        nombre: string,
        clave: string
    ): Promise<Cuenta> {
        const usuario = await sesion.iniciarSesion(nombre, clave);

        this.revision.update(numero => numero + 1);

        return usuario;
    }

    /**
     * Cierra la sesión actual mediante el servicio del mock.
     */
    salir(): void {
        sesion.cerrarSesion();
    }

    /**
     * Registra una cuenta mediante el servicio de usuarios.
     *
     * @param datos Datos del formulario de registro.
     * @returns Promesa con el resultado del registro.
     */
    async registrar(datos: DatosCuenta) {
        const usuario = await usuarios.registrarUsuario(datos);

        this.revision.update(numero => numero + 1);

        return usuario;
    }

    /**
     * Actualiza los datos del perfil de la sesión actual.
     *
     * @param datos Información del formulario de perfil.
     * @returns Resultado del servicio de actualización del perfil.
     */
    guardarPerfil(datos: DatosCuenta) {
        return sesion.guardarMiPerfil(datos);
    }

    /**
     * Agrega unidades de un producto al carrito.
     *
     * @param id Identificador del producto.
     * @param cantidad Unidades solicitadas; por defecto, una.
     */
    agregar(id: string, cantidad = 1): void {
        carrito.agregarAlCarrito(id, cantidad);
    }

    /**
     * Cambia la cantidad de un producto del carrito.
     *
     * @param id Identificador del producto.
     * @param cantidad Nueva cantidad solicitada.
     */
    cantidadProducto(id: string, cantidad: number): void {
        carrito.cambiarCantidad(id, cantidad);
    }

    /**
     * Elimina una línea del carrito.
     *
     * @param id Identificador del producto que se desea quitar.
     */
    quitar(id: string): void {
        carrito.quitarDelCarrito(id);
    }

    /**
     * Elimina todas las líneas del carrito actual.
     */
    vaciar(): void {
        carrito.vaciarCarrito();
    }

    /**
     * Confirma una compra simulada mediante el servicio de pedidos.
     *
     * Delega las comprobaciones de cotización, stock y solicitud,
     * así como el registro del pedido y la actualización del carrito.
     *
     * @param datos Entrega, dirección, medio de pago y aceptación.
     * @param cotizacion Cotización conservada al abrir la confirmación.
     * @param solicitud Identificador de la solicitud de compra.
     * @returns Promesa con el pedido confirmado.
     */
    confirmar(
        datos: DatosCompra,
        cotizacion: string,
        solicitud: string
    ): Promise<Pedido> {
        return pedidos.confirmarCompra(
        datos,
        cotizacion,
        solicitud
        );
    }

    /**
     * Crea un producto o actualiza uno existente.
     *
     * @param datos Información del producto.
     * @param id Identificador del producto o null para crear uno nuevo.
     * @returns Resultado del servicio de productos.
     */
    guardarProducto(datos: Producto, id: string | null) {
        return productos.guardarProducto(datos, id);
    }

    /**
     * Modifica el estado de publicación de un producto.
     *
     * @param id Identificador del producto.
     * @param activo true para publicar; false para retirar.
     */
    publicar(id: string, activo: boolean): void {
        productos.cambiarPublicacion(id, activo);
    }

    /**
     * Actualiza los datos de un cliente desde la administración.
     *
     * @param id Identificador de la cuenta.
     * @param datos Datos modificados del cliente.
     */
    guardarCliente(id: string, datos: DatosCuenta): void {
        administracion.editarCliente(id, datos);
    }

    /**
     * Activa o desactiva una cuenta de cliente.
     *
     * @param id Identificador de la cuenta.
     * @param activo true para activar; false para desactivar.
     */
    activarCliente(id: string, activo: boolean): void {
        administracion.cambiarEstadoCliente(id, activo);
    }

    /**
     * Prepara una imagen seleccionada desde el computador.
     *
     * @param archivo Archivo de imagen seleccionado.
     * @returns Promesa con la imagen preparada como cadena de datos.
     */
    foto(archivo: File): Promise<string> {
        return prepararFotoProducto(archivo);
    }

    /**
     * Formatea un importe en pesos chilenos.
     *
     * @param valor Importe que se desea presentar.
     * @returns Importe con el formato monetario de la tienda.
     */
    moneda(valor: number) {
        return productos.formatoPesos(valor);
    }

    /**
     * Calcula el precio de venta de un producto.
     *
     * @param producto Producto cuyo descuento se aplicará.
     * @returns Precio final calculado por el servicio de productos.
     */
    precioFinal(producto: Producto) {
        return productos.precioVenta(producto);
    }
    }