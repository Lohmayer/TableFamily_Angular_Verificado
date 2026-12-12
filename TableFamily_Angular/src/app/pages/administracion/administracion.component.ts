    import {
    ChangeDetectorRef,
    Component,
    inject
    } from '@angular/core';

    import { CommonModule } from '@angular/common';

    import {
    AbstractControl,
    FormBuilder,
    FormsModule,
    ReactiveFormsModule,
    ValidationErrors,
    ValidatorFn,
    Validators
    } from '@angular/forms';

    import { TiendaService } from '../../core/tienda.service';
    import { Producto } from '../../models/producto';
    import { Cuenta } from '../../models/cuenta';
    import { CATEGORIAS } from '../../data/categorias';

    import {
    ModalComponent
    } from '../../shared/modal/modal.component';

    import {
    PedidoCardComponent
    } from '../../shared/pedido-card/pedido-card.component';

    import {
    imagenProductoValida
    } from '../../mock/validaciones/productos.js';

    import {
    cumpleEdad
    } from '../../mock/validaciones/formularios.js';

    /**
     * Comprueba enteros seguros.
     * Validators.required controla los campos vacíos.
     */
    const numeroEntero: ValidatorFn = (
    control: AbstractControl
    ): ValidationErrors | null => {
    const valor = control.value;

    if (
        valor === null ||
        valor === undefined ||
        valor === ''
    ) {
        return null;
    }

    return typeof valor === 'number' && Number.isSafeInteger(valor)
        ? null
        : { entero: true };
    };

    /**
     * Adapta las reglas de imágenes a los formularios reactivos.
     */
    const imagenValida: ValidatorFn = control => {
    if (!control.value) {
        return null;
    }

    return imagenProductoValida(control.value)
        ? null
        : { imagenInvalida: true };
    };

    /**
     * Comprueba una fecha válida y una edad mínima de 13 años.
     */
    const edadValida: ValidatorFn = control => {
    if (!control.value) {
        return null;
    }

    return cumpleEdad(String(control.value))
        ? null
        : { edadMinima: true };
    };

    /**
     * Comprueba que la categoría exista.
     */
    const categoriaValida: ValidatorFn = control => {
    if (!control.value) {
        return null;
    }

    return CATEGORIAS.some(
        categoria => categoria.id === control.value
    )
        ? null
        : { categoriaInvalida: true };
    };

    interface CambioPendiente {
    tipo: 'producto' | 'usuario';
    id: string;
    activo: boolean;
    nombre: string;
    }

    interface VentaPorProducto {
    nombre: string;
    cantidad: number;
    total: number;
    }

    /**
     * Administra productos de la API, clientes
     * e informes de la simulación.
     */
    @Component({
    selector: 'app-administracion',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        ModalComponent,
        PedidoCardComponent
    ],
    templateUrl: './administracion.component.html'
    })
    export class AdministracionComponent {
    readonly tienda = inject(TiendaService);
    readonly categorias = CATEGORIAS;

    private readonly fb = inject(FormBuilder);

    private readonly detectorCambios = inject(
        ChangeDetectorRef
    );

    secciones = [
        'Productos',
        'Usuarios',
        'Pedidos',
        'Informes'
    ];

    seccion = 'Productos';
    busqueda = '';
    categoria = '';
    estado = 'todos';

    mensaje = '';
    fallo = false;

    editor = false;
    id: string | null = null;
    resultado = '';
    guardando = false;

    fotoPendiente = false;
    fotoEstado = '';

    private fotoVersion = 0;

    cliente: Cuenta | null = null;
    mensajeCliente = '';

    pendiente: CambioPendiente | null = null;
    actualizandoEstado = false;
    resultadoEstado = '';

    eliminacion: Producto | null = null;
    eliminando = false;
    resultadoEliminacion = '';

    mes = this.mesLocal(new Date());

    readonly camposCliente = [
        {
        id: 'nombre',
        label: 'Nombre completo',
        tipo: 'text'
        },
        {
        id: 'usuario',
        label: 'Nombre de usuario',
        tipo: 'text'
        },
        {
        id: 'correo',
        label: 'Correo electrónico',
        tipo: 'email'
        },
        {
        id: 'nacimiento',
        label: 'Fecha de nacimiento',
        tipo: 'date'
        },
        {
        id: 'direccion',
        label: 'Dirección (opcional)',
        tipo: 'text'
        }
    ] as const;

    readonly formularioProducto = this.fb.nonNullable.group({
        id: [''],

        nombre: [
        '',
        [
            Validators.required,
            Validators.pattern(/\S/),
            Validators.maxLength(100)
        ]
        ],

        categoria: [
        'estrategia',
        [
            Validators.required,
            categoriaValida
        ]
        ],

        descripcion: [
        '',
        [
            Validators.required,
            Validators.pattern(/\S/),
            Validators.maxLength(1000)
        ]
        ],

        imagen: [
        '',
        [
            Validators.required,
            imagenValida
        ]
        ],

        precio: [
        1,
        [
            Validators.required,
            numeroEntero,
            Validators.min(1),
            Validators.max(1_000_000_000)
        ]
        ],

        descuento: [
        0,
        [
            Validators.required,
            numeroEntero,
            Validators.min(0),
            Validators.max(100)
        ]
        ],

        stock: [
        0,
        [
            Validators.required,
            numeroEntero,
            Validators.min(0),
            Validators.max(1_000_000)
        ]
        ],

        activo: [true]
    });

    readonly formularioCliente = this.fb.nonNullable.group({
        nombre: [
        '',
        [
            Validators.required,
            Validators.pattern(/\S/)
        ]
        ],

        usuario: [
        '',
        [
            Validators.required,
            Validators.pattern(/\S/)
        ]
        ],

        correo: [
        '',
        [
            Validators.required,
            Validators.email
        ]
        ],

        nacimiento: [
        '',
        [
            Validators.required,
            edadValida
        ]
        ],

        direccion: ['']
    });

    get ocupado(): boolean {
        return (
        this.guardando ||
        this.actualizandoEstado ||
        this.eliminando
        );
    }

    get edicion(): Producto {
        return this.formularioProducto.getRawValue();
    }

    get imagenes() {
        const lista = this.tienda.inventario
        .filter(
            producto => !producto.imagen.startsWith('data:')
        )
        .map(producto => [
            producto.imagen,
            {
            nombre: producto.nombre,
            ruta: producto.imagen
            }
        ] as const);

        return [...new Map(lista).values()];
    }

    get productos(): Producto[] {
        const texto = this.busqueda.trim().toLocaleLowerCase();

        return this.tienda.inventario.filter(producto => {
        const nombre = producto.nombre
            .toLocaleLowerCase()
            .includes(texto);

        const categoria =
            !this.categoria ||
            producto.categoria === this.categoria;

        const estado =
            this.estado === 'todos' ||
            (
            this.estado === 'publicados'
                ? producto.activo
                : !producto.activo
            );

        return nombre && categoria && estado;
        });
    }

    get activos(): number {
        return this.tienda.inventario.filter(
        producto => producto.activo
        ).length;
    }

    mesLocal(fecha: Date): string {
        const mes = String(
        fecha.getMonth() + 1
        ).padStart(2, '0');

        return `${fecha.getFullYear()}-${mes}`;
    }

    get pedidosMes() {
        return this.tienda.pedidos.filter(pedido => {
        return (
            !this.mes ||
            this.mesLocal(new Date(pedido.fecha)) === this.mes
        );
        });
    }

    get ventas(): number {
        return this.pedidosMes.reduce(
        (suma, pedido) => suma + pedido.total,
        0
        );
    }

    get unidades(): number {
        return this.pedidosMes.reduce((suma, pedido) => {
        return suma + pedido.lineas.reduce(
            (cantidad, linea) => cantidad + linea.cantidad,
            0
        );
        }, 0);
    }

    /**
     * Agrupa las ventas por producto y las ordena
     * por unidades vendidas.
     */
    get masVendidos(): VentaPorProducto[] {
        const ventas = new Map<string, VentaPorProducto>();

        for (const pedido of this.pedidosMes) {
        for (const linea of pedido.lineas) {
            const venta = ventas.get(linea.productoId) ?? {
            nombre: linea.nombre,
            cantidad: 0,
            total: 0
            };

            venta.cantidad += linea.cantidad;
            venta.total += linea.subtotal;

            ventas.set(linea.productoId, venta);
        }
        }

        return [...ventas.values()].sort(
        (a, b) => b.cantidad - a.cantidad
        );
    }

    /**
     * Permite reintentar la carga del catálogo.
     */
    async recargarProductos(): Promise<void> {
        if (
        this.ocupado ||
        this.tienda.cargandoProductos()
        ) {
        return;
        }

        try {
        await this.tienda.cargarProductos();
        } catch (error) {
        this.mensaje = this.mensajeError(
            error,
            'No se pudieron cargar los juegos.'
        );

        this.fallo = true;
        } finally {
        this.detectorCambios.markForCheck();
        }
    }

    nuevo(): Producto {
        return {
        id: '',
        nombre: '',
        categoria: 'estrategia',
        descripcion: '',
        imagen: '',
        precio: 1,
        descuento: 0,
        stock: 0,
        activo: true
        };
    }

    /**
     * Abre el editor para crear o modificar un juego.
     */
    abrir(producto?: Producto): void {
        if (this.ocupado) {
        return;
        }

        this.fotoVersion++;
        this.id = producto?.id ?? null;

        this.formularioProducto.enable({
        emitEvent: false
        });

        this.formularioProducto.reset(
        producto ? { ...producto } : this.nuevo()
        );

        this.resultado = '';
        this.fotoEstado = '';
        this.fotoPendiente = false;
        this.editor = true;
    }

    cerrarEditor(): void {
        if (this.guardando) {
        return;
        }

        this.fotoVersion++;
        this.editor = false;
        this.fotoPendiente = false;
    }

    limpiarProducto(): void {
        if (this.guardando) {
        return;
        }

        const activo =
        this.formularioProducto.controls.activo.value;

        this.fotoVersion++;

        this.formularioProducto.reset({
        ...this.nuevo(),
        id: this.id ?? '',
        activo
        });

        this.resultado = '';
        this.fotoEstado = '';
        this.fotoPendiente = false;
    }

    borrarResultadoProducto(): void {
        this.resultado = '';
    }

    errorProducto(campo: string): string {
        const control = this.formularioProducto.get(campo);

        if (
        !control ||
        (!control.touched && !control.dirty)
        ) {
        return '';
        }

        if (
        control.hasError('required') ||
        control.hasError('pattern')
        ) {
        return 'Completa este campo con un valor válido.';
        }

        if (control.hasError('maxlength')) {
        const limite =
            control.getError('maxlength').requiredLength;

        return `No puede superar los ${limite} caracteres.`;
        }

        if (control.hasError('categoriaInvalida')) {
        return 'Selecciona una categoría válida.';
        }

        if (control.hasError('imagenInvalida')) {
        return 'Selecciona una imagen del proyecto o sube una foto válida.';
        }

        if (
        control.hasError('entero') ||
        control.hasError('min') ||
        control.hasError('max')
        ) {
        switch (campo) {
            case 'precio':
            return 'Ingresa un precio entero entre $1 y $1.000.000.000.';

            case 'descuento':
            return 'Ingresa un descuento entero entre 0 y 100 %.';

            case 'stock':
            return 'Ingresa un stock entero entre 0 y 1.000.000.';
        }
        }

        return '';
    }

    /**
     * Espera el POST o PUT antes de cerrar el editor.
     *
     * Si la API falla, conserva el formulario
     * para corregir o reintentar.
     */
    async guardar(): Promise<void> {
        if (this.ocupado || this.fotoPendiente) {
        return;
        }

        this.resultado = '';
        this.formularioProducto.markAllAsTouched();

        if (this.formularioProducto.invalid) {
        this.resultado = 'Revisa los campos indicados.';
        return;
        }

        const producto = this.edicion;
        const id = this.id;

        this.guardando = true;

        this.formularioProducto.disable({
        emitEvent: false
        });

        try {
        const guardado = await this.tienda.guardarProducto(
            producto,
            id
        );

        this.mensaje =
            `“${guardado.nombre}” se guardó correctamente.`;

        this.fallo = false;
        this.fotoVersion++;
        this.editor = false;
        } catch (error) {
        this.resultado = this.mensajeError(
            error,
            'No se pudo guardar el juego.'
        );
        } finally {
        this.guardando = false;

        this.formularioProducto.enable({
            emitEvent: false
        });

        this.detectorCambios.markForCheck();
        }
    }

    /**
     * Descarta respuestas de imágenes que ya no
     * corresponden al editor actual.
     */
    async subir(evento: Event): Promise<void> {
        const entrada = evento.target as HTMLInputElement;
        const archivo = entrada.files?.[0];

        entrada.value = '';

        if (!archivo || this.guardando) {
        return;
        }

        const version = ++this.fotoVersion;

        this.fotoPendiente = true;
        this.fotoEstado = 'Preparando foto…';
        this.resultado = '';

        try {
        const foto = await this.tienda.foto(archivo);

        if (version !== this.fotoVersion) {
            return;
        }

        const control =
            this.formularioProducto.controls.imagen;

        control.setValue(foto);
        control.markAsDirty();
        control.markAsTouched();

        this.fotoEstado =
            'Foto lista. Presiona Guardar juego para conservarla.';
        } catch (error) {
        if (version === this.fotoVersion) {
            this.fotoEstado = this.mensajeError(
            error,
            'No se pudo preparar la foto.'
            );
        }
        } finally {
        if (version === this.fotoVersion) {
            this.fotoPendiente = false;
        }

        this.detectorCambios.markForCheck();
        }
    }

    editarCliente(usuario: Cuenta): void {
        if (this.ocupado) {
        return;
        }

        this.cliente = usuario;

        this.formularioCliente.reset({
        nombre: usuario.nombre,
        usuario: usuario.usuario,
        correo: usuario.correo,
        nacimiento: usuario.nacimiento,
        direccion: usuario.direccion
        });

        this.mensajeCliente = '';
    }

    limpiarCliente(): void {
        this.formularioCliente.reset();
        this.mensajeCliente = '';
    }

    borrarMensajeCliente(): void {
        this.mensajeCliente = '';
    }

    errorCliente(campo: string): string {
        const control = this.formularioCliente.get(campo);

        if (
        !control ||
        (!control.touched && !control.dirty)
        ) {
        return '';
        }

        if (
        control.hasError('required') ||
        control.hasError('pattern')
        ) {
        return 'Este campo es obligatorio y no puede contener solo espacios.';
        }

        if (control.hasError('email')) {
        return 'Ingresa un correo electrónico válido.';
        }

        if (control.hasError('edadMinima')) {
        return 'Ingresa una fecha válida y una edad mínima de 13 años.';
        }

        return '';
    }

    guardarCliente(): void {
        if (!this.cliente || this.ocupado) {
        return;
        }

        this.mensajeCliente = '';
        this.formularioCliente.markAllAsTouched();

        if (this.formularioCliente.invalid) {
        this.mensajeCliente = 'Revisa los campos indicados.';
        return;
        }

        try {
        this.tienda.guardarCliente(
            this.cliente.id,
            this.formularioCliente.getRawValue()
        );

        this.mensaje = 'Datos del cliente actualizados.';
        this.fallo = false;
        this.cliente = null;
        } catch (error) {
        this.mensajeCliente = this.mensajeError(
            error,
            'No se pudieron actualizar los datos del cliente.'
        );
        }
    }

    solicitarCambioProducto(producto: Producto): void {
        if (this.ocupado) {
        return;
        }

        this.resultadoEstado = '';

        this.pendiente = {
        tipo: 'producto',
        id: producto.id,
        activo: !producto.activo,
        nombre: producto.nombre
        };
    }

    solicitarCambioUsuario(usuario: Cuenta): void {
        if (this.ocupado) {
        return;
        }

        this.resultadoEstado = '';

        this.pendiente = {
        tipo: 'usuario',
        id: usuario.id,
        activo: !usuario.activo,
        nombre: usuario.usuario
        };
    }

    cerrarEstado(): void {
        if (this.actualizandoEstado) {
        return;
        }

        this.pendiente = null;
        this.resultadoEstado = '';
    }

    /**
     * Espera el cambio de publicación.
     * Mantiene la confirmación abierta si falla.
     */
    async confirmarEstado(): Promise<void> {
        if (!this.pendiente || this.ocupado) {
        return;
        }

        const cambio = this.pendiente;

        this.actualizandoEstado = true;
        this.resultadoEstado = '';

        try {
        if (cambio.tipo === 'producto') {
            await this.tienda.publicar(
            cambio.id,
            cambio.activo
            );
        } else {
            this.tienda.activarCliente(
            cambio.id,
            cambio.activo
            );
        }

        this.mensaje = 'Estado actualizado correctamente.';
        this.fallo = false;
        this.pendiente = null;
        } catch (error) {
        this.resultadoEstado = this.mensajeError(
            error,
            'No se pudo actualizar el estado.'
        );

        this.mensaje = this.resultadoEstado;
        this.fallo = true;
        } finally {
        this.actualizandoEstado = false;
        this.detectorCambios.markForCheck();
        }
    }

    /**
     * Prepara una confirmación independiente
     * de retirar o publicar.
     */
    solicitarEliminacion(producto: Producto): void {
        if (this.ocupado) {
        return;
        }

        this.eliminacion = producto;
        this.resultadoEliminacion = '';
    }

    cerrarEliminacion(): void {
        if (this.eliminando) {
        return;
        }

        this.eliminacion = null;
        this.resultadoEliminacion = '';
    }

    /**
     * Ejecuta DELETE después de confirmar la eliminación.
     */
    async confirmarEliminacion(): Promise<void> {
        if (!this.eliminacion || this.ocupado) {
        return;
        }

        const producto = this.eliminacion;

        this.eliminando = true;
        this.resultadoEliminacion = '';

        try {
        await this.tienda.eliminarProducto(producto.id);

        this.mensaje =
            `“${producto.nombre}” se eliminó del inventario.`;

        this.fallo = false;
        this.eliminacion = null;
        } catch (error) {
        this.resultadoEliminacion = this.mensajeError(
            error,
            'No se pudo eliminar el juego.'
        );
        } finally {
        this.eliminando = false;
        this.detectorCambios.markForCheck();
        }
    }

    /**
     * Descarga los pedidos del período como archivo CSV.
     */
    exportar(): void {
        const filas = [
        ['Pedido', 'Fecha', 'Cliente', 'Total'],

        ...this.pedidosMes.map(pedido => [
            pedido.codigo,
            new Date(pedido.fecha).toLocaleString('es-CL'),
            pedido.cliente.nombre,
            pedido.total
        ])
        ];

        const texto = '\uFEFF' + filas
        .map(fila => {
            return fila
            .map(celda => {
                return '"' +
                String(celda).replaceAll('"', '""') +
                '"';
            })
            .join(';');
        })
        .join('\r\n');

        const archivo = new Blob(
        [texto],
        {
            type: 'text/csv;charset=utf-8'
        }
        );

        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement('a');

        enlace.href = url;

        enlace.download =
        `ventas-tablefamily-${this.mes || 'todos'}.csv`;

        enlace.click();

        setTimeout(() => {
        URL.revokeObjectURL(url);
        }, 1000);
    }

    private mensajeError(
        error: unknown,
        alternativa: string
    ): string {
        return error instanceof Error
        ? error.message
        : alternativa;
    }
    }