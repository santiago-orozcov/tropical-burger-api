import { supabasePublic } from '../config/supabase.js';

// GET /api/productos  (público, catálogo completo o filtrado por categoría)
export async function listarProductos(req, res) {
  const { categoria } = req.query; // ej: ?categoria=hamburguesas

  let query = supabasePublic
    .from('productos')
    .select('*, categorias ( nombre, slug )')
    .eq('activo', true)
    .order('id', { ascending: true });

  if (categoria) {
    query = query.eq('categorias.slug', categoria);
  }

  const { data, error } = await query;

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}

// GET /api/productos/:id
export async function obtenerProducto(req, res) {
  const { id } = req.params;

  const { data, error } = await supabasePublic
    .from('productos')
    .select('*, categorias ( nombre, slug )')
    .eq('id', id)
    .single();

  if (error) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(data);
}

// POST /api/productos  (requiere rol admin o implementacion — ver routes)
export async function crearProducto(req, res) {
  const { data, error } = await req.supabase
    .from('productos')
    .insert(req.body)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
}

// PUT /api/productos/:id
export async function actualizarProducto(req, res) {
  const { id } = req.params;

  const { data, error } = await req.supabase
    .from('productos')
    .update(req.body)
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
}

// DELETE /api/productos/:id  (borrado lógico, no físico)
export async function desactivarProducto(req, res) {
  const { id } = req.params;

  const { error } = await req.supabase
    .from('productos')
    .update({ activo: false })
    .eq('id', id);

  if (error) return res.status(400).json({ error: error.message });
  res.status(204).send();
}
