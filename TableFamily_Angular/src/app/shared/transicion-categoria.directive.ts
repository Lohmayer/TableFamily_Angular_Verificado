import { Directive, Input, HostListener, ElementRef, inject } from '@angular/core';
import { TransicionCategoriaService } from '../core/transicion-categoria.service';
@Directive({selector:'[appTransicionCategoria]',standalone:true})
export class TransicionCategoriaDirective {
 @Input() appTransicionCategoria='';private el=inject(ElementRef<HTMLElement>);private transicion=inject(TransicionCategoriaService);
 @HostListener('click',['$event']) click(e:MouseEvent){if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;e.preventDefault();void this.transicion.entrar(this.el.nativeElement,this.appTransicionCategoria);}
}
