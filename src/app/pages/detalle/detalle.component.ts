import { TiendaService } from '../../core/tienda.service';
import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, ActivatedRoute } from '@angular/router';
import { CatalogoService } from '../../core/catalogo.service';
import { Producto } from '../../models/producto';
import { CATEGORIAS } from '../../data/categorias';
@Component({selector: 'app-detalle', standalone: true, imports: [CommonModule, RouterLink], templateUrl: './detalle.component.html'})
export class DetalleComponent { readonly catalogo=inject(CatalogoService); readonly route=inject(ActivatedRoute); readonly tienda=inject(TiendaService); mensaje=''; error=false; id=''; get producto(){return this.catalogo.buscar(this.id);} agregar(){try{this.tienda.agregar(this.id);this.error=false;this.mensaje='Juego agregado al carrito.';}catch(e){this.error=true;this.mensaje=(e as Error).message;}} constructor(){this.route.paramMap.subscribe(p=>this.id=p.get('id')||'');} }
