import { Component, inject, effect } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/header/header.component';
import { FooterComponent } from './shared/footer/footer.component';
import { TiendaService } from './core/tienda.service';
@Component({selector:'app-root',standalone:true,imports:[RouterOutlet,HeaderComponent,FooterComponent],template:'<a class="saltar-contenido" href="#contenido">Saltar al contenido</a><app-header/><main id="contenido"><router-outlet/></main><app-footer/>'})
export class AppComponent {
 private tienda=inject(TiendaService);private router=inject(Router);
 constructor(){effect(()=>{const u=this.tienda.usuario;const ruta=this.router.url.split('?')[0];if((ruta==='/administracion'&&u?.rol!=='administrador')||(ruta==='/compras'&&u?.rol!=='cliente')||(ruta==='/perfil'&&!u))void this.router.navigateByUrl('/');});}
}
