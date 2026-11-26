    import {
    ChangeDetectorRef,
    Component,
    inject
    } from '@angular/core';

    import { CommonModule } from '@angular/common';

    import {
    AbstractControl,
    FormBuilder,
    ReactiveFormsModule,
    ValidationErrors,
    ValidatorFn,
    Validators
    } from '@angular/forms';

    import {
    Router,
    RouterLink
    } from '@angular/router';

    import { TiendaService } from '../../core/tienda.service';
    import { ModalComponent } from '../../shared/modal/modal.component';

    /**
     * Exige una dirección cuando se selecciona despacho.
     *
     * @param formulario Formulario de confirmación de compra.
     * @returns Error si falta la dirección de despacho; null en otro caso.
     */
    const direccionSegunEntrega: ValidatorFn = (
    formulario: AbstractControl
    ): ValidationErrors | null => {
    const entrega = formulario.get('entrega')?.value;
    const direccion = String(
        formulario.get('direccion')?.value ?? ''
    ).trim();

    if (entrega === 'despacho' && !direccion) {
        return { direccionObligatoria: true };
    }

    return null;
    };

    /**
     * Presenta el carrito y permite confirmar una compra simulada.
     *
     * Las operaciones de productos, stock y pedidos se delegan
     * a TiendaService.
     */
    @Component({
    selector: 'app-carrito',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink,
        ModalComponent
    ],
    templateUrl: './carrito.component.html'
    })
    export class CarritoComponent {
    readonly tienda = inject(TiendaService);

    private readonly router = inject(Router);
    private readonly fb = inject(FormBuilder);
    private readonly detectorCambios = inject(ChangeDetectorRef);

    mensaje = '';
    error = false;
    abierto = false;
    procesando = false;
    resultado = '';

    cotizacion = '';
    solicitud = '';

    readonly formulario = this.fb.nonNullable.group(
        {
        entrega: [
            'retiro',
            [
            Validators.required,
            Validators.pattern(/^(retiro|despacho)$/)
            ]
        ],
        direccion: [
            '',
            [
            Validators.maxLength(200)
            ]
        ],
        metodoPago: [
            '',
            [
            Validators.required,
            Validators.pattern(/^(tarjeta-demo|transferencia-demo)$/)
            ]
        ],
        acepto: [
            false,
            [
            Validators.requiredTrue
            ]
        ]
        },
        {
        validators: direccionSegunEntrega
        }
    );

    get valido(): boolean {
        return this.formulario.valid;
    }

    get requiereDireccion(): boolean {
        return this.formulario.controls.entrega.value === 'despacho';
    }

    /**
     * Ejecuta una modificación del carrito y comunica su resultado.
     *
     * @param accion Operación que debe realizar TiendaService.
     */
    ejecutar(accion: () => void): void {
        try {
        accion();

        this.error = false;
        this.mensaje = 'Carrito actualizado.';
        } catch (error) {
        this.error = true;

        this.mensaje =
            error instanceof Error
            ? error.message
            : 'No se pudo actualizar el carrito.';
        }
    }

    /**
     * Actualiza la cantidad de un producto.
     *
     * @param id Identificador del producto.
     * @param cantidad Nueva cantidad solicitada.
     */
    cambiar(id: string, cantidad: number): void {
        this.ejecutar(() => {
        this.tienda.cantidadProducto(id, cantidad);
        });
    }

    entrada(id: string, evento: Event): void {
        const entrada = evento.target as HTMLInputElement;

        this.cambiar(id, Number(entrada.value));

        const linea = this.tienda.carrito.lineas.find(
        producto => producto.productoId === id
        );

        entrada.value = String(linea?.cantidad ?? 1);
    }

    quitar(id: string): void {
        this.ejecutar(() => {
        this.tienda.quitar(id);
        });
    }

    vaciar(): void {
        this.ejecutar(() => {
        this.tienda.vaciar();
        });
    }

    /**
     * Abre la confirmación y conserva la cotización actual.
     *
     * Si no existe una sesión, abre el modal de acceso.
     */
    abrir(): void {
        if (!this.tienda.usuario) {
        this.tienda.accesoAbierto.set(true);
        return;
        }

        if (
        this.tienda.usuario.rol === 'administrador' ||
        !this.tienda.carrito.valido
        ) {
        return;
        }

        this.formulario.reset({
        entrega: 'retiro',
        direccion: this.tienda.usuario.direccion ?? '',
        metodoPago: '',
        acepto: false
        });

        this.cotizacion = this.tienda.carrito.cotizacion;
        this.solicitud = crypto.randomUUID();

        this.resultado = '';
        this.abierto = true;
    }

    cerrar(): void {
        if (!this.procesando) {
        this.abierto = false;
        }
    }

    limpiar(): void {
        if (this.procesando) {
        return;
        }

        this.formulario.reset();
        this.resultado = '';
    }

    borrarResultado(): void {
        this.resultado = '';
    }

    /**
     * Obtiene el mensaje visible de un campo utilizado.
     *
     * @param campo Nombre del control.
     * @returns Mensaje de error o una cadena vacía.
     */
    errorCampo(campo: string): string {
        const control = this.formulario.get(campo);

        if (!control || (!control.touched && !control.dirty)) {
        return '';
        }

        if (
        campo === 'direccion' &&
        this.formulario.hasError('direccionObligatoria')
        ) {
        return 'Ingresa una dirección para el despacho.';
        }

        if (control.hasError('maxlength')) {
        return 'La dirección no puede superar los 200 caracteres.';
        }

        if (campo === 'acepto' && control.hasError('required')) {
        return 'Debes aceptar que la compra es simulada.';
        }

        if (control.hasError('required')) {
        return 'Selecciona una opción.';
        }

        if (control.hasError('pattern')) {
        return 'Selecciona una opción válida.';
        }

        return '';
    }

    /**
     * Confirma una compra válida mediante el servicio de la tienda.
     *
     * Conserva la cotización y el identificador de solicitud para
     * las comprobaciones que realiza el servicio.
     *
     * @returns Promesa que termina al procesar la compra y su navegación.
     */
    async confirmar(): Promise<void> {
        if (this.procesando) {
        return;
        }

        this.resultado = '';
        this.formulario.markAllAsTouched();

        if (this.formulario.invalid) {
        this.resultado = 'Revisa los campos indicados.';
        return;
        }

        this.procesando = true;

        try {
        const datos = this.formulario.getRawValue();

        const pedido = await this.tienda.confirmar(
            datos,
            this.cotizacion,
            this.solicitud
        );

        this.abierto = false;

        await this.router.navigate(
            ['/compras'],
            {
            queryParams: {
                pedido: pedido.id
            }
            }
        );
        } catch (error) {
        this.resultado =
            error instanceof Error
            ? error.message
            : 'No se pudo completar la compra.';
        } finally {
        this.procesando = false;
        this.detectorCambios.markForCheck();
        }
    }
    }