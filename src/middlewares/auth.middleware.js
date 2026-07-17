import { supabasePublic, getClientForToken } from '../config/supabase.js';

/**
 * Requiere que la request traiga un JWT válido de Supabase en el header:
 *   Authorization: Bearer <access_token>
 *
 * Si es válido, adjunta:
 *   req.user      -> el usuario autenticado (de Supabase Auth)
 *   req.supabase  -> cliente Supabase que respeta RLS como ese usuario
 */
export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Falta el token de autenticación' });
  }

  const token = authHeader.replace('Bearer ', '');

  const { data, error } = await supabasePublic.auth.getUser(token);

  if (error || !data?.user) {
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }

  req.user = data.user;
  req.supabase = getClientForToken(token);
  next();
}
