# wired.in

Svenskt nätverk och projektplattform för unga entreprenörer, byggare, e-com-grundare, appskapare och investerare.

## Kom igång

```bash
npm install
npm run dev
```

Öppna `http://localhost:3000` i webbläsaren.

### Övriga kommandon

- `npm run typecheck` — kör TypeScript-kontroll
- `npm run build` — bygger produktionsversionen
- `npm run start` — startar produktionsservern

## Arkitektur & nästa steg

- **Typsäker domänmodell**: `src/types/domain.ts` definierar användare, projekt, milstolpar, intäktshistorik, inlägg, nyheter och notiser — redo att delas med ett REST/GraphQL-API för en framtida iOS-app.
- **Repository-lager**: `src/lib/repository.ts` och `src/lib/storage.ts` kapslar in persistens (`localStorage` i v1). Byt ut `localRepository` mot Supabase/Postgres + Auth + Storage utan att skriva om UI-komponenterna.
- **API-startpunkt**: `src/app/api/health/route.ts` utgör grunden för kommande backend-endpoints och mobilintegration.
