    /// <reference types="jasmine" />

    import {
    ComponentFixture,
    TestBed
    } from '@angular/core/testing';

    import { provideRouter } from '@angular/router';

    import { AccesoComponent } from './acceso.component';
    import { TiendaService } from '../../core/tienda.service';

    /**
     * Pruebas del formulario de registro de TableFamily.
     *
     * Comprueban las reglas de contraseña, confirmación,
     * edad mínima y limpieza del formulario.
     */
    describe('AccesoComponent: formulario de registro', () => {
    let fixture: ComponentFixture<AccesoComponent>;
    let componente: AccesoComponent;
    let tienda: jasmine.SpyObj<TiendaService>;

    /**
     * Prepara un componente independiente antes de cada prueba.
     */
    beforeEach(async () => {
        tienda = jasmine.createSpyObj<TiendaService>(
        'TiendaService',
        [
            'login',
            'registrar'
        ]
        );

        await TestBed.configureTestingModule({
        imports: [
            AccesoComponent
        ],
        providers: [
            provideRouter([]),
            {
            provide: TiendaService,
            useValue: tienda
            }
        ]
        }).compileComponents();

        fixture = TestBed.createComponent(AccesoComponent);
        componente = fixture.componentInstance;

        componente.cambiar('registro');

        fixture.detectChanges();
    });

    /**
     * Completa todos los campos con datos válidos.
     *
     * La dirección queda vacía para comprobar que es opcional.
     */
    function completarRegistroValido(): void {
        componente.formularioRegistro.setValue({
        nombre: 'Andrés Price',
        usuario: 'andres-prueba',
        correo: 'andres@example.com',
        clave: 'Cliente123',
        confirmacion: 'Cliente123',
        nacimiento: '2000-01-15',
        direccion: ''
        });
    }

    /**
     * Convierte una fecha local al formato del campo de nacimiento.
     */
    function fechaParaFormulario(fecha: Date): string {
        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');

        return `${anio}-${mes}-${dia}`;
    }

    it('rechaza contraseñas que incumplen las reglas y acepta los límites válidos', () => {
        completarRegistroValido();

        const formulario = componente.formularioRegistro;
        const clave = formulario.controls['clave'];
        const confirmacion = formulario.controls['confirmacion'];

        const contrasenasInvalidas = [
        'Ab1',
        'cliente123',
        'CLIENTE123',
        'ClienteABC',
        'Aa1' + 'x'.repeat(16)
        ];

        for (const valor of contrasenasInvalidas) {
        clave.setValue(valor);
        confirmacion.setValue(valor);

        expect(clave.invalid)
            .withContext(`Debe rechazar la contraseña: ${valor}`)
            .toBeTrue();

        expect(formulario.invalid).toBeTrue();
        }

        const contrasenasValidas = [
        'Abc123',
        'Aa1' + 'x'.repeat(15)
        ];

        for (const valor of contrasenasValidas) {
        clave.setValue(valor);
        confirmacion.setValue(valor);

        expect(formulario.valid)
            .withContext(`Debe aceptar la contraseña: ${valor}`)
            .toBeTrue();
        }
    });

    it('impide el registro si las contraseñas son distintas y se actualiza al corregirlas', () => {
        completarRegistroValido();

        const formulario = componente.formularioRegistro;

        formulario.controls['confirmacion'].setValue('OtraClave123');

        expect(formulario.hasError('clavesNoCoinciden')).toBeTrue();
        expect(formulario.invalid).toBeTrue();

        formulario.controls['confirmacion'].setValue('Cliente123');

        expect(formulario.hasError('clavesNoCoinciden')).toBeFalse();
        expect(formulario.valid).toBeTrue();

        // Comprueba que cambiar la clave principal vuelva a validarlas.
        formulario.controls['clave'].setValue('NuevaClave123');

        expect(formulario.hasError('clavesNoCoinciden')).toBeTrue();
        expect(formulario.invalid).toBeTrue();
    });

    it('acepta exactamente 13 años y rechaza una edad inferior o una fecha inexistente', () => {
        completarRegistroValido();

        const nacimiento =
        componente.formularioRegistro.controls['nacimiento'];

        const hoy = new Date();

        const cumpleTreceHoy = new Date(
        hoy.getFullYear() - 13,
        hoy.getMonth(),
        hoy.getDate()
        );

        nacimiento.setValue(fechaParaFormulario(cumpleTreceHoy));

        expect(nacimiento.valid).toBeTrue();

        const cumpleTreceManana = new Date(cumpleTreceHoy);

        cumpleTreceManana.setDate(
        cumpleTreceManana.getDate() + 1
        );

        nacimiento.setValue(fechaParaFormulario(cumpleTreceManana));

        expect(nacimiento.hasError('edadMinima')).toBeTrue();

        nacimiento.setValue('2010-02-30');

        expect(nacimiento.hasError('fechaInvalida')).toBeTrue();
    });

    it('limpia los campos y sus estados, e impide registrar el formulario vacío', async () => {
        completarRegistroValido();

        const formulario = componente.formularioRegistro;

        formulario.markAllAsTouched();
        formulario.markAsDirty();

        fixture.detectChanges();

        const elemento = fixture.nativeElement as HTMLElement;

        const botonLimpiar = elemento.querySelector<HTMLButtonElement>(
        '.acceso-limpiar'
        );

        expect(botonLimpiar).not.toBeNull();

        botonLimpiar!.click();

        fixture.detectChanges();

        for (const control of Object.values(formulario.controls)) {
        expect(control.value).toBe('');
        expect(control.pristine).toBeTrue();
        expect(control.untouched).toBeTrue();
        }

        expect(formulario.invalid).toBeTrue();

        const botonRegistro = elemento.querySelector<HTMLButtonElement>(
        '#boton-validar-registro'
        );

        expect(botonRegistro).not.toBeNull();
        expect(botonRegistro!.disabled).toBeTrue();

        // Invocar el método directamente tampoco debe permitir el registro.
        await componente.enviar();

        expect(tienda.registrar).not.toHaveBeenCalled();
        expect(componente.fallo).toBeTrue();
        expect(componente.mensaje).toBe('Revisa los campos indicados.');
    });
    });