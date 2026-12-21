# ConfigAuto

A car configurator that car companies run themselves. In the admin panel they add a brand and its cars, choose what customers can change (colour, wheels, interior, extras) and set every price. Customers build their car, see the picture and price change with each choice, and save their configurations to an account.

**Live site:** https://car-configurator-examen.vercel.app

## What it does

**Customers**

- Choose a car and go through one step per option category, with the car picture and total price updating as they choose.
- Register and log in (email and password).
- Save a configuration with a name, then find it under **Account → Saved configurations** to change or delete it. Visitors who are not logged in can press Save too: their choices are kept while they log in.

**Admins** (`/admin`)

- Add and change brands: name, logo and colours. The colours are checked for contrast when saved.
- Add and change cars: name, price, specs and pictures.
- Add option categories (one choice or several) and options with price, colour sample and a picture drawn on top of the car.
- Show or hide brands and cars. Customers see every change straight away.

## Tech stack

Next.js 16 (App Router, Server Components and Server Actions), React 19, TypeScript, Tailwind CSS 4, MongoDB Atlas with Zod, Better Auth, Zustand and Vercel Blob, hosted on Vercel. The reasons are in [docs/adr/001-tech-stack.md](docs/adr/001-tech-stack.md) and the data model in [docs/database-plan.md](docs/database-plan.md).

## Run it locally

Needs Node.js 24 and a MongoDB database (a free Atlas M0 cluster works).

1. Install: `npm ci`
2. Copy `.env.example` to `.env.local` and fill in the values:

   | Variable                                      | What it is                                                           |
   | --------------------------------------------- | -------------------------------------------------------------------- |
   | `MONGODB_URI`                                 | Connection string of the database                                    |
   | `MONGODB_DB`                                  | Database name. Use a separate one for local testing                  |
   | `BETTER_AUTH_SECRET`                          | Random secret for the login cookies: `npx @better-auth/cli secret`   |
   | `BETTER_AUTH_URL`                             | Address the app runs on, `http://localhost:3000` locally             |
   | `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` | The test admin account                                               |
   | `BLOB_READ_WRITE_TOKEN`                       | Vercel Blob token, only needed to upload pictures in the admin panel |

3. Fill the database and create the admin: `npm run seed`, then `npm run admin:create`
4. Start: `npm run dev` and open http://localhost:3000

Setting up Atlas, Blob and the database tests step by step: [CONTRIBUTING.md](CONTRIBUTING.md).

## Scripts

| Command                                | Does                                                            |
| -------------------------------------- | --------------------------------------------------------------- |
| `npm run dev`                          | Development server                                              |
| `npm run build`, `npm start`           | Production build and server (the build needs a seeded database) |
| `npm run lint`, `npm run format:check` | ESLint (with accessibility rules) and Prettier                  |
| `npm run typecheck`                    | TypeScript                                                      |
| `npm test`                             | Vitest. Database tests run only when `MONGODB_TEST_URI` is set  |
| `npm run seed`                         | Indexes and the catalogue from `scripts/seed/data/`             |
| `npm run admin:create`                 | Creates the admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD`       |
| `npm run db:check`                     | Checks the database connection                                  |

GitHub Actions runs lint, formatting, type check, tests and build on every pull request. Vercel deploys a preview for each pull request and the live site from `main`.

## Logging in for testing

- **Customer:** register on the site, or use the test customer account.
- **Admin:** use the test admin account, then click **Admin** in the header. Locally, the admin is the one `npm run admin:create` makes from `.env.local`.

The login details for the test accounts on the live site are handed in with the submission, not kept in this repository.

## Course requirements (G and VG)

<!-- Paste the G and VG requirements from the course brief here and tick off each one with where it is met. -->

- [ ] _List the requirements from the course brief._
