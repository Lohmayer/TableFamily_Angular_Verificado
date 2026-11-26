import { ProductoCardComponent } from '../../shared/producto-card/producto-card.component';
import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, ActivatedRoute } from '@angular/router';
import { CatalogoService } from '../../core/catalogo.service';
import { Producto } from '../../models/producto';
import { CATEGORIAS } from '../../data/categorias';
@Component({selector: 'app-catalogo', standalone: true, imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, ProductoCardComponent], templateUrl: './catalogo.component.html'})
export class CatalogoComponent { readonly catalogo=inject(CatalogoService); readonly categorias=CATEGORIAS; readonly route=inject(ActivatedRoute);
 categoria:typeof CATEGORIAS[number]|undefined; get productos(){return this.catalogo.porCategoria(this.categoria?.id||'');} busqueda='';
 constructor(){this.route.paramMap.subscribe(params=>{const id=params.get('categoria')||'';this.categoria=this.categorias.find(c=>c.id===id);this.busqueda='';});}
 get filtrados(){return this.productos.filter(p=>p.nombre.toLocaleLowerCase().includes(this.busqueda.toLocaleLowerCase()));} }
