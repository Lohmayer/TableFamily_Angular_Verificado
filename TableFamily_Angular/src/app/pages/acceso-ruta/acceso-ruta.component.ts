import { Component, afterNextRender, inject } from '@angular/core';
import { InicioComponent } from '../inicio/inicio.component';
import { TiendaService } from '../../core/tienda.service';

/** Un enlace de acceso conserva la tienda de fondo y abre el mismo modal del encabezado. */
@Component({selector:'app-acceso-ruta',standalone:true,imports:[InicioComponent],template:'<app-inicio/>'})
export class AccesoRutaComponent {
 private tienda=inject(TiendaService);
 constructor(){afterNextRender(()=>this.tienda.accesoAbierto.set(true));}
}
