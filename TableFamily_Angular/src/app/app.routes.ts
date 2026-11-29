    import { Routes } from '@angular/router';

    import {
    adminGuard,
    clienteGuard,
    cuentaGuard
    } from './core/acceso.guard';

    import {
    InicioComponent
    } from './pages/inicio/inicio.component';

    import {
    CatalogoComponent
    } from './pages/catalogo/catalogo.component';

    import {
    DetalleComponent
    } from './pages/detalle/detalle.component';

    import {
    AccesoRutaComponent
    } from './pages/acceso-ruta/acceso-ruta.component';

    import {
    PerfilComponent
    } from './pages/perfil/perfil.component';

    import {
    CarritoComponent
    } from './pages/carrito/carrito.component';

    import {
    ComprasComponent
    } from './pages/compras/compras.component';

    import {
    AdministracionComponent
    } from './pages/administracion/administracion.component';

    import {
    NoEncontradoComponent
    } from './pages/no-encontrado/no-encontrado.component';

    /**
     * Define las rutas de TableFamily y sus controles de acceso.
     *
     * Inicio, categorías, productos, acceso y carrito son públicos.
     * El perfil requiere una sesión.
     * El historial de compras requiere una cuenta de cliente.
     * La administración requiere una cuenta de administrador.
     *
     * Los parámetros de categoría e identificador permiten reutilizar
     * los componentes de catálogo y detalle.
     */
    export const routes: Routes = [
    {
        path: '',
        component: InicioComponent
    },
    {
        path: 'categoria/:categoria',
        component: CatalogoComponent
    },
    {
        path: 'producto/:id',
        component: DetalleComponent
    },
    {
        path: 'acceso',
        component: AccesoRutaComponent
    },
    {
        path: 'perfil',
        canActivate: [
        cuentaGuard
        ],
        component: PerfilComponent
    },
    {
        path: 'carrito',
        component: CarritoComponent
    },
    {
        path: 'compras',
        canActivate: [
        clienteGuard
        ],
        component: ComprasComponent
    },
    {
        path: 'administracion',
        canActivate: [
        adminGuard
        ],
        component: AdministracionComponent
    },
    {
        path: '**',
        component: NoEncontradoComponent
    }
    ];