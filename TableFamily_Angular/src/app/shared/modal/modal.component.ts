    import {
    AfterViewInit,
    Component,
    ElementRef,
    EventEmitter,
    Input,
    OnDestroy,
    Output,
    ViewChild
    } from '@angular/core';

    let siguienteModalId = 0;

    @Component({
    selector: 'app-modal',
    standalone: true,

    template: `
        <dialog
        #dialog
        class="tf-dialog"
        [attr.aria-labelledby]="tituloId"
        (cancel)="cancelar($event)"
        (click)="fondo($event)"
        >
        <div class="tf-modal-contenido modal-content acceso-contenido">
            <div class="tf-modal-cabecera">
            <div class="tf-modal-titulos">
                <p class="acceso-etiqueta">
                {{ etiqueta }}
                </p>

                <h2
                class="modal-title"
                [id]="tituloId"
                >
                {{ titulo }}
                </h2>
            </div>

            <button
                class="btn-close tf-modal-cerrar"
                type="button"
                aria-label="Cerrar ventana"
                (click)="cerrar.emit()"
            ></button>
            </div>

            <div class="tf-modal-cuerpo">
            <ng-content></ng-content>
            </div>
        </div>
        </dialog>
    `,

    styles: [`
        :host {
        display: contents;
        }

        :host .tf-dialog {
        box-sizing: border-box;
        width: min(1000px, calc(100vw - 32px));
        max-width: calc(100vw - 32px);
        max-height: calc(100vh - 32px);
        max-height: calc(100dvh - 32px);
        margin: auto;
        padding: 0;
        overflow: hidden;
        color: #0b2b4b;
        background: #fff8ef;
        border: 1px solid #eadfce;
        border-radius: 24px;
        box-shadow: 0 24px 70px rgb(0 0 0 / 22%);
        }

        :host .tf-dialog::backdrop {
        background: rgb(7 28 46 / 68%);
        }

        :host .tf-dialog .tf-modal-contenido {
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        width: 100%;
        max-height: calc(100vh - 34px);
        max-height: calc(100dvh - 34px);
        min-width: 0;
        margin: 0;
        padding: 0;
        overflow: hidden;
        color: inherit;
        background: inherit;
        border: 0;
        border-radius: inherit;
        }

        :host .tf-modal-cabecera {
        display: flex;
        flex: 0 0 auto;
        align-items: flex-start;
        justify-content: space-between;
        gap: 24px;
        padding: 30px 32px 24px;
        }

        :host .tf-modal-titulos {
        min-width: 0;
        }

        :host .tf-modal-titulos .acceso-etiqueta {
        margin: 0 0 12px;
        }

        :host .tf-modal-titulos .modal-title {
        margin: 0;
        color: #0b2b4b;
        font-size: clamp(1.6rem, 3vw, 2.2rem);
        font-weight: 700;
        line-height: 1.2;
        overflow-wrap: anywhere;
        }

        :host .tf-modal-cerrar {
        flex: 0 0 auto;
        box-sizing: content-box;
        margin: 0;
        padding: 10px;
        border-radius: 50%;
        opacity: 0.7;
        }

        :host .tf-modal-cerrar:hover {
        background-color: rgb(11 43 75 / 7%);
        opacity: 1;
        }

        :host .tf-modal-cerrar:focus-visible {
        outline: 3px solid #ff7913;
        outline-offset: 3px;
        box-shadow: none;
        }

        :host .tf-modal-cuerpo {
        flex: 1 1 auto;
        min-width: 0;
        min-height: 0;
        padding: 0 32px 32px;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        }

        @media (max-width: 575.98px) {
        :host .tf-dialog {
            width: calc(100vw - 20px);
            max-width: calc(100vw - 20px);
            max-height: calc(100vh - 20px);
            max-height: calc(100dvh - 20px);
            border-radius: 18px;
        }

        :host .tf-dialog .tf-modal-contenido {
            max-height: calc(100vh - 22px);
            max-height: calc(100dvh - 22px);
        }

        :host .tf-modal-cabecera {
            gap: 12px;
            padding: 22px 20px 20px;
        }

        :host .tf-modal-cuerpo {
            padding: 0 20px 24px;
        }
        }
    `]
    })
    export class ModalComponent implements AfterViewInit, OnDestroy {
    @Input() titulo = '';
    @Input() etiqueta = 'TableFamily';

    @Output() cerrar = new EventEmitter<void>();

    @ViewChild('dialog')
    dialog!: ElementRef<HTMLDialogElement>;

    readonly tituloId = `tf-modal-titulo-${++siguienteModalId}`;

    ngAfterViewInit(): void {
        const dialog = this.dialog.nativeElement;

        dialog.showModal();

        // Mantiene el foco inicial en el primer campo disponible.
        const primerCampo = dialog.querySelector<HTMLElement>(`
        input:not([type="hidden"]):not([disabled]),
        select:not([disabled]),
        textarea:not([disabled])
        `);

        primerCampo?.focus({
        preventScroll: true
        });
    }

    ngOnDestroy(): void {
        const dialog = this.dialog?.nativeElement;

        if (dialog?.open) {
        dialog.close();
        }
    }

    cancelar(evento: Event): void {
        evento.preventDefault();
        this.cerrar.emit();
    }

    fondo(evento: MouseEvent): void {
        if (evento.target === this.dialog.nativeElement) {
        this.cerrar.emit();
        }
    }
    }