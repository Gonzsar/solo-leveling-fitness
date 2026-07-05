# ☁ Backup en la nube — Guía de configuración (Supabase, gratis)

Esta guía te lleva de 0 a tener tu progreso guardado automáticamente en tu propia
base de datos privada y gratuita. Son ~5 minutos, una sola vez.

## 1. Crear la cuenta y el proyecto (gratis)

1. Andá a **https://supabase.com** y hacé click en **Start your project** / **Sign up**.
   Podés entrar con tu cuenta de GitHub o con email. Es gratis, no pide tarjeta.
2. Una vez adentro, click en **New project**.
   - **Name**: `solo-leveling` (o lo que quieras).
   - **Database Password**: poné una contraseña cualquiera y guardala (no la vas a
     necesitar para la app, pero Supabase la pide).
   - **Region**: elegí la más cercana (ej. South America / São Paulo).
   - Click **Create new project**. Esperá ~1-2 minutos a que se cree.

## 2. Pegar el script de la base de datos

1. En el menú izquierdo, entrá a **SQL Editor** (icono `</>`).
2. Click en **+ New query**.
3. Pegá EXACTAMENTE esto y apretá **Run** (botón verde abajo a la derecha):

```sql
-- Tabla única de backups (una fila por código secreto)
create table if not exists public.backups (
  code text primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- Nadie puede tocar la tabla directamente con la clave pública
alter table public.backups enable row level security;

-- Guardar/actualizar backup (solo opera sobre el código exacto que le pasás)
create or replace function public.save_backup(p_code text, p_data jsonb)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.backups (code, data, updated_at)
  values (p_code, p_data, now())
  on conflict (code) do update set data = excluded.data, updated_at = now();
$$;

-- Leer backup por código
create or replace function public.load_backup(p_code text)
returns jsonb
language sql
security definer
set search_path = public
as $$
  select data from public.backups where code = p_code;
$$;

-- Permitir que la app (clave anónima) llame SOLO a estas dos funciones
grant execute on function public.save_backup(text, jsonb) to anon;
grant execute on function public.load_backup(text) to anon;
```

Si dice **Success. No rows returned**, está perfecto.

## 3. Copiar tus 2 datos

1. En el menú izquierdo, andá a **Project Settings** (el engranaje abajo) → **API**.
2. Vas a ver:
   - **Project URL** → algo como `https://abcdxyz.supabase.co` → este es la **URL DEL PROYECTO**.
   - **Project API keys** → la clave **`anon` / `public`** (empieza con `eyJ...`) → esta es la **ANON KEY**.
3. Copiá esos dos valores.

## 4. Conectar en la app

1. Abrí la app → pestaña **MÁS** → **Configuración**.
2. En **☁ BACKUP EN LA NUBE**:
   - Pegá la **URL DEL PROYECTO**.
   - Pegá la **ANON KEY**.
   - Click **GENERAR** para crear tu **código de sync** (o poné uno propio).
     ⚠ **Guardá ese código** en un lugar seguro (notas, foto). Es tu llave: con él
     recuperás todo en otro celular.
   - Click **🔗 CONECTAR Y PROBAR**.
3. Si dice *"Conectado y primer backup guardado ✓"*, ¡listo! A partir de ahí se
   respalda solo: cada vez que minimizás la app, cada 3 minutos, y al terminar un
   entrenamiento.

## 5. Recuperar en un celular nuevo (o si perdiste todo)

1. Abrí la app en el dispositivo nuevo, completá el onboarding rápido (da igual qué
   pongas, se va a sobrescribir).
2. Andá a **Configuración → ☁ BACKUP EN LA NUBE**.
3. Pegá la misma **URL**, la misma **ANON KEY** y el **MISMO código de sync**.
4. **CONECTAR Y PROBAR** → después **⬇ RESTAURAR DESDE LA NUBE**.
5. La app recarga con todo tu progreso de vuelta. 🎉

## Notas de privacidad y seguridad

- Los datos viven en **tu** proyecto Supabase, nadie más tiene acceso.
- La clave `anon` es pública por diseño (va en la app), pero sola no sirve: para leer
  tu backup hay que conocer tu **código de sync** secreto, que solo tenés vos.
- El plan gratuito de Supabase alcanza de sobra para esto (tu backup pesa pocos KB).
