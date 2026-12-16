# ADR 001: Tech stack

- **Status:** Accepted
- **Date:** 2026-12-07
- **Issue:** #2

## Context

ConfigAuto is a car configurator built by one developer over 6 weeks. Users pick a brand and model, choose colours, wheels, interior and equipment, see the price update live and can save configurations to an account. It has to be fast, accessible, secure and deployable to Vercel, and no car brand can be hardcoded in the UI.

## Decision

| Concern       | Choice                                                                                                                                                                    | Why                                                                                                                                                                                                                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework     | **Next.js 16 (App Router) + React 19 + TypeScript (strict)**                                                                                                              | UI and server code live in one codebase, and Next.js is first-class on Vercel. Server Components fetch catalog data on the server, which means less client JS and a better LCP. `next/image` provides WebP/AVIF, responsive sizes and lazy loading. Plain React + Vite would need a separate API and image pipeline. |
| Server logic  | **Server Actions for mutations; Route Handlers only where an HTTP endpoint is needed** (the auth handler)                                                                 | There is no separate backend to deploy because everything runs as Vercel Functions. Every action re-validates its input and re-checks the session.                                                                                                                                                                   |
| Database      | **MongoDB Atlas (M0 free tier) with the official `mongodb` driver + Zod schemas**                                                                                         | The catalog is hierarchical (brand → model → option groups), which suits documents. The native driver avoids an extra ODM and is the same client Better Auth uses. Zod provides runtime validation and TS types from one source.                                                                                     |
| Auth          | **Better Auth (email + password) with `@better-auth/mongo-adapter`**                                                                                                      | Passwords are hashed with scrypt. Sessions are stored in the database and sent in **HttpOnly, Secure, SameSite=Lax cookies**. Rate limiting and origin/CSRF checks are built in. No tokens are stored in localStorage.                                                                                               |
| Client state  | **Zustand** (one small configurator store)                                                                                                                                | Configurator state is local to one page. Zustand is about 1 kB with no boilerplate, while Redux Toolkit would be overkill. Mirroring selections to URL params is optional.                                                                                                                                           |
| Styling       | **Tailwind CSS v4 + CSS custom properties for brand tokens**                                                                                                              | Tailwind is fast for one developer. Brand colours come from the database as CSS variables, so no brand is hardcoded.                                                                                                                                                                                                 |
| UI primitives | **Native HTML first** (`<fieldset>`/radio groups, `<dialog>`); add Radix primitives only if a widget needs them                                                           | This keeps dependencies few, and native elements are accessible by default.                                                                                                                                                                                                                                          |
| Images        | **Pre-rendered layered WebP** per model (body colour layer + wheel layer + interior views) served via `next/image` from `/public`; move to Vercel Blob only if size grows | Layers avoid one full render for every combination of colours and wheels.                                                                                                                                                                                                                                            |
| Testing       | **Vitest** (price logic, authorization), **eslint-plugin-jsx-a11y**, Lighthouse, WAVE, manual NVDA/VoiceOver; Playwright + axe optional                                   | Tests go where bugs are costly: prices and data access.                                                                                                                                                                                                                                                              |
| CI/CD         | **GitHub Actions** (lint, typecheck, test, build) + **Vercel Git integration** (a preview per PR, production on `main`)                                                   |                                                                                                                                                                                                                                                                                                                      |
| Hosting       | **Vercel (Hobby)** + **Atlas in an EU region** close to the Vercel function region                                                                                        |                                                                                                                                                                                                                                                                                                                      |

### Open choices resolved

- **Tailwind CSS vs CSS Modules → Tailwind CSS v4.** It is quicker to build with, and brand theming works through CSS variables either way.
- **Native driver vs Mongoose → native `mongodb` driver + Zod.** Better Auth already uses this client, and Zod covers the validation Mongoose would add.

## Verified versions

Checked against the npm registry on 2026-12-07:

| Package                      | Latest | Notes                                                                                     |
| ---------------------------- | ------ | ----------------------------------------------------------------------------------------- |
| `next`                       | 16.5.1 | Requires Node ≥ 20.9; use Node 22 LTS on Vercel                                           |
| `react` / `react-dom`        | 19.3.1 | Next 16 peer range `^19.0.0`                                                              |
| `typescript`                 | 7.0.2  | Use the version `create-next-app` installs; upgrade only once Next.js tooling supports it |
| `better-auth`                | 1.7.30 |                                                                                           |
| `@better-auth/mongo-adapter` | 1.7.30 | Peer `mongodb ^6 \|\| ^7`                                                                 |
| `mongodb`                    | 7.10.0 | Compatible with the adapter above                                                         |
| `zod`                        | 4.6.7  |                                                                                           |
| `zustand`                    | 5.1.0  |                                                                                           |
| `tailwindcss`                | 4.3.5  |                                                                                           |
| `vitest`                     | 5.1.2  |                                                                                           |
| `eslint-plugin-jsx-a11y`     | 6.10.2 |                                                                                           |
| `@playwright/test`           | 1.65.2 | Optional                                                                                  |

Vercel compatibility:

- Next.js, Server Actions and Route Handlers run natively on Vercel Functions.
- Better Auth and the MongoDB driver need the Node.js runtime, not Edge.
- Node.js is the default runtime. With Cache Components the `runtime` export is not allowed, so it is left out (checked against the Next.js 16.5 docs).

## Consequences

- One deployable app keeps setup and CI simple.
- MongoDB has no foreign keys, so integrity rules (for example, that an option belongs to a model) are enforced in Zod schemas and server code.
- The app is tied to the Node.js runtime because of the database driver and auth, so Edge Middleware can only do cookie-presence checks, not full session validation.
- Image assets must be produced per model as layers before the configurator UI can show them.

## Alternatives considered

- **Plain React + Vite + Express:** needs two deployments and its own image pipeline.
- **Mongoose:** acceptable, but it duplicates what Zod already does.
- **Hand-rolled auth (argon2 + iron-session):** more security risk for a 6-week project.
- **Redux Toolkit:** too heavy for state that belongs to one page.
- **CSS Modules:** fine, but slower to build with than Tailwind.
