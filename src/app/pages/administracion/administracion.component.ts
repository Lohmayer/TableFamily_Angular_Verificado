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

    import { ModalComponent } from '../../shared/modal/modal.component';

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
     * Comprueba que un valor numérico sea un entero seguro.
     *
     * Los campos vacíos se controlan con Validators.required.
     */
    const numeroEntero: ValidatorFn = (
    control: AbstractControl
    ): ValidationErrors | null => {
    const valor = control.value;

    if (valor === null || valor === undefined || valor === '') {
        return null;
    }

    return typeof valor === 'number' && Number.isSafeInteger(valor)
        ? null
        : { entero: true };
    };

    /**
     * Adapta la comprobación de imágenes del proyecto
     * al sistema de validadores reactivos de Angular.
     */
    const imagenValida: ValidatorFn = (
    control: AbstractControl
    ): ValidationErrors | null => {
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
    const edadValida: ValidatorFn = (
    control: AbstractControl
    ): ValidationErrors | null => {
    if (!control.value) {
        return null;
    }

    return cumpleEdad(String(control.value))
        ? null
        : { edadMinima: true };
    };

    /**
     * Comprueba que la categoría exista en el catálogo.
     */
    const categoriaValida: ValidatorFn = (
    control: AbstractControl
    ): ValidationErrors | null => {
    if (!control.value) {
        return null;
    }

    return CATEGORIAS.some(categoria => categoria.id === control.value)
        ? null
        : { categoriaInvalida: true };
    };

    interface CambioPendiente {
    tipo: 'producto' | 'usuario';
    id: string;
    activo: boolean;
    nombre: string;
    }

    /**
     * Administra el inventario, los clientes y los informes de ventas.
     *
     * Los datos se consultan y modifican mediante TiendaService.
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
    private readonly detectorCambios = inject(ChangeDetectorRef);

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

    fotoPendiente = false;
    fotoEstado = '';

    private fotoVersion = 0;

    cliente: Cuenta | null = null;
    mensajeCliente = '';

    pendiente: CambioPendiente | null = null;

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

    /**
     * Obtiene los valores actuales del editor como un producto.
     */
    get edicion(): Producto {
        return this.formularioProducto.getRawValue();
    }

    get imagenes() {
        const imagenes = this.tienda.inventario
        .filter(producto => !producto.imagen.startsWith('data:'))
        .map(producto => [
            producto.imagen,
            {
            nombre: producto.nombre,
            ruta: producto.imagen
            }
        ] as const);

        return [...new Map(imagenes).values()];
    }

    get productos() {
        const busqueda = this.busqueda.trim().toLocaleLowerCase();

        return this.tienda.inventario.filter(producto => {
        const coincideNombre = producto.nombre
            .toLocaleLowerCase()
            .includes(busqueda);

        const coincideCategoria =
            !this.categoria ||
            producto.categoria === this.categoria;

        const coincideEstado =
            this.estado === 'todos' ||
            (
            this.estado === 'publicados'
                ? producto.activo
                : !producto.activo
            );

        return coincideNombre && coincideCategoria && coincideEstado;
        });
    }

    get activos(): number {
        return this.tienda.inventario.filter(
        producto => producto.activo
        ).length;
    }

    mesLocal(fecha: Date): string {
        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');

        return `${anio}-${mes}`;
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
        (total, pedido) => total + pedido.total,
        0
        );
    }

    get unidades(): number {
        return this.pedidosMes.reduce(
        (total, pedido) => {
            return total + pedido.lineas.reduce(
            (cantidad, linea) => cantidad + linea.cantidad,
            0
            );
        },
        0
        );
    }

    /**
     * Agrupa las ventas por producto y las ordena por unidades.
     */
    get masVendidos() {
        const productos = new Map<
        string,
        {
            nombre: string;
            cantidad: number;
            total: number;
        }
        >();

        for (const pedido of this.pedidosMes) {
        for (const linea of pedido.lineas) {
            const acumulado = productos.get(linea.productoId) ?? {
            nombre: linea.nombre,
            cantidad: 0,
            total: 0
            };

            acumulado.cantidad += linea.cantidad;
            acumulado.total += linea.subtotal;

            productos.set(linea.productoId, acumulado);
        }
        }

        return [...productos.values()].sort(
        (primero, segundo) => segundo.cantidad - primero.cantidad
        );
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
     * Abre el editor con un producto existente o uno nuevo.
     *
     * @param producto Producto que se desea editar, si corresponde.
     */
    abrir(producto?: Producto): void {
        this.fotoVersion++;

        this.id = producto?.id ?? null;

        this.formularioProducto.reset(
        producto ? { ...producto } : this.nuevo()
        );

        this.resultado = '';
        this.fotoEstado = '';
        this.fotoPendiente = false;
        this.editor = true;
    }

    cerrarEditor(): void {
        this.fotoVersion++;

        this.editor = false;
        this.fotoPendiente = false;
    }

    limpiarProducto(): void {
        const activo = this.formularioProducto.controls.activo.value;

        // Invalida cualquier preparación de imagen anterior.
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

        if (!control || (!control.touched && !control.dirty)) {
        return '';
        }

        if (
        control.hasError('required') ||
        control.hasError('pattern')
        ) {
        return 'Completa este campo con un valor válido.';
        }

        if (control.hasError('maxlength')) {
        const limite = control.getError('maxlength').requiredLength;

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
     * Guarda un juego cuando todos sus controles son válidos.
     */
    guardar(): void {
        if (this.fotoPendiente) {
        return;
        }

        this.resultado = '';
        this.formularioProducto.markAllAsTouched();

        if (this.formularioProducto.invalid) {
        this.resultado = 'Revisa los campos indicados.';
        return;
        }

        try {
        const producto = this.edicion;

        this.tienda.guardarProducto(producto, this.id);

        this.mensaje = `“${producto.nombre}” se guardó correctamente.`;
        this.fallo = false;

        this.cerrarEditor();
        } catch (error) {
        this.resultado =
            error instanceof Error
            ? error.message
            : 'No se pudo guardar el juego.';
        }
    }

    /**
     * Prepara una imagen seleccionada desde el computador.
     *
     * Una respuesta antigua se descarta si el editor fue cerrado,
     * limpiado o se seleccionó otra imagen.
     *
     * @param evento Cambio del campo de archivo.
     */
    async subir(evento: Event): Promise<void> {
        const entrada = evento.target as HTMLInputElement;
        const archivo = entrada.files?.[0];

        // Permite volver a seleccionar el mismo archivo.
        entrada.value = '';

        if (!archivo) {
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

        const control = this.formularioProducto.controls.imagen;

        control.setValue(foto);
        control.markAsDirty();
        control.markAsTouched();

        this.fotoEstado =
            'Foto lista. Presiona Guardar juego para conservarla.';
        } catch (error) {
        if (version === this.fotoVersion) {
            this.fotoEstado =
            error instanceof Error
                ? error.message
                : 'No se pudo preparar la foto.';
        }
        } finally {
        if (version === this.fotoVersion) {
            this.fotoPendiente = false;
        }

        this.detectorCambios.markForCheck();
        }
    }

    editarCliente(usuario: Cuenta): void {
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

        if (!control || (!control.touched && !control.dirty)) {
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

    /**
     * Actualiza los datos válidos del cliente seleccionado.
     */
    guardarCliente(): void {
        if (!this.cliente) {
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
        this.mensajeCliente =
            error instanceof Error
            ? error.message
            : 'No se pudieron actualizar los datos del cliente.';
        }
    }

    confirmarEstado(): void {
        if (!this.pendiente) {
        return;
        }

        try {
        const cambio = this.pendiente;

        if (cambio.tipo === 'producto') {
            this.tienda.publicar(cambio.id, cambio.activo);
        } else {
            this.tienda.activarCliente(cambio.id, cambio.activo);
        }

        this.mensaje = 'Estado actualizado correctamente.';
        this.fallo = false;
        } catch (error) {
        this.mensaje =
            error instanceof Error
            ? error.message
            : 'No se pudo actualizar el estado.';

        this.fallo = true;
        } finally {
        this.pendiente = null;
        }
    }

    /**
     * Descarga los pedidos del período seleccionado como archivo CSV.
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
                return '"' + String(celda).replaceAll('"', '""') + '"';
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
    }