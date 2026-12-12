const jsonServer = require('json-server');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

/** Crea un error que puede presentarse al usuario de la tienda. */
function rechazar(message, status = 400) {
  const error = new Error(message);
  error.status = status;
  throw error;
}

/** Comprueba un campo de texto recibido por la API. */
function textoValido(valor) {
  return typeof valor === 'string' && valor.trim().length > 0;
}

/**
 * Confirma una compra simulada y descuenta su stock en una sola escritura.
 *
 * La identidad procede de la simulación del FrontEnd. Esta API educativa
 * no implementa autenticación real ni procesa pagos.
 *
 * @param {object} db Base de datos administrada por JSON Server.
 * @param {object} entrada Usuario, datos de entrega, líneas y cotización.
 * @returns {{ pedido: object, repetida: boolean }} Pedido confirmado.
 */
function confirmarCompra(db, entrada) {
  const { usuario, datos, lineas, cotizacion, solicitudId } = entrada ?? {};

  if (
    !usuario ||
    usuario.rol !== 'cliente' ||
    !textoValido(usuario.id) ||
    !textoValido(usuario.nombre) ||
    !textoValido(usuario.correo)
  ) {
    rechazar('Inicia sesión con una cuenta de cliente para comprar.', 401);
  }

  if (!textoValido(solicitudId) || solicitudId.length > 200) {
    rechazar('Vuelve a abrir la confirmación de compra.');
  }

  const estado = db.getState();
  const confirmaciones = estado.confirmacionesCompra ?? [];

  if (!Array.isArray(estado.productos) || !Array.isArray(confirmaciones)) {
    rechazar('Los datos de la tienda tienen un formato inválido.', 500);
  }

  const anterior = confirmaciones.find(pedido => {
    return pedido.usuarioId === usuario.id && pedido.solicitudId === solicitudId;
  });

  // Reintentar una solicitud devuelve el mismo pedido sin descontar otra vez.
  if (anterior) {
    return { pedido: anterior, repetida: true };
  }

  if (!datos || !['retiro', 'despacho'].includes(datos.entrega)) {
    rechazar('Selecciona una forma de entrega válida.');
  }

  if (
    typeof datos.direccion !== 'string' ||
    datos.direccion.length > 200 ||
    (datos.entrega === 'despacho' && !datos.direccion.trim())
  ) {
    rechazar('Revisa la dirección de despacho.');
  }

  if (!['tarjeta-demo', 'transferencia-demo'].includes(datos.metodoPago)) {
    rechazar('Selecciona un medio de pago válido.');
  }

  if (datos.acepto !== true) {
    rechazar('Debes aceptar las condiciones de la compra simulada.');
  }

  if (!Array.isArray(lineas) || !lineas.length || lineas.length > 1000) {
    rechazar('Revisa los juegos de tu carrito.');
  }

  const cantidades = new Map();
  const lineasPedido = lineas.map(linea => {
    if (
      !linea ||
      !textoValido(linea.productoId) ||
      !Number.isSafeInteger(linea.cantidad) ||
      linea.cantidad < 1 ||
      cantidades.has(linea.productoId)
    ) {
      rechazar('Las cantidades del carrito no son válidas.');
    }

    const producto = estado.productos.find(p => p.id === linea.productoId);

    if (!producto?.activo) {
      rechazar('Un juego ya no está publicado. Revisa tu carrito.', 409);
    }

    if (!Number.isSafeInteger(producto.stock) || producto.stock < linea.cantidad) {
      rechazar('El stock cambió. Revisa las cantidades del carrito.', 409);
    }

    if (
      !Number.isSafeInteger(producto.precio) ||
      producto.precio < 1 ||
      !Number.isSafeInteger(producto.descuento) ||
      producto.descuento < 0 ||
      producto.descuento > 100
    ) {
      rechazar('El precio del juego no es válido. Revisa el inventario.', 409);
    }

    cantidades.set(producto.id, linea.cantidad);

    const precioUnitario = Math.round(
      producto.precio * (1 - producto.descuento / 100)
    );

    return {
      productoId: producto.id,
      nombre: producto.nombre,
      imagen: producto.imagen,
      categoria: producto.categoria,
      cantidad: linea.cantidad,
      precioNormal: producto.precio,
      descuento: producto.descuento,
      precioUnitario,
      subtotal: precioUnitario * linea.cantidad
    };
  });

  // Usa los precios del servidor, conservando el formato del carrito original.
  const cotizacionActual = JSON.stringify([
    usuario.id,
    lineasPedido.map(linea => [
      linea.productoId,
      linea.cantidad,
      linea.precioNormal,
      linea.descuento
    ])
  ]);

  if (cotizacion !== cotizacionActual) {
    rechazar(
      'Los precios o las cantidades cambiaron. Revisa el carrito y confirma nuevamente.',
      409
    );
  }

  const total = lineasPedido.reduce((suma, linea) => suma + linea.subtotal, 0);
  const totalNormal = lineasPedido.reduce((suma, linea) => {
    return suma + linea.precioNormal * linea.cantidad;
  }, 0);

  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(totalNormal)) {
    rechazar('El importe de la compra supera el límite permitido.');
  }

  const id = randomUUID();
  const pedido = {
    id,
    codigo: 'TF-' + id.slice(0, 8).toUpperCase(),
    solicitudId,
    usuarioId: usuario.id,
    fecha: new Date().toISOString(),
    estado: 'Confirmado (simulado)',
    cliente: { nombre: usuario.nombre, correo: usuario.correo },
    entrega: datos.entrega,
    direccion: datos.entrega === 'despacho' ? datos.direccion.trim() : '',
    metodoPago: datos.metodoPago,
    lineas: lineasPedido,
    total,
    totalNormal,
    ahorro: totalNormal - total
  };

  const siguiente = {
    ...estado,
    productos: estado.productos.map(producto => {
      const cantidad = cantidades.get(producto.id);
      return cantidad
        ? { ...producto, stock: producto.stock - cantidad }
        : producto;
    }),
    confirmacionesCompra: [...confirmaciones, pedido]
  };

  // No hay operaciones asíncronas entre la lectura y esta escritura local.
  try {
    db.setState(siguiente).write();
  } catch (error) {
    db.setState(estado);
    throw error;
  }

  return { pedido, repetida: false };
}

/**
 * Crea JSON Server con su CRUD habitual y la confirmación de compra.
 * @param {string} archivoDatos Ruta del archivo JSON persistente.
 * @returns {object} Aplicación que puede iniciarse con listen().
 */
function crearServidor(archivoDatos = path.join(__dirname, '..', 'data', 'db.json')) {
  const server = jsonServer.create();
  const router = jsonServer.router(archivoDatos);

  server.use(jsonServer.defaults());
  server.use(jsonServer.bodyParser);

  // También permite consultar cambios guardados desde el editor del archivo.
  server.use((req, res, next) => {
    try {
      router.db.read();
      next();
    } catch (error) {
      console.error('No se pudieron leer los datos:', error);
      res.status(500).json({ message: 'No se pudieron leer los datos de la tienda.' });
    }
  });

  server.post('/compras-simuladas', (req, res) => {
    try {
      const resultado = confirmarCompra(router.db, req.body);
      res.status(resultado.repetida ? 200 : 201).json(resultado.pedido);
    } catch (error) {
      const status = Number.isInteger(error.status) ? error.status : 500;

      if (status === 500) {
        console.error('No se pudo confirmar la compra:', error);
      }

      res.status(status).json({
        message: status === 500
          ? 'No se pudo guardar la compra. Vuelve a intentarlo.'
          : error.message
      });
    }
  });

  // Conserva GET, POST, PUT y DELETE de /productos.
  server.use(router);
  return server;
}

if (require.main === module) {
  const puerto = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? 'localhost';

  crearServidor().listen(puerto, host, () => {
    console.log('API de TableFamily disponible en http://' + host + ':' + puerto);
  });
}

module.exports = { crearServidor };
