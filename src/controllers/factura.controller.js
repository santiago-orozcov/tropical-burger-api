import { generarFacturaPDF } from '../services/pdf.service.js';

// GET /api/pedidos/:id/factura  (dueño del pedido o staff, RLS decide)
export async function descargarFactura(req, res) {
  const { id } = req.params;

  const { data: pedido, error } = await req.supabase
    .from('pedidos')
    .select('*, profiles ( nombre_completo, telefono ), pedido_detalle ( *, productos ( nombre ) )')
    .eq('id', id)
    .single();

  if (error || !pedido) {
    return res.status(404).json({ error: 'Pedido no encontrado o sin acceso' });
  }

  generarFacturaPDF(pedido, res);
}
