/**
 * Debe usarse DESPUÉS de requireAuth (necesita req.user y req.supabase).
 * Uso: router.delete('/:id', requireAuth, requireRole(['admin','implementacion']), controller)
 */
export function requireRole(rolesPermitidos = []) {
  return async (req, res, next) => {
    const { data, error } = await req.supabase
      .from('profiles')
      .select('rol_id, roles ( nombre )')
      .eq('id', req.user.id)
      .single();

    if (error || !data) {
      return res.status(403).json({ error: 'No se pudo verificar el rol del usuario' });
    }

    const miRol = data.roles?.nombre;

    if (!rolesPermitidos.includes(miRol)) {
      return res.status(403).json({ error: `Tu rol (${miRol}) no tiene permiso para esta acción` });
    }

    req.rol = miRol;
    next();
  };
}
