    import { provideHttpClient } from '@angular/common/http';
    import {
    HttpTestingController,
    provideHttpClientTesting
    } from '@angular/common/http/testing';
    import { TestBed } from '@angular/core/testing';
    import { firstValueFrom } from 'rxjs';

    import { Producto } from '../models/producto';
    import { ProductosApiService } from './productos-api.service';

    describe('ProductosApiService', () => {
    let servicio: ProductosApiService;
    let http: HttpTestingController;

    const ajedrez: Producto = {
        id: 'ajedrez',
        nombre: 'Ajedrez',
        categoria: 'estrategia',
        descripcion: 'Juego de estrategia para dos personas.',
        imagen: 'img/juego-ajedrez.png',
        precio: 24990,
        descuento: 0,
        stock: 5,
        activo: true
    };

    beforeEach(() => {
        TestBed.configureTestingModule({
        providers: [provideHttpClient(), provideHttpClientTesting()]
        });

        servicio = TestBed.inject(ProductosApiService);
        http = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        http.verify();
    });

    it('consulta el inventario con GET y devuelve los productos recibidos', async () => {
        const resultado = firstValueFrom(servicio.listar());

        const solicitud = http.expectOne({
        method: 'GET',
        url: '/api/productos'
        });

        solicitud.flush([ajedrez]);

        expect(await resultado).toEqual([ajedrez]);
    });

    it('envía el stock actualizado con PUT y devuelve el producto recibido', async () => {
        const actualizado: Producto = { ...ajedrez, stock: 2 };

        const resultado = firstValueFrom(
        servicio.actualizar(ajedrez.id, actualizado)
        );

        const solicitud = http.expectOne({
        method: 'PUT',
        url: '/api/productos/ajedrez'
        });

        expect(solicitud.request.body).toEqual(actualizado);
        solicitud.flush(actualizado);

        expect(await resultado).toEqual(actualizado);
    });
    });