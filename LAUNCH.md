# Launch-checklista för wired.in

All kod för backend, autentisering (e-post, magic link, Google, Apple), onboarding, bilduppladdning, direktmeddelanden, proffshjälp, SEO och juridik är redo. Följ stegen nedan för att gå live på **wiredin.se**.

## 1. Skapa Supabase-projekt
1. Gå till [supabase.com](https://supabase.com) och skapa ett nytt projekt (välj region **Stockholm / EU-North** eller Frankfurt).
2. Kopiera följande nycklar under **Project Settings -> API**:
   - `Project URL` -> `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` -> `SUPABASE_SERVICE_ROLE_KEY` (håll denna hemlig)
3. Skapa en `.env.local` i projektroten baserad på `.env.example` och klistra in värdena.

## 2. Kör databasmigrationen & skapa buckets
1. Öppna **SQL Editor** i Supabase Dashboard.
2. Klistra in hela innehållet från `supabase/migrations/001_initial_schema.sql` och klicka på **Run**.
3. Kontrollera att alla tabeller, RLS-policys, auth-triggern `on_auth_user_created` samt storage-buckets (`avatars` och `project-media`) skapades utan fel.

## 3. Aktivera inloggningsmetoder (Auth)
I Supabase under **Authentication -> URL Configuration**:
- **Site URL**: `https://wiredin.se`
- **Redirect URLs**:
  - `https://wiredin.se/auth/callback`
  - `http://localhost:3000/auth/callback`

Under **Authentication -> Providers**:
- **Email**: Aktiverat (stödjer både lösenord och magic link).
- **Google**: Aktivera Google OAuth med Client ID & Secret från Google Cloud Console.
- **Apple**: Aktivera Sign in with Apple med Service ID från Apple Developer (detta gör även att iOS-appen senare delar exakt samma användarkonton).

## 4. Gör dig själv till admin för Proffshjälp
När du har loggat in med ditt eget konto första gången, kör i Supabase SQL Editor:
```sql
update public.profiles
set is_admin = true, verified = true
where handle = 'ditt_handle';
```
Därefter ser du alla inkomna ärenden i `/admin/forfragningar`.

## 5. Deploya till Vercel & koppla domänen `wiredin.se`
1. Pusha koden till GitHub och importera repot på [vercel.com](https://vercel.com).
2. Lägg in samma miljövariabler (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL=https://wiredin.se`) i Vercel -> Project Settings -> Environment Variables.
3. Gå till **Domains** i Vercel, lägg till `wiredin.se` (och `www.wiredin.se`) och peka DNS-rekorden hos din domänregistrar enligt Vercels instruktioner.
4. Verifiera live att `/api/health` returnerar `"supabaseConfigured": true`.
