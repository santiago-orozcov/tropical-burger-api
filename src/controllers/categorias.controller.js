import { supabasePublic } from '../config/supabase.js';

// GET /api/categorias (público)
export async function listarCategorias(req, res) {
  const { data, error } = await supabasePublic
    .from('categorias')
    .select('*')
    .order('id', { ascending: true });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}
