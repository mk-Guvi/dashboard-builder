# Dashboard builder

Next.js dashboard editor with PostgreSQL and Better Auth.

## Local development

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Set `DATABASE_URL`, `BETTER_AUTH_SECRET` (a randomly generated secret of at least 32 characters), and `BETTER_AUTH_URL=http://localhost:3001` in `.env.local`. Open http://localhost:3001.

## Neon database and Vercel

Use a pooled Neon connection for `DATABASE_URL` and a direct connection for `DATABASE_URL_UNPOOLED`. Require TLS (`sslmode=verify-full`). Initialize a new database with Node.js 22 or newer:

```bash
node --env-file=.env.neon.local db/migrate.mjs
```

The migration creates the dashboard and authentication tables; it does not copy local users or data. The optional `db/002_seed.sql` contains sample sales metrics. Import an external services JSON file with `node --env-file=.env.neon.local db/load-services-usage.mjs /path/to/service-usage.json`. The importer runs in a transaction, preserves source values (including null latency and negative cost), and refuses to overwrite or duplicate an already populated table.

Import `mk-Guvi/dashboard-builder` into Vercel. The project uses Next.js, Fluid compute, and the Singapore function region to match its Neon database. Configure these production environment variables before deploying:

- `DATABASE_URL`: pooled Neon URL, stored as a secret.
- `BETTER_AUTH_SECRET`: a separate random production secret, stored as a secret.
- `BETTER_AUTH_URL`: the exact HTTPS production origin.

Keep preview deployments on a separate database branch and separate auth secret. Never commit environment files, database credentials, or production data. `.gitignore` and `.vercelignore` exclude environment files.

The current app is a shared workspace: signed-in users can access all dashboards and datasets. It does not implement per-user dashboard ownership.

Run `npm run build` before deployment. Dependency audit findings must be evaluated separately from a successful build; an audit is not a full security review.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

---

## Branching Conventions

- `main` - Stable code for release.
- `release/[version-number]` - Base branch for development release.
- `feature/[feature-name]` - Feature branch derived from **release/[version-number]**.
- `fix/[feature-name]` - Hotfix branch after the `release` branch has been merged to **main**.

> <span style="color:#228BE6"> NOTE: feature-name should be beacon cased to avoid multi level slashes on branching. </span>

---

## Commit Message Conventions

#### Commit Tags

- `init` - when initializing a feature with base setup.
- `wip` - When the work in progress and checking out to different branch on uncircumstance situations.
- `feature` - added new features/modules.
- `improvements` - updates on existing features.
- `revamp` - when improved an existing code either logic wise or feature wise.
- `fix` - when fixing bugs/issues
- `ui` - when worked majorly on style changes for an feature.
- `test` - when test cases are added.
- `config` - when worked on config level changes like env, lang updates.

> <span style="color:#228BE6"> NOTE: Keep these commit tags in your commit message and don't mispell. </span>
