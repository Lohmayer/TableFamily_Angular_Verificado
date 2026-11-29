import { Component, inject, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, ActivatedRoute } from '@angular/router';
import { CatalogoService } from '../../core/catalogo.service';
import { Producto } from '../../models/producto';
import { CATEGORIAS } from '../../data/categorias';
@Component({selector: 'app-no-encontrado', standalone: true, imports: [RouterLink], templateUrl: './no-encontrado.component.html'})
export class NoEncontradoComponent {  }
