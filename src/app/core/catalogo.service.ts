import { Injectable, inject } from '@angular/core';
import { TiendaService } from './tienda.service';
import { Producto } from '../models/producto';
@Injectable({providedIn:'root'})
export class CatalogoService {
 private tienda=inject(TiendaService);
 get productos(){return this.tienda.productos;}
 buscar(id:string){return this.productos.find(p=>p.id===id);}
 porCategoria(id:string){return this.productos.filter(p=>p.categoria===id);}
 precioFinal(p:Producto){return this.tienda.precioFinal(p);}
 moneda(n:number){return this.tienda.moneda(n);}
}
