    import { inject } from '@angular/core';

    import {
    CanActivateFn,
    Router
    } from '@angular/router';

    import { TiendaService } from './tienda.service';

    /**
     * Permite acceder a una ruta cuando existe una sesión.
     *
     * Si no hay una cuenta conectada, redirige al acceso y conserva
     * la dirección solicitada en el parámetro regreso.
     *
     * @param _ruta Información de la ruta que se intenta activar.
     * @param estado Estado de navegación con la dirección solicitada.
     * @returns true si existe una sesión o una redirección al acceso.
     */
    export const cuentaGuard: CanActivateFn = (_ruta, estado) => {
    const tienda = inject(TiendaService);
    const router = inject(Router);

    if (tienda.usuario) {
        return true;
    }

    return router.createUrlTree(
        ['/acceso'],
        {
        queryParams: {
            regreso: estado.url
        }
        }
    );
    };

    /**
     * Permite acceder únicamente a cuentas de administrador.
     *
     * Una cuenta conectada con otro rol se redirige al inicio.
     * Una persona sin sesión se redirige al acceso, conservando
     * la dirección que intentaba visitar.
     *
     * @param _ruta Información de la ruta que se intenta activar.
     * @param estado Estado de navegación con la dirección solicitada.
     * @returns true para administradores o una redirección.
     */
    export const adminGuard: CanActivateFn = (_ruta, estado) => {
    const tienda = inject(TiendaService);
    const router = inject(Router);

    const usuario = tienda.usuario;

    if (usuario?.rol === 'administrador') {
        return true;
    }

    if (usuario) {
        return router.createUrlTree(['/']);
    }

    return router.createUrlTree(
        ['/acceso'],
        {
        queryParams: {
            regreso: estado.url
        }
        }
    );
    };

    /**
     * Permite acceder únicamente a cuentas de cliente.
     *
     * Una cuenta conectada con otro rol se redirige a administración.
     * Una persona sin sesión se redirige al acceso, conservando
     * la dirección que intentaba visitar.
     *
     * @param _ruta Información de la ruta que se intenta activar.
     * @param estado Estado de navegación con la dirección solicitada.
     * @returns true para clientes o una redirección.
     */
    export const clienteGuard: CanActivateFn = (_ruta, estado) => {
    const tienda = inject(TiendaService);
    const router = inject(Router);

    const usuario = tienda.usuario;

    if (usuario?.rol === 'cliente') {
        return true;
    }

    if (usuario) {
        return router.createUrlTree(['/administracion']);
    }

    return router.createUrlTree(
        ['/acceso'],
        {
        queryParams: {
            regreso: estado.url
        }
        }
    );
    };