    import {
    ChangeDetectorRef,
    Component,
    EventEmitter,
    Input,
    Output,
    inject
    } from '@angular/core';

    import { CommonModule } from '@angular/common';

    import {
    AbstractControl,
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    ValidationErrors,
    ValidatorFn,
    Validators
    } from '@angular/forms';

    import { Router } from '@angular/router';

    import { TiendaService } from '../../core/tienda.service';

    type VistaAcceso = 'login' | 'registro' | 'recuperacion';

    type ControlesAcceso = Record<string, FormControl<string>>;

    type FormularioAcceso = FormGroup<ControlesAcceso>;

    // No permite completar campos obligatorios solo con espacios.
    const textoObligatorio: ValidatorFn = (
    control: AbstractControl
    ): ValidationErrors | null => {
    const valor = String(control.value ?? '');

    return valor.trim() ? null : { required: true };
    };

    // Valida la fecha de nacimiento y una edad mínima de 13 años.
    const edadMinima: ValidatorFn = (
    control: AbstractControl
    ): ValidationErrors | null => {
    const valor = String(control.value ?? '');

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

    // Comprueba que contraseña y confirmación sean iguales.
    const clavesCoincidentes: ValidatorFn = (
    formulario: AbstractControl
    ): ValidationErrors | null => {
    const clave = formulario.get('clave')?.value;
    const confirmacion = formulario.get('confirmacion')?.value;

    if (!clave || !confirmacion) {
        return null;
    }

    return clave === confirmacion
        ? null
        : { clavesNoCoinciden: true };
    };

    @Component({
    selector: 'app-acceso',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule
    ],
    templateUrl: './acceso.component.html'
    })
    export class AccesoComponent {
    @Input() modal = false;

    @Output() tituloCambio = new EventEmitter<string>();
    @Output() completado = new EventEmitter<void>();

    readonly tienda = inject(TiendaService);

    private readonly router = inject(Router);
    private readonly detectorCambios = inject(ChangeDetectorRef);

    vista: VistaAcceso = 'login';

    mensaje = '';
    fallo = false;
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
        id: 'clave',
        label: 'Contraseña',
        tipo: 'password',
        auto: 'new-password'
        },
        {
        id: 'confirmacion',
        label: 'Repetir contraseña',
        tipo: 'password',
        auto: 'new-password'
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
    ];

    readonly reglas = [
        {
        id: 'longitud',
        texto: 'Entre 6 y 18 caracteres'
        },
        {
        id: 'mayuscula',
        texto: 'Al menos una letra mayúscula'
        },
        {
        id: 'minuscula',
        texto: 'Al menos una letra minúscula'
        },
        {
        id: 'numero',
        texto: 'Al menos un número'
        }
    ];

    // Formulario de inicio de sesión.
    readonly formularioLogin: FormularioAcceso =
        new FormGroup<ControlesAcceso>({
        usuario: new FormControl('', {
            nonNullable: true,
            validators: [
            Validators.required,
            textoObligatorio
            ]
        }),
        clave: new FormControl('', {
            nonNullable: true,
            validators: [
            Validators.required,
            textoObligatorio
            ]
        })
        });

    // Formulario de registro.
    readonly formularioRegistro: FormularioAcceso =
        new FormGroup<ControlesAcceso>(
        {
            nombre: new FormControl('', {
            nonNullable: true,
            validators: [
                Validators.required,
                textoObligatorio
            ]
            }),
            usuario: new FormControl('', {
            nonNullable: true,
            validators: [
                Validators.required,
                textoObligatorio
            ]
            }),
            correo: new FormControl('', {
            nonNullable: true,
            validators: [
                Validators.required,
                Validators.email
            ]
            }),
            clave: new FormControl('', {
            nonNullable: true,
            validators: [
                Validators.required,
                Validators.minLength(6),
                Validators.maxLength(18),
                Validators.pattern(/[A-Z]/),
                Validators.pattern(/[a-z]/),
                Validators.pattern(/[0-9]/)
            ]
            }),
            confirmacion: new FormControl('', {
            nonNullable: true,
            validators: [
                Validators.required
            ]
            }),
            nacimiento: new FormControl('', {
            nonNullable: true,
            validators: [
                Validators.required,
                edadMinima
            ]
            }),
            direccion: new FormControl('', {
            nonNullable: true
            })
        },
        {
            validators: clavesCoincidentes
        }
        );

    // Formulario de recuperación de contraseña.
    readonly formularioRecuperacion: FormularioAcceso =
        new FormGroup<ControlesAcceso>({
        correo: new FormControl('', {
            nonNullable: true,
            validators: [
            Validators.required,
            Validators.email
            ]
        })
        });

    get titulo(): string {
        if (this.vista === 'login') {
        return 'Iniciar sesión';
        }

        if (this.vista === 'registro') {
        return 'Abrir cuenta';
        }

        return 'Recuperar contraseña';
    }

    get formularioActual(): FormularioAcceso {
        if (this.vista === 'login') {
        return this.formularioLogin;
        }

        if (this.vista === 'registro') {
        return this.formularioRegistro;
        }

        return this.formularioRecuperacion;
    }

    get registroValido(): boolean {
        return this.formularioRegistro.valid;
    }

    get contrasenasCoinciden(): boolean {
        const clave =
        this.formularioRegistro.controls['clave'].value;

        const confirmacion =
        this.formularioRegistro.controls['confirmacion'].value;

        return clave !== '' && clave === confirmacion;
    }

    campoVisible(campo: string): boolean {
        if (this.vista === 'registro') {
        return true;
        }

        if (this.vista === 'login') {
        return campo === 'usuario' || campo === 'clave';
        }

        return campo === 'correo';
    }

    cumple(regla: string): boolean {
        const clave =
        this.formularioRegistro.controls['clave'].value;

        switch (regla) {
        case 'longitud':
            return clave.length >= 6 && clave.length <= 18;

        case 'mayuscula':
            return /[A-Z]/.test(clave);

        case 'minuscula':
            return /[a-z]/.test(clave);

        case 'numero':
            return /[0-9]/.test(clave);

        default:
            return false;
        }
    }

    error(campo: string): string {
        const control = this.formularioActual.get(campo);

        if (!control || (!control.touched && !control.dirty)) {
        return '';
        }

        if (control.hasError('required')) {
        return 'Este campo es obligatorio.';
        }

        if (control.hasError('email')) {
        return 'Ingresa un correo electrónico válido.';
        }

        if (
        control.hasError('minlength') ||
        control.hasError('maxlength')
        ) {
        return 'La contraseña debe tener entre 6 y 18 caracteres.';
        }

        if (control.hasError('pattern')) {
        return 'Incluye al menos una mayúscula, una minúscula y un número.';
        }

        if (control.hasError('fechaInvalida')) {
        return 'Ingresa una fecha de nacimiento válida.';
        }

        if (control.hasError('edadMinima')) {
        return 'Debes tener al menos 13 años cumplidos.';
        }

        if (
        this.vista === 'registro' &&
        campo === 'confirmacion' &&
        this.formularioRegistro.hasError('clavesNoCoinciden')
        ) {
        return 'Las contraseñas no coinciden.';
        }

        return '';
    }

    borrarMensaje(): void {
        this.mensaje = '';
        this.fallo = false;
    }

    cambiar(vista: VistaAcceso): void {
        if (this.ocupado) {
        return;
        }

        this.vista = vista;
        this.limpiar();
        this.tituloCambio.emit(this.titulo);
    }

    limpiar(): void {
        this.formularioLogin.reset();
        this.formularioRegistro.reset();
        this.formularioRecuperacion.reset();

        this.borrarMensaje();
    }

    demo(tipo: 'cliente' | 'admin'): void {
        if (this.ocupado) {
        return;
        }

        this.cambiar('login');

        this.formularioLogin.setValue({
        usuario: tipo,
        clave: tipo === 'admin' ? 'Admin123' : 'Cliente123'
        });
    }

    async enviar(): Promise<void> {
        if (this.ocupado) {
        return;
        }

        this.borrarMensaje();

        const formulario = this.formularioActual;

        formulario.markAllAsTouched();

        if (formulario.invalid) {
        this.fallo = true;
        this.mensaje = 'Revisa los campos indicados.';
        return;
        }

        this.ocupado = true;

        try {
        if (this.vista === 'login') {
            const datos = this.formularioLogin.getRawValue();

            const usuario = await this.tienda.login(
            datos['usuario'],
            datos['clave']
            );

            this.completado.emit();

            const regreso = this.router.parseUrl(this.router.url)
            .queryParams['regreso'] as string | undefined;

            const regresoSeguro =
            regreso?.startsWith('/') &&
            !regreso.startsWith('//')
                ? regreso
                : '/';

            if (usuario.rol === 'administrador') {
            await this.router.navigateByUrl('/administracion');
            } else if (
            !this.modal ||
            this.router.url.split('?')[0] === '/acceso'
            ) {
            await this.router.navigateByUrl(regresoSeguro);
            }
        } else if (this.vista === 'registro') {
            const datos = this.formularioRegistro.getRawValue();

            await this.tienda.registrar({
            nombre: datos['nombre'],
            usuario: datos['usuario'],
            correo: datos['correo'],
            nacimiento: datos['nacimiento'],
            direccion: datos['direccion'],
            clave: datos['clave'],
            confirmacion: datos['confirmacion']
            });

            const nombreUsuario = datos['usuario'];

            this.vista = 'login';
            this.limpiar();
            this.tituloCambio.emit(this.titulo);

            this.formularioLogin.patchValue({
            usuario: nombreUsuario
            });

            this.mensaje =
            'Cuenta creada. Ya puedes iniciar sesión.';
        } else {
            this.mensaje =
            'Si el correo está registrado, recibirías las instrucciones ' +
            'para recuperar tu contraseña. Esta recuperación es simulada.';
        }
        } catch (error) {
        this.fallo = true;

        this.mensaje =
            error instanceof Error
            ? error.message
            : 'No se pudo completar la operación.';
        } finally {
        this.ocupado = false;
        this.detectorCambios.markForCheck();
        }
    }
    }