    import {
    DestroyRef,
    Injectable,
    inject,
    signal
    } from '@angular/core';

    import {
    HttpClient,
    HttpErrorResponse
    } from '@angular/common/http';

    import {
    firstValueFrom,
    timeout
    } from 'rxjs';

    import { Producto } from '../models/producto';

    import {
    Cuenta,
    DatosCompra,
    DatosCuenta,
    Pedido,
    Resumen
    } from '../models/cuenta';

    import { ProductosApiService } from './productos-api.service';

    import * as sesion from '../mock/servicios/sesion.js';
    import * as usuarios from '../mock/servicios/usuarios.js';
    import * as productos from '../mock/servicios/productos.js';
    import * as carrito from '../mock/servicios/carrito.js';
    import * as pedidos from '../mock/servicios/pedidos.js';

    import * as administracion
    from '../mock/servicios/administracion-usuarios.js';

    import {
    leerDatos,
    guardarDatos
    } from '../mock/servicios/almacenamiento.js';

    import {
    validarProducto
    } from '../mock/validaciones/productos.js';

    import {
    validarCompra
    } from '../mock/validaciones/compra.js';

    import {
    prepararFotoProducto
    } from '../mock/media/imagenes-producto.js';

    interface LineaGuardada {
    productoId: string;
    cantidad: number;
    }

    type PedidoConfirmado = Pedido & {
    solicitudId: string;
    };

    /**
     * Conecta las vistas con la API de productos y la simulación de cuentas.
     *
     * El catálogo y el stock proceden de JSON Server.
     * Las cuentas, las líneas del carrito y la copia del historial
     * se conservan en el navegador.
     */
    @Injectable({
    providedIn: 'root'
    })
    export class TiendaService {
    private readonly api = inject(ProductosApiService);
    private readonly http = inject(HttpClient);
    private readonly destruir = inject(DestroyRef);

    private readonly revision = signal(0);
    private readonly catalogo = signal<Producto[]>([]);

    private catalogoListo = false;
    private versionCarga = 0;
    private modificando = false;
    private comprando = false;

    readonly accesoAbierto = signal(false);
    readonly cargandoProductos = signal(false);
    readonly errorProductos = signal('');

    constructor() {
        const actualizar = (): void => {
        this.revision.update(valor => valor + 1);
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

        this.destruir.onDestroy(() => {
        eventos.forEach(evento => {
            document.removeEventListener(evento, actualizar);
        });

        window.removeEventListener('storage', actualizar);
        });

        void this.cargarProductos().catch(() => undefined);
    }

    get usuario(): Cuenta | null {
        this.revision();

        return sesion.obtenerSesion();
    }

    get productos(): Producto[] {
        return this.catalogo().filter(
        producto => producto.activo
        );
    }

    get inventario(): Producto[] {
        this.exigirAdministrador();

        return this.catalogo();
    }

    get cuentas(): Cuenta[] {
        this.revision();

        return administracion.listarCuentas();
    }

    get carrito(): Resumen {
        this.revision();

        return carrito.obtenerCarrito(
        this.catalogo()
        ) as Resumen;
    }

    get cantidad(): number {
        return this.usuario?.rol === 'administrador'
        ? 0
        : this.carrito.unidades;
    }

    get compras(): Pedido[] {
        this.revision();

        return pedidos.listarMisPedidos();
    }

    get pedidos(): Pedido[] {
        this.revision();

        return pedidos.listarPedidosAdministracion();
    }

    /**
     * Consulta el inventario de la API y actualiza las vistas.
     *
     * @returns Promesa que termina cuando se recibe el catálogo.
     */
    async cargarProductos(): Promise<void> {
        const version = ++this.versionCarga;

        this.cargandoProductos.set(true);
        this.errorProductos.set('');

        try {
        const lista = await firstValueFrom(
            this.api.listar().pipe(
            timeout(10_000)
            )
        );

        if (version === this.versionCarga) {
            this.catalogo.set(lista);
            this.catalogoListo = true;
        }
        } catch (error) {
        const fallo = this.errorOperacion(
            error,
            'No se pudieron cargar los juegos.'
        );

        if (version === this.versionCarga) {
            this.catalogoListo = false;
            this.errorProductos.set(fallo.message);
        }

        throw fallo;
        } finally {
        if (version === this.versionCarga) {
            this.cargandoProductos.set(false);
        }
        }
    }

    async login(
        nombre: string,
        clave: string
    ): Promise<Cuenta> {
        const usuario = await sesion.iniciarSesion(
        nombre,
        clave
        );

        this.revision.update(valor => valor + 1);

        void this.cargarProductos().catch(() => undefined);

        return usuario;
    }

    salir(): void {
        sesion.cerrarSesion();
    }

    async registrar(datos: DatosCuenta) {
        const usuario = await usuarios.registrarUsuario(datos);

        this.revision.update(valor => valor + 1);

        return usuario;
    }

    guardarPerfil(datos: DatosCuenta) {
        return sesion.guardarMiPerfil(datos);
    }

    agregar(id: string, cantidad = 1): void {
        carrito.agregarAlCarrito(
        id,
        cantidad,
        this.exigirCatalogo()
        );
    }

    cantidadProducto(
        id: string,
        cantidad: number
    ): void {
        carrito.cambiarCantidad(
        id,
        cantidad,
        this.exigirCatalogo()
        );
    }

    quitar(id: string): void {
        carrito.quitarDelCarrito(id);
    }

    vaciar(): void {
        carrito.vaciarCarrito();
    }

    /**
     * Confirma en la API el pedido y su descuento de stock.
     *
     * Conserva el identificador de solicitud para permitir
     * reintentos sin generar una segunda compra.
     *
     * @param datos Entrega, dirección, pago simulado y aceptación.
     * @param cotizacion Precios y cantidades aceptados por el cliente.
     * @param solicitud Identificador de esta confirmación.
     * @returns Pedido confirmado por el servidor.
     */
    async confirmar(
        datos: DatosCompra,
        cotizacion: string,
        solicitud: string
    ): Promise<Pedido> {
        if (this.comprando) {
        throw new Error(
            'Ya se está procesando una compra.'
        );
        }

        const usuario = this.usuario;

        if (!usuario || usuario.rol !== 'cliente') {
        throw new Error(
            'Inicia sesión con una cuenta de cliente para comprar.'
        );
        }

        const errores = validarCompra(datos);
        const mensajes = Object.values(errores) as string[];

        if (mensajes.length) {
        throw new Error(mensajes[0]);
        }

        if (!solicitud.trim()) {
        throw new Error(
            'Vuelve a abrir la confirmación de compra.'
        );
        }

        this.exigirCatalogo();

        const resumen = this.carrito;

        this.comprando = true;

        try {
        const pedido = await firstValueFrom(
            this.http.post<PedidoConfirmado>(
            '/api/compras-simuladas',
            {
                usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                correo: usuario.correo,
                rol: usuario.rol
                },
                datos,
                lineas: resumen.lineas.map(linea => ({
                productoId: linea.productoId,
                cantidad: linea.cantidad
                })),
                cotizacion,
                solicitudId: solicitud
            }
            ).pipe(
            timeout(15_000)
            )
        );

        try {
            this.registrarCompraLocal(pedido);
        } catch {
            throw new Error(
            'La API confirmó la compra, pero no se pudo guardar su copia local. ' +
            'Libera espacio en el navegador y vuelve a confirmar sin cerrar esta ventana. ' +
            'Se recuperará el mismo pedido.'
            );
        }

        return pedido;
        } catch (error) {
        throw this.errorOperacion(
            error,
            'No se pudo confirmar la compra.'
        );
        } finally {
        // Actualiza el stock también después de conflictos o reintentos.
        await this.cargarProductos().catch(() => undefined);

        this.comprando = false;
        }
    }

    /**
     * Crea o actualiza un juego mediante POST o PUT.
     *
     * @param datos Valores del formulario de producto.
     * @param id Identificador existente o null para crear.
     * @returns Producto guardado por JSON Server.
     */
    async guardarProducto(
        datos: Producto,
        id: string | null
    ): Promise<Producto> {
        return this.modificarInventario(async () => {
        const errores = validarProducto(datos);
        const mensajes = Object.values(errores) as string[];

        if (mensajes.length) {
            throw new Error(mensajes[0]);
        }

        const nombre = datos.nombre.trim();

        const existente = id
            ? this.catalogo().find(producto => producto.id === id)
            : undefined;

        if (id && !existente) {
            throw new Error(
            'El juego ya no está disponible en el inventario.'
            );
        }

        const repetido = this.catalogo().some(producto => {
            return (
            producto.id !== id &&
            producto.categoria === datos.categoria &&
            producto.nombre.trim().toLocaleLowerCase() ===
                nombre.toLocaleLowerCase()
            );
        });

        if (repetido) {
            throw new Error(
            'Ya existe un juego con ese nombre en la categoría seleccionada.'
            );
        }

        const valores: Omit<Producto, 'id'> = {
            nombre,
            categoria: datos.categoria,
            descripcion: datos.descripcion.trim(),
            imagen: datos.imagen,
            precio: Number(datos.precio),
            descuento: Number(datos.descuento),
            stock: Number(datos.stock),
            activo: existente?.activo ?? true
        };

        const operacion = id
            ? this.api.actualizar(id, {
                ...valores,
                id
            })
            : this.api.crear(valores);

        const guardado = await firstValueFrom(
            operacion.pipe(
            timeout(15_000)
            )
        );

        this.actualizarProductoEnMemoria(guardado);

        return guardado;
        });
    }

    /**
     * Cambia la publicación de un juego mediante PUT.
     *
     * @param id Identificador del juego.
     * @param activo true para publicar y false para retirar.
     */
    async publicar(
        id: string,
        activo: boolean
    ): Promise<void> {
        await this.modificarInventario(async () => {
        if (typeof activo !== 'boolean') {
            throw new Error(
            'El estado de publicación no es válido.'
            );
        }

        const producto = this.catalogo().find(
            item => item.id === id
        );

        if (!producto) {
            throw new Error(
            'No se encontró el juego.'
            );
        }

        const guardado = await firstValueFrom(
            this.api.actualizar(id, {
            ...producto,
            activo
            }).pipe(
            timeout(15_000)
            )
        );

        this.actualizarProductoEnMemoria(guardado);
        });
    }

    /**
     * Elimina definitivamente un juego mediante DELETE.
     *
     * @param id Identificador del juego que se desea eliminar.
     */
    async eliminarProducto(id: string): Promise<void> {
        await this.modificarInventario(async () => {
        await firstValueFrom(
            this.api.eliminar(id).pipe(
            timeout(15_000)
            )
        );

        this.versionCarga++;
        this.cargandoProductos.set(false);

        this.catalogo.update(lista => {
            return lista.filter(
            producto => producto.id !== id
            );
        });
        });
    }

    guardarCliente(
        id: string,
        datos: DatosCuenta
    ): void {
        administracion.editarCliente(id, datos);
    }

    activarCliente(
        id: string,
        activo: boolean
    ): void {
        administracion.cambiarEstadoCliente(id, activo);
    }

    foto(archivo: File): Promise<string> {
        return prepararFotoProducto(archivo);
    }

    moneda(valor: number): string {
        return productos.formatoPesos(valor);
    }

    precioFinal(producto: Producto): number {
        return productos.precioVenta(producto);
    }

    private exigirAdministrador(): void {
        if (this.usuario?.rol !== 'administrador') {
        throw new Error(
            'Inicia sesión como administrador para gestionar el inventario.'
        );
        }
    }

    private exigirCatalogo(): Producto[] {
        if (!this.catalogoListo) {
        throw new Error(
            this.errorProductos() ||
            'Espera a que termine de cargar el catálogo.'
        );
        }

        return this.catalogo();
    }

    /**
     * Espera las operaciones de la API antes de terminar el cambio.
     */
    private async modificarInventario<T>(
        accion: () => Promise<T>
    ): Promise<T> {
        this.exigirAdministrador();

        if (this.modificando) {
        throw new Error(
            'Espera a que termine el cambio anterior.'
        );
        }

        this.modificando = true;

        try {
        await this.cargarProductos();

        this.exigirAdministrador();

        return await accion();
        } catch (error) {
        throw this.errorOperacion(
            error,
            'No se pudo actualizar el inventario.'
        );
        } finally {
        this.modificando = false;
        }
    }

    /**
     * Actualiza el catálogo con el producto devuelto por la API.
     */
    private actualizarProductoEnMemoria(
        producto: Producto
    ): void {
        // Evita que una consulta anterior sobrescriba este cambio.
        this.versionCarga++;
        this.cargandoProductos.set(false);

        this.catalogo.update(lista => {
        const existe = lista.some(
            item => item.id === producto.id
        );

        return existe
            ? lista.map(item => {
                return item.id === producto.id
                ? producto
                : item;
            })
            : [...lista, producto];
        });
    }

    /**
     * Guarda una copia del pedido sin descontar nuevamente el stock.
     */
    private registrarCompraLocal(
        pedido: PedidoConfirmado
    ): void {
        const base = leerDatos() as {
        pedidos: PedidoConfirmado[];
        carritos: Record<string, LineaGuardada[]>;
        };

        const historial = base.pedidos;

        const existe = historial.some(anterior => {
        return (
            anterior.usuarioId === pedido.usuarioId &&
            anterior.solicitudId === pedido.solicitudId
        );
        });

        if (existe) {
        return;
        }

        const lineas = base.carritos[pedido.usuarioId] ?? [];

        if (!Array.isArray(lineas)) {
        throw new Error(
            'El carrito guardado tiene un formato inválido.'
        );
        }

        /*
        * Conserva unidades agregadas desde otra pestaña
        * mientras la compra estaba siendo procesada.
        */
        base.carritos[pedido.usuarioId] = lineas.flatMap(linea => {
        const comprada = pedido.lineas.find(
            item => item.productoId === linea.productoId
        );

        const cantidad =
            linea.cantidad - (comprada?.cantidad ?? 0);

        return cantidad > 0
            ? [{
                ...linea,
                cantidad
            }]
            : [];
        });

        historial.push(pedido);

        guardarDatos(base);

        this.revision.update(valor => valor + 1);

        document.dispatchEvent(
        new CustomEvent('carrito:cambio')
        );

        document.dispatchEvent(
        new CustomEvent('pedidos:cambio')
        );
    }

    /**
     * Convierte los errores HTTP en mensajes para las vistas.
     */
    private errorOperacion(
        error: unknown,
        mensaje: string
    ): Error {
        if (error instanceof HttpErrorResponse) {
        if (error.status === 0) {
            return new Error(
            'No se pudo conectar con la API. ' +
            'Comprueba que npm run api esté ejecutándose.'
            );
        }

        const detalle = error.error?.message;

        return new Error(
            typeof detalle === 'string' && detalle
            ? detalle
            : mensaje
        );
        }

        if (
        error instanceof Error &&
        error.name === 'TimeoutError'
        ) {
        return new Error(
            'La API tardó demasiado en responder. Vuelve a intentarlo.'
        );
        }

        return error instanceof Error
        ? error
        : new Error(mensaje);
    }
    }