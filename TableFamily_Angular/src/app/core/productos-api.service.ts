    import { HttpClient } from '@angular/common/http';
    import { Injectable, inject } from '@angular/core';
    import { Observable } from 'rxjs';

    import { Producto } from '../models/producto';

    /**
     * Gestiona la comunicación HTTP con la API de productos.
     *
     * Las validaciones y reglas de la tienda se aplican
     * en la capa que utiliza este servicio.
     */
    @Injectable({
    providedIn: 'root'
    })
    export class ProductosApiService {
    private readonly http = inject(HttpClient);

    /**
     * Ruta de productos.
     *
     * El proxy de desarrollo y posteriormente NGINX
     * dirigirán estas solicitudes hacia JSON Server.
     */
    /** Cliente HTTP que envía las solicitudes al recurso de productos. */
    private readonly url = '/api/productos';

    /**
     * Consulta todos los productos, incluidos los retirados.
     *
     * @returns Observable con el inventario completo.
     */
    listar(): Observable<Producto[]> {
        return this.http.get<Producto[]>(this.url);
    }

    /**
     * Consulta un producto por su identificador.
     *
     * @param id Identificador del juego.
     * @returns Observable con el producto solicitado.
     */
    porId(id: string): Observable<Producto> {
        return this.http.get<Producto>(this.rutaProducto(id));
    }

    /**
     * Crea un producto con un identificador de texto único.
     *
     * @param datos Información del producto sin identificador.
     * @returns Observable con el producto creado por la API.
     */
    crear(datos: Omit<Producto, 'id'>): Observable<Producto> {
        const producto: Producto = {
        ...datos,
        id: crypto.randomUUID()
        };

        return this.http.post<Producto>(this.url, producto);
    }

    /**
     * Reemplaza los datos completos de un producto.
     *
     * @param id Identificador del producto que se actualizará.
     * @param datos Información completa y actualizada del juego.
     * @returns Observable con el producto actualizado.
     */
    actualizar(
        id: string,
        datos: Producto
    ): Observable<Producto> {
        const producto: Producto = {
        ...datos,
        id
        };

        return this.http.put<Producto>(
        this.rutaProducto(id),
        producto
        );
    }

    /**
     * Solicita la eliminación de un producto.
     *
     * @param id Identificador del juego.
     * @returns Observable con la respuesta de eliminación.
     */
    eliminar(id: string): Observable<unknown> {
        return this.http.delete<unknown>(this.rutaProducto(id));
    }

    /**
     * Construye la dirección de un producto específico.
     *
     * @param id Identificador que se incluirá en la URL.
     * @returns Dirección del recurso solicitado.
     */
    private rutaProducto(id: string): string {
        return `${this.url}/${encodeURIComponent(id)}`;
    }
    }