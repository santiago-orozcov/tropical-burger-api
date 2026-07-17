import { supabasePublic } from '../config/supabase.js';

// POST /api/pedidos
// body: { items: [{ producto_id, cantidad }] }
export async function crearPedido(req, res) {
  const { items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'El pedido debe incluir al menos un producto (items)' });
  }

  // 1) Traer precios REALES desde la BD (nunca confiar en el precio que mande el frontend)
  const productoIds = items.map(i => i.producto_id);
  const { data: productos, error: errProductos } = await supabasePublic
    .from('productos')
    .select('id, nombre, precio')
    .in('id', productoIds)
    .eq('activo', true);

  if (errProductos) return res.status(500).json({ error: errProductos.message });

  if (productos.length !== new Set(productoIds).size) {
    return res.status(400).json({ error: 'Uno o más productos no existen o no están disponibles' });
  }

  // 2) Calcular subtotales
  const detalle = items.map(item => {
    const producto = productos.find(p => p.id === item.producto_id);
    const cantidad = Number(item.cantidad) || 1;
    const subtotal = Number((producto.precio * cantidad).toFixed(2));
    return {
      producto_id: producto.id,
      cantidad,
      precio_unitario: producto.precio,
      subtotal,
    };
  });

  const total = Number(detalle.reduce((acc, d) => acc + d.subtotal, 0).toFixed(2));

  // 3) Crear el pedido (respetando RLS: usuario_id debe ser el propio usuario)
  const { data: pedido, error: errPedido } = await req.supabase
    .from('pedidos')
    .insert({
      usuario_id: req.user.id,
      estado: 'pagado', // pago simulado: se confirma al instante
      metodo_pago: 'simulado',
      referencia_pago: `SIM-${Date.now()}`,
      subtotal: total,
      total,
    })
    .select()
    .single();

  if (errPedido) return res.status(400).json({ error: errPedido.message });

  // 4) Generar número de factura legible, ahora que ya tenemos el id
  const anio = new Date().getFullYear();
  const numeroFactura = `TB-${anio}-${String(pedido.id).padStart(4, '0')}`;

  await req.supabase
    .from('pedidos')
    .update({ numero_factura: numeroFactura })
    .eq('id', pedido.id);

  // 5) Insertar el detalle del pedido
  const detalleConPedidoId = detalle.map(d => ({ ...d, pedido_id: pedido.id }));

  const { error: errDetalle } = await req.supabase
    .from('pedido_detalle')
    .insert(detalleConPedidoId);

  if (errDetalle) return res.status(400).json({ error: errDetalle.message });

  res.status(201).json({
    ...pedido,
    numero_factura: numeroFactura,
    detalle: detalleConPedidoId,
  });
}

// GET /api/pedidos/mios  (historial del usuario logueado)
export async function misPedidos(req, res) {
  const { data, error } = await req.supabase
    .from('pedidos')
    .select('*, pedido_detalle ( *, productos ( nombre, imagen_url ) )')
    .eq('usuario_id', req.user.id)
    .order('fecha', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}

// GET /api/pedidos  (TODOS los pedidos — solo admin/relaciones, filtrado por RLS)
export async function listarTodosPedidos(req, res) {
  const { data, error } = await req.supabase
    .from('pedidos')
    .select('*, profiles ( nombre_completo, telefono ), pedido_detalle ( *, productos ( nombre ) )')
    .order('fecha', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}

// GET /api/pedidos/:id  (detalle de un pedido — dueño o staff, RLS decide)
export async function obtenerPedido(req, res) {
  const { id } = req.params;

  const { data, error } = await req.supabase
    .from('pedidos')
    .select('*, profiles ( nombre_completo, telefono ), pedido_detalle ( *, productos ( nombre, imagen_url ) )')
    .eq('id', id)
    .single();

  if (error || !data) return res.status(404).json({ error: 'Pedido no encontrado o sin acceso' });
  res.json(data);
}
