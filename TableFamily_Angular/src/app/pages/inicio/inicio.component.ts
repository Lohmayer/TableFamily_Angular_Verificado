import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TransicionCategoriaDirective } from '../../shared/transicion-categoria.directive';
@Component({selector:'app-inicio',standalone:true,imports:[RouterLink,TransicionCategoriaDirective],templateUrl:'./inicio.component.html'})
export class InicioComponent {}
