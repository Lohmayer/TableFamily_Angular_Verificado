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

    // Valida una fecha real y una edad mínima de 13 años.
    const edadMinima: ValidatorFn = (
    control: AbstractControl
    ): ValidationErrors | null => {
    const valor = String(control.value ?? '');

    // El campo vacío se controla con Validators.required.
    if (!valor) {
        return null;
    }

    const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(valor);

    if (!partes) {
        return { fechaInvalida: true };
    }

    const anio = Number(partes[1]);
    const mes = Number(partes[2]);
    const dia = Number(partes[3]);

    const nacimiento = new Date(anio, mes - 1, dia);

    if (
        nacimiento.getFullYear() !== anio ||
        nacimiento.getMonth() !== mes - 1 ||
        nacimiento.getDate() !== dia
    ) {
        return { fechaInvalida: true };
    }

    const hoy = new Date();

    let edad = hoy.getFullYear() - anio;

    const aunNoCumple =
        hoy.getMonth() < mes - 1 ||
        (
        hoy.getMonth() === mes - 1 &&
        hoy.getDate() < dia
        );

    if (aunNoCumple) {
        edad--;
    }

    return edad >= 13 ? null : { edadMinima: true };
    };

    @Component({
    selector: 'app-perfil',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterLink
    ],
    templateUrl: './perfil.component.html'
    })
    export class PerfilComponent {
    readonly tienda = inject(TiendaService);

    private readonly router = inject(Router);
    private readonly fb = inject(FormBuilder);
    private readonly detectorCambios = inject(ChangeDetectorRef);

    mensaje = '';
    error = false;
    ocupado = false;

    readonly campos = [
        {
        id: 'nombre',
        label: 'Nombre completo',
        tipo: 'text',
        auto: 'name'
        },
        {
        id: 'usuario',
        label: 'Nombre de usuario',
        tipo: 'text',
        auto: 'username'
        },
        {
        id: 'correo',
        label: 'Correo electrónico',
        tipo: 'email',
        auto: 'email'
        },
        {
        id: 'nacimiento',
        label: 'Fecha de nacimiento',
        tipo: 'date',
        auto: 'bday'
        },
        {
        id: 'direccion',
        label: 'Dirección de despacho (opcional)',
        tipo: 'text',
        auto: 'street-address'
        }
    ] as const;

    readonly formulario = this.fb.nonNullable.group({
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
            edadMinima
        ]
        ],
        direccion: ['']
    });

    constructor() {
        this.formulario.reset(this.valoresGuardados());
    }

    private valoresGuardados() {
        const usuario = this.tienda.usuario;

        return {
        nombre: usuario?.nombre ?? '',
        usuario: usuario?.usuario ?? '',
        correo: usuario?.correo ?? '',
        nacimiento: usuario?.nacimiento ?? '',
        direccion: usuario?.direccion ?? ''
        };
    }

    errorCampo(campo: string): string {
        const control = this.formulario.get(campo);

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

        if (control.hasError('fechaInvalida')) {
        return 'Ingresa una fecha de nacimiento válida.';
        }

        if (control.hasError('edadMinima')) {
        return 'Debes tener al menos 13 años cumplidos.';
        }

        return '';
    }

    borrarMensaje(): void {
        this.mensaje = '';
        this.error = false;
    }

    // Recupera los datos guardados del usuario.
    descartar(): void {
        if (this.ocupado) {
        return;
        }

        this.formulario.reset(this.valoresGuardados());
        this.borrarMensaje();
    }

    // Vacía el formulario sin modificar los datos guardados.
    limpiar(): void {
        if (this.ocupado) {
        return;
        }

        this.formulario.reset();
        this.borrarMensaje();
    }

    salir(): void {
        if (this.ocupado) {
        return;
        }

        this.tienda.salir();
        void this.router.navigateByUrl('/');
    }

    async guardar(): Promise<void> {
        if (this.ocupado) {
        return;
        }

        this.borrarMensaje();
        this.formulario.markAllAsTouched();

        if (this.formulario.invalid) {
        this.error = true;
        this.mensaje = 'Revisa los campos indicados.';
        return;
        }

        this.ocupado = true;

        try {
        const datos = this.formulario.getRawValue();

        await this.tienda.guardarPerfil(datos);

        this.formulario.reset(this.valoresGuardados());
        this.mensaje = 'Tus datos se guardaron correctamente.';
        } catch (error) {
        this.error = true;

        this.mensaje =
            error instanceof Error
            ? error.message
            : 'No se pudieron guardar tus datos.';
        } finally {
        this.ocupado = false;
        this.detectorCambios.markForCheck();
        }
    }
    }