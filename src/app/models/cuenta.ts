export interface Cuenta {id:string; nombre:string; usuario:string; correo:string; nacimiento:string; direccion:string; rol:'cliente'|'administrador'; activo:boolean}
export interface Linea {productoId:string; nombre:string; imagen:string; categoria:string; cantidad:number; stock:number; precioNormal:number; descuento:number; precioUnitario:number; subtotal:number; error?:string}
export interface Resumen {lineas:Linea[]; total:number; totalNormal:number; ahorro:number; unidades:number; valido:boolean; cotizacion:string}
export interface Pedido {id:string; codigo:string; usuarioId:string; fecha:string; estado:string; cliente:{nombre:string;correo:string}; entrega:string; direccion:string; metodoPago:string; lineas:Linea[]; total:number; totalNormal:number; ahorro:number}
export interface DatosCuenta {nombre:string; usuario:string; correo:string; nacimiento:string; direccion:string; clave?:string; confirmacion?:string}
export interface DatosCompra {entrega:string; direccion:string; metodoPago:string; acepto:boolean}
