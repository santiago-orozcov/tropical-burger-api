// GET /api/perfil  (requiere estar logueado)
export async function obtenerPerfil(req, res) {
  const { data, error } = await req.supabase
    .from('profiles')
    .select('id, nombre_completo, telefono, activo, creado_en, roles ( nombre )')
    .eq('id', req.user.id)
    .single();

  if (error) return res.status(404).json({ error: 'Perfil no encontrado' });
  res.json(data);
}

// PUT /api/perfil  (el usuario actualiza sus propios datos)
// body: { nombre_completo, telefono }
export async function actualizarPerfil(req, res) {
  const { nombre_completo, telefono } = req.body;

  const { data, error } = await req.supabase
    .from('profiles')
    .update({ nombre_completo, telefono })
    .eq('id', req.user.id)
    .select()
    .single();

  if (error) return res.status(400).json({ error: error.message });
  res.json(data);
}
