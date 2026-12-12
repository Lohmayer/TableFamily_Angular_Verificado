    export interface Producto { id:string; nombre:string; categoria:string; descripcion:string; imagen:string; precio:number; descuento:number; stock:number; activo:boolean; }/**
    * Representa un juego del catálogo de TableFamily.
    *
    * Define la estructura compartida entre los componentes,
    * los servicios Angular y los datos de la API.
    */
    export interface Producto {
    id: string;
    nombre: string;
    categoria: string;
    descripcion: string;
    imagen: string;
    precio: number;
    descuento: number;
    stock: number;
    activo: boolean;
    }