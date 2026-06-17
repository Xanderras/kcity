# Kazou Stadspel 🗺️

Een mobiel stadspel waarbij teams door de stad lopen, op de kaart hun locatie en de
opdrachtpunten zien, en bij elk punt (binnen ~20 m) een opdracht krijgen: een gekke foto,
een filmpje, of een vraag. De beheerder volgt alle teams **live** op een kaart en beoordeelt
op het einde de inzendingen om punten toe te kennen.

Gebouwd met **React + Vite + TypeScript + Tailwind**, kaart via **Leaflet/OpenStreetMap**,
backend via **Supabase** (database + realtime + storage).

## 1. Installeren

```bash
npm install
```

## 2. Supabase instellen

1. Maak een gratis project op [supabase.com](https://supabase.com).
2. Open in het dashboard de **SQL Editor** en voer de inhoud van
   [`supabase/schema.sql`](supabase/schema.sql) uit. Dit maakt de tabellen, de realtime-config,
   de storage-bucket `submissions` en een demo-spel (code `DEMO`) aan.
3. Ga naar **Project Settings → API Keys** en kopieer de **Project URL** en de
   **publishable key** (`sb_publishable_...`).

> ⚠️ Gebruik de **publishable key**, niet de **secret key**. De secret key geeft volledige
> toegang en hoort enkel op een server thuis — nooit in de frontend (Vite bundelt `VITE_*`-vars
> mee in de browser-code).

## 3. Omgevingsvariabelen

Kopieer `.env.example` naar `.env` en vul in:

```env
VITE_SUPABASE_URL=https://jouw-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_ADMIN_PASSWORD=kies-een-wachtwoord
```

## 4. Starten

```bash
npm run dev
```

De dev-server is ook bereikbaar op je lokale netwerk (`host: true`), handig om op je gsm te
testen. **Let op:** de browser geeft enkel locatietoegang op **HTTPS** of `localhost`. Om op een
echte gsm te testen, deploy je de app (bv. Vercel/Netlify) of gebruik je een HTTPS-tunnel
(bv. `ngrok`).

## 5. Zo speel je

### Beheerder
1. Ga naar `/admin/login` en log in met `VITE_ADMIN_PASSWORD`.
2. Maak een **spel** aan (naam + spelcode) of gebruik het demo-spel.
3. Tab **🗺️ Punten**: tik op de kaart om punten te plaatsen en stel per punt het type
   (foto/video/vraag), de opdracht, de straal (default 20 m) en de punten in.
4. Tab **📍 Teams**: volg alle teams live op de kaart + ranglijst.
5. Tab **✅ Beoordelen**: bekijk de inzendingen en keur ze goed (punten worden toegekend) of af.
6. Zet de spelstatus (Lobby → Actief → Afgelopen) via de badge rechtsboven.

### Speler
1. Open de website, geef een **spelcode** en **teamnaam** in.
2. Sta locatietoegang toe. Je ziet jezelf en de punten op de kaart.
3. Loop naar een punt; binnen de straal verschijnt automatisch de opdracht.
4. Maak een foto/filmpje of typ je antwoord en zend in. De beheerder beoordeelt later.

## Projectstructuur

```
src/
  components/   map/ (kaart + markers), tasks/ (opdracht-UI), ui/ (knoppen, modal, …)
  pages/        JoinPage, GamePage, admin/ (Login, Layout, Dashboard, Points, Grading)
  hooks/        useGeolocation, useProximity, useRealtimeTeams
  lib/          supabase.ts, geo.ts, session.ts, adminAuth.ts, data/ (verwisselbare datalaag)
  types/        gedeelde TypeScript-types
supabase/schema.sql   databaseschema + RLS + storage
```

Alle databasetoegang loopt via `src/lib/data/*`. Componenten praten nooit rechtstreeks met
Supabase, zodat je de database later makkelijk kan vervangen of uitbreiden.

## Beveiliging (MVP)

De Row Level Security-policies staan **open** (anon mag lezen/schrijven) zodat het spel direct
werkt zonder accounts. Voor een publieke uitrol kan je dit aanscherpen: schrijfacties via
Supabase Edge Functions of met team-/admin-auth. Zie de opmerkingen in `supabase/schema.sql`.

## Automatisch deployen naar InfinityFree

InfinityFree heeft geen Git-integratie, dus de app wordt automatisch gebouwd en via **FTP**
geüpload met een **GitHub Actions**-workflow ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).
Elke push naar `main` zet de nieuwe versie live (of handmatig via *Actions → Run workflow*).

### Eenmalige instelling

**1. FTP-gegevens ophalen** (InfinityFree control panel → *Files → FTP Accounts* / *FTP Details*):

| Gegeven      | Voorbeeld         |
| ------------ | ----------------- |
| FTP hostname | `ftpupload.net`   |
| Username     | `if0_xxxxxxxx`    |
| Password     | (je account-wachtwoord) |

De webroot is `htdocs/` (dat staat al ingesteld in de workflow).

**2. GitHub Secrets toevoegen** (repo → *Settings → Secrets and variables → Actions → New
repository secret*). Maak deze 6 secrets:

| Secret                          | Waarde                                            |
| ------------------------------- | ------------------------------------------------- |
| `FTP_SERVER`                    | je FTP hostname (bv. `ftpupload.net`)             |
| `FTP_USERNAME`                  | je FTP username (`if0_...`)                       |
| `FTP_PASSWORD`                  | je FTP wachtwoord                                 |
| `VITE_SUPABASE_URL`             | `https://qasjwsbgrkdckipnihyw.supabase.co`        |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | je `sb_publishable_...` key                       |
| `VITE_ADMIN_PASSWORD`           | je admin-wachtwoord                               |

**3. SSL/HTTPS aanzetten** (belangrijk!). Geolocatie werkt enkel op HTTPS. Activeer in het
InfinityFree-paneel een **gratis SSL-certificaat** voor je (sub)domein. Zet daarna de
HTTPS-redirect aan door de laatste regels in [`public/.htaccess`](public/.htaccess) te
ontkommentariëren.

**4. Pushen:**

```bash
git add -A
git commit -m "Setup InfinityFree auto-deploy"
git push
```

De workflow draait nu automatisch; volg hem onder het tabblad **Actions** op GitHub.

> **Let op:** `VITE_*`-variabelen worden tijdens de build in de JavaScript gebakken en zijn dus
> leesbaar in de browser. Dat is prima voor de Supabase **publishable** key, maar betekent dat het
> admin-wachtwoord (MVP) niet écht geheim is. Voor een steviger admin-login is later een
> server-/Supabase-auth-oplossing nodig.

## Scripts

| Commando            | Doel                                  |
| ------------------- | ------------------------------------- |
| `npm run dev`       | Dev-server (met netwerktoegang)       |
| `npm run build`     | Type-check + productie-build          |
| `npm run preview`   | Productie-build lokaal bekijken       |
| `npm run typecheck` | Enkel type-check                      |
