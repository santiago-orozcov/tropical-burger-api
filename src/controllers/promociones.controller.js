import { supabasePublic } from '../config/supabase.js';

// GET /api/promociones  (público, solo activas)
export async function listarPromociones(req, res) {
  const { data, error } = await supabasePublic
    .from('promociones')
    .select('*, productos ( id, nombre, imagen_url )')
    .eq('activo', true)
    .order('id', { ascending: true });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}

// POST /api/promociones  (requiere rol admin o marketing — ver routes)
export async function crearPromocion(req, res) {
  const { data, error } = await req.supabase
    .from('promociones')
    .insert(req.body)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json(data);
}

// PUT /api/promociones/:id
export async function actualizarPromocion(req, res) {
  const { id } = req.params;

  const { data, error } = await req.supabase
    .from('promociones')
    .update(req.body)
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
}

// DELETE /api/promociones/:id  (borrado lógico)
export async function desactivarPromocion(req, res) {
  const { id } = req.params;

  const { error } = await req.supabase
    .from('promociones')
    .update({ activo: false })
    .eq('id', id);

  if (error) return res.status(400).json({ error: error.message });
  res.status(204).send();
}
