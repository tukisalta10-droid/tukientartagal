# AGENTS.md

Overview of the TUKii project for developers and AI agents working on this codebase.

## Project Overview

TUKii is a ride-dispatch app for Tartagal, Argentina, with three flows: passengers request a taxi by bus line/stop or a nearby moto, drivers log in with name+PIN to go online and manage assigned trips, and admins manage lines/stops, drivers, trips, and the admin password.

### Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | TanStack Start |
| Frontend | React 19, TanStack Router v1 |
| Build | Vite 7 |
| Styling | Tailwind CSS 4 |
| Database | Netlify Database (Postgres) via Drizzle ORM |
| Language | TypeScript 5.9 (strict mode) |
| Deployment | Netlify |

## Directory Structure

```
├── db
│   ├── schema.ts             # Drizzle schema: settings, lines, stops, drivers, trips
│   └── index.ts               # Drizzle client (drizzle-orm/netlify-db)
├── drizzle.config.ts          # Drizzle Kit config, migrations output to netlify/database/migrations
├── netlify/database/migrations # Generated SQL migrations
├── src
│   ├── lib/geo.ts             # Haversine distance helper
│   ├── server
│   │   ├── seed.server.ts     # Seeds lines/stops/drivers/admin password on first read
│   │   ├── config.functions.ts  # Public config, admin auth, line/stop CRUD
│   │   ├── drivers.functions.ts # Driver login, online toggle, location, CRUD
│   │   └── trips.functions.ts   # Trip creation + nearest-driver dispatch, accept/finish/cancel
│   ├── routes
│   │   ├── __root.tsx         # Root layout
│   │   ├── index.tsx          # Role picker (passenger / driver / admin)
│   │   ├── passenger.tsx      # Taxi-by-line and moto-by-location request flow
│   │   ├── driver.tsx         # Driver login, online toggle, trip accept/finish
│   │   └── admin.tsx          # Admin login, lines/stops, drivers, trips, security tabs
│   ├── router.tsx
│   └── styles.css
├── netlify.toml
├── package.json
└── tsconfig.json
```

## Key Concepts

### Data model (db/schema.ts)
- `settings` — key/value store, currently just `adminPassword`
- `lines` / `stops` — bus lines and their stops (lat/lng for dispatch, x/y reserved for a schematic map if one is added later)
- `drivers` — name, PIN, vehicleType (`taxi`/`moto`), assigned line (taxis), online flag, last known lat/lng
- `trips` — kind (`taxi`/`moto`), status (`pending` → `assigned` → `in_progress` → `finished`/`cancelled`), passenger info, assigned driver

### Dispatch logic (src/server/trips.functions.ts)
On trip creation, the nearest online driver of the matching vehicle type is assigned using Haversine distance; taxi trips prefer drivers assigned to the requested line, falling back to any online taxi driver if none are on that line.

### Persistence
All state (lines, stops, drivers, trips, admin password) lives in Netlify Database — there is no localStorage or Firebase dependency. Clients poll server functions on an interval to get near-real-time updates (trip status, driver's own assigned trips, admin trip list).

### Server Functions
Each `*.functions.ts` file under `src/server/` exports `createServerFn` calls used directly from route loaders/components. `seed.server.ts` is a server-only helper (not a server function) that lazily seeds demo lines/stops/drivers/admin password the first time config is read.

## Development Commands

```bash
pnpm dev       # Start dev server
pnpm build     # Production build
npx drizzle-kit generate --name <change>   # After editing db/schema.ts
```

## Conventions

- Server-only DB logic lives in `db/` and `src/server/*.server.ts`; anything importable from client code is a `*.functions.ts` wrapper using `createServerFn`.
- Route components are flat files in `src/routes/` (no nested folders) matching URL segments (`/passenger`, `/driver`, `/admin`).
- Any schema change in `db/schema.ts` requires running `drizzle-kit generate` to produce a migration in `netlify/database/migrations/`.
