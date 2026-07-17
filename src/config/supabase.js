import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY } = process.env;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error('Faltan SUPABASE_URL o SUPABASE_ANON_KEY en el archivo .env');
}

/**
 * Cliente "admin" — usa la service_role key y SALTA las políticas RLS.
 * Úsalo solo para tareas puntuales del propio backend (nunca para
 * responder directamente datos de un usuario sin filtrar).
 */
export const supabaseAdmin = SUPABASE_SERVICE_ROLE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  : null;

/**
 * Cliente "público" — usa la anon key, sin token de usuario.
 * Perfecto para endpoints de solo lectura del catálogo (productos,
 * categorías, promos, horarios), donde la política RLS ya permite
 * "select using (true)" para cualquiera.
 */
export const supabasePublic = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/**
 * Cliente "por request" — usa la anon key + el JWT del usuario logueado
 * como header Authorization. Con esto, Supabase evalúa auth.uid() como
 * ESE usuario dentro de las políticas RLS (ej. pedidos_ver_propios_o_staff).
 * Es la forma correcta de dejar que la base de datos decida qué puede
 * ver cada usuario, en vez de filtrar "a mano" en el backend.
 */
export function getClientForToken(token) {
  return createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
  });
}
