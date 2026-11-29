    import {
    Component,
    inject
    } from '@angular/core';

    import { CommonModule } from '@angular/common';

    import {
    Router,
    RouterLink
    } from '@angular/router';

    import { TiendaService } from '../../core/tienda.service';

    import { ModalComponent } from '../modal/modal.component';

    import {
    AccesoComponent
    } from '../../pages/acceso/acceso.component';

    /**
     * Presenta el encabezado y la navegación principal de TableFamily.
     *
     * Muestra las opciones de cuenta según la sesión y el rol.
     * También controla la apertura y el cierre del modal de acceso.
     */
    @Component({
    selector: 'app-header',
    standalone: true,
    imports: [
        CommonModule,
        RouterLink,
        ModalComponent,
        AccesoComponent
    ],
    templateUrl: './header.component.html'
    })
    export class HeaderComponent {
    readonly tienda = inject(TiendaService);
    readonly router = inject(Router);

    tituloAcceso = 'Iniciar sesión';

    /**
     * Abre el modal con el formulario de inicio de sesión.
     */
    abrirAcceso(): void {
        this.tituloAcceso = 'Iniciar sesión';
        this.tienda.accesoAbierto.set(true);
    }

    /**
     * Cierra el modal y restablece su título.
     *
     * Si el acceso se abrió desde su ruta, vuelve al inicio
     * reemplazando esa entrada del historial.
     */
    cerrarAcceso(): void {
        this.tienda.accesoAbierto.set(false);
        this.tituloAcceso = 'Iniciar sesión';

        if (this.router.url.split('?')[0] === '/acceso') {
        void this.router.navigateByUrl(
            '/',
            {
            replaceUrl: true
            }
        );
        }
    }

    /**
     * Cierra el modal después de un acceso satisfactorio.
     *
     * La navegación posterior corresponde a AccesoComponent.
     */
    completarAcceso(): void {
        this.tienda.accesoAbierto.set(false);
        this.tituloAcceso = 'Iniciar sesión';
    }

    /**
     * Cierra la sesión actual y navega al inicio.
     */
    salir(): void {
        this.tienda.salir();

        void this.router.navigateByUrl('/');
    }
    }