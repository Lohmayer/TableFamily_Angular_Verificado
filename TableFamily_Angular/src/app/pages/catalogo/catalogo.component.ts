    import { CommonModule } from '@angular/common';
    import { Component, inject } from '@angular/core';
    import { FormsModule } from '@angular/forms';
    import {
    ActivatedRoute,
    RouterLink,
    RouterLinkActive
    } from '@angular/router';

    import { CatalogoService } from '../../core/catalogo.service';
    import { TiendaService } from '../../core/tienda.service';
    import { CATEGORIAS } from '../../data/categorias';
    import { Producto } from '../../models/producto';
    import { ProductoCardComponent } from '../../shared/producto-card/producto-card.component';

    /**
     * Muestra los juegos de una categoría y permite buscarlos por nombre.
     */
    @Component({
    selector: 'app-catalogo',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        RouterLink,
        RouterLinkActive,
        ProductoCardComponent
    ],
    templateUrl: './catalogo.component.html'
    })
    export class CatalogoComponent {
    readonly catalogo = inject(CatalogoService);
    readonly tienda = inject(TiendaService);
    readonly route = inject(ActivatedRoute);
    readonly categorias = CATEGORIAS;

    categoria: (typeof CATEGORIAS)[number] | undefined;
    busqueda = '';

    constructor() {
        this.route.paramMap.subscribe(params => {
        const id = params.get('categoria') ?? '';
        this.categoria = this.categorias.find(categoria => categoria.id === id);
        this.busqueda = '';
        });
    }

    /** Devuelve los juegos de la categoría seleccionada. */
    get productos(): Producto[] {
        return this.catalogo.porCategoria(this.categoria?.id ?? '');
    }

    /** Devuelve los juegos cuyo nombre coincide con la búsqueda. */
    get filtrados(): Producto[] {
        const busqueda = this.busqueda.toLocaleLowerCase();

        return this.productos.filter(producto =>
        producto.nombre.toLocaleLowerCase().includes(busqueda)
        );
    }

    /** Vuelve a consultar el catálogo después de un error de carga. */
    recargarProductos(): void {
        if (this.tienda.cargandoProductos()) return;

        // TiendaService publica el detalle del error en errorProductos().
        void this.tienda.cargarProductos().catch(() => undefined);
    }
    }