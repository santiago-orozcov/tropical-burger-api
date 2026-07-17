# 🍔 Tropical Burger — API REST

Backend en Node.js + Express + Supabase para la app Ionic/Angular de Tropical Burger.

## 📁 Estructura del proyecto

tropical-burger-api/
├── server.js              ← arranca el servidor (usa PORT)
├── package.json
├── .env                   ← NO se sube a GitHub
├── .gitignore
├── src/
│   ├── app.js              ← configura Express (middlewares, rutas), no arranca nada
│   ├── config/
│   │   └── supabase.js     ← 3 clientes: admin, público, y por-token (RLS)
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── categorias.controller.js
│   │   ├── factura.controller.js
│   │   ├── horarios.controller.js
│   │   ├── pedidos.controller.js
│   │   ├── perfil.controller.js
│   │   └── promociones.controller.js
│   ├── middlewares/
│   │   ├── auth.middleware.js   ← requireAuth: valida el JWT de Supabase
│   │   └── role.middleware.js   ← requireRole: valida el rol del usuario
│   ├── routes/
│   │   ├── index.js
│   │   └── *.routes.js  (uno por recurso)
│   └── services/
│       └── pdf.service.js       ← generación de PDFs de factura (pdfkit)

## ⚙️ Cómo funciona la autenticación

1. El cliente (app Ionic) hace login/registro contra `/api/auth/login` o `/api/auth/registro`.
2. Supabase Auth devuelve un `access_token` (JWT).
3. La app Ionic guarda ese token y lo envía en cada request protegida:
   Authorization: Bearer <access_token>
4. `requireAuth` valida el token contra Supabase y adjunta:
   - `req.user` → datos del usuario
   - `req.supabase` → cliente de Supabase que respeta RLS **como ese usuario**
5. `requireRole(['admin', 'staff'])` (opcional, va después de `requireAuth`) verifica el rol del usuario contra la tabla `profiles` → `roles` antes de dejarlo continuar.

Esto significa que la seguridad real vive en las **políticas RLS de Postgres**, no solo en el código — aunque alguien se salte el middleware, la base de datos igual filtra los datos.

## 🛠️ Instalación local

```bash
# 1. Instalar dependencias
npm install

# 2. Crear tu archivo de entorno
cp .env.example .env
# y llenar SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY

# 3. Correr en modo desarrollo (con recarga automática)
npm run dev

# 4. Probar
curl http://localhost:3000/
# → {"status":"ok","app":"Tropical Burger API"}
```

## 🗄️ Base de datos (Supabase)

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Ve a **SQL Editor** → pega el contenido de `schema.sql` (incluido en este proyecto) → **Run**.
3. Esto crea las tablas, el trigger de perfiles automáticos, y las políticas RLS.
4. Copia tus claves desde **Project Settings → API**:
   - `URL` → `SUPABASE_URL`
   - `anon public` → `SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ solo en el backend, nunca en el frontend)

## 🔑 Variables de entorno (`.env`)

```env
PORT=3000
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_ANON_KEY=tu_anon_key
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
CORS_ORIGIN=http://localhost:8100
```

## 🧪 Probar un flujo completo (registro → login → pedido)

```bash
# 1. Registro
curl -X POST http://localhost:3000/api/auth/registro \
  -H "Content-Type: application/json" \
  -d '{"email":"cliente@test.com","password":"123456","nombre_completo":"Juan Perez","telefono":"0999999999"}'

# 2. Login (guarda el access_token de la respuesta)
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"cliente@test.com","password":"123456"}'

# 3. Crear un pedido (usando el access_token del paso anterior)
curl -X POST http://localhost:3000/api/pedidos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_ACCESS_TOKEN" \
  -d '{"items":[{"producto_id":1,"cantidad":2}],"total":10.00}'
```

## 🚀 Deploy a Render

1. Sube este proyecto a GitHub (con `.env` en `.gitignore`, nunca subido).
2. Render Dashboard → **New → Web Service** → conecta el repo.
3. Configura:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. En **Environment**, agrega las mismas 4 variables del `.env` (Render las inyecta en producción).
5. Deploy → obtienes tu URL `https://tropical-burger-api.onrender.com`.
6. Actualiza `environment.ts` de tu app Ionic con esa URL como `apiUrl`.
