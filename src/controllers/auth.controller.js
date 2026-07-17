import { supabasePublic } from '../config/supabase.js';

// POST /api/auth/registro
// body: { email, password, nombre_completo, telefono }
export async function registro(req, res) {
  const { email, password, nombre_completo, telefono } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'email y password son obligatorios' });
  }

  const { data, error } = await supabasePublic.auth.signUp({
    email,
    password,
    options: {
      data: { nombre_completo, telefono }, // queda en raw_user_meta_data
    },
  });

  if (error) return res.status(400).json({ error: error.message });

  // El trigger on_auth_user_created ya creó su fila en "profiles" con rol 'cliente'
  res.status(201).json({
    usuario: data.user,
    sesion: data.session, // puede venir null si tienes "Confirm email" activado
  });
}

// POST /api/auth/login
// body: { email, password }
export async function login(req, res) {
  const { email, password } = req.body;

  const { data, error } = await supabasePublic.auth.signInWithPassword({ email, password });

  if (error) return res.status(401).json({ error: error.message });

  res.json({
    usuario: data.user,
    access_token: data.session.access_token,   // usar como Bearer en las demás rutas
    refresh_token: data.session.refresh_token,
  });
}
