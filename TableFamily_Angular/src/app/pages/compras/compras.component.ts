import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { TiendaService } from '../../core/tienda.service';
import { PedidoCardComponent } from '../../shared/pedido-card/pedido-card.component';
@Component({selector:'app-compras',standalone:true,imports:[CommonModule,RouterLink,PedidoCardComponent],templateUrl:'./compras.component.html'})
export class ComprasComponent {readonly tienda=inject(TiendaService);readonly route=inject(ActivatedRoute);get destacado(){return this.route.snapshot.queryParamMap.get('pedido');}}
