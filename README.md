# TUKii

A ride-dispatch app for Tartagal, Argentina. Passengers request a taxi by bus line/stop or a nearby moto; drivers log in with a name and PIN to go online and manage their assigned trips; admins manage lines, stops, drivers, live trips, and the admin password.

## Tech Stack

- [TanStack Start](https://tanstack.com/start) (React 19 + TanStack Router) on Vite 7
- Tailwind CSS 4
- [Netlify Database](https://docs.netlify.com/build/data-and-storage/netlify-db/) (managed Postgres) via Drizzle ORM — all app data (lines, stops, drivers, trips, admin password) is stored here, no localStorage or third-party sync
- Deployed on Netlify

## Getting Started

```bash
pnpm install
pnpm dev
```

The app seeds five demo bus lines with stops and eight demo drivers (mixed taxi/moto, PINs `1111`–`8888`) the first time it's loaded. The default admin password is `admin123`.

- `/passenger` — request a taxi by line/stop or a nearby moto
- `/driver` — driver login (name + PIN), online toggle, accept/finish trips
- `/admin` — manage lines/stops, drivers, view live trips, change admin password

## Database

Schema lives in `db/schema.ts`. After changing it, generate a migration:

```bash
npx drizzle-kit generate --name <descriptive_name>
```

Migrations are applied automatically by Netlify on deploy.

## Project Structure

See [AGENTS.md](./AGENTS.md) for a full breakdown of the codebase.
