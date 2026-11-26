import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CatalogoService } from '../../core/catalogo.service';
import { TiendaService } from '../../core/tienda.service';
import { Producto } from '../../models/producto';
@Component({selector:'app-producto-card',standalone:true,imports:[CommonModule,RouterLink],templateUrl:'./producto-card.component.html'})
export class ProductoCardComponent {
 @Input({required:true}) producto!:Producto;readonly catalogo=inject(CatalogoService);readonly tienda=inject(TiendaService);mensaje='';error=false;
 agregar(){try{this.tienda.agregar(this.producto.id);this.error=false;this.mensaje=this.producto.nombre+' agregado al carrito.';}catch(e){this.error=true;this.mensaje=(e as Error).message;}}
}
