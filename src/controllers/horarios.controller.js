import { supabasePublic } from '../config/supabase.js';

// GET /api/horarios (público)
export async function listarHorarios(req, res) {
  const { data, error } = await supabasePublic
    .from('horarios')
    .select('*')
    .order('id', { ascending: true });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
}
