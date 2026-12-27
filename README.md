# ConfigAuto

A car configurator that car companies run themselves. In the admin panel they add a brand and its cars, choose what customers can change (colour, wheels, interior, extras) and set every price. Customers build their car, see the picture and price change with each choice, and save their configurations to an account.

**Live site:** https://car-configurator-examen.vercel.app

## What it does

**Customers**

- Try the colour and the interior right on the home page, with the price. The choices follow along to the configurator.
- Choose a car and go through one step per option category, with the car picture and total price updating as they choose.
- Register and log in (email and password).
- Save a configuration with a name, then find it under **Saved configurations** in the header to change or delete it. Visitors who are not logged in can press Save too: their choices are kept while they log in, and the login page shows the car.

**Admins** (`/admin`)

- Add and change brands: name, logo and colours. The colours are checked for contrast when saved.
- Add and change cars: name, price, specs and pictures. A name and a price are enough to start; the car stays hidden until its pictures are there.
- Tick ready-made categories (colour, wheels, interior and more) or write your own, and add options with a name and a price straight in the list. Options can also have a colour sample and a picture drawn on top of the car.
- Copy categories, options and prices from another car, and change all prices of a car with one save.
- Try a hidden car as a customer would, with a list of what is left to do, then show it. Customers see every change straight away.
- Hide or delete a car or a brand. Deleting asks once more, and takes the options, the uploaded pictures and a brand's cars with it.

## Tech stack and why

| Part      | Choice                                         | Why                                                                                                                                                 |
| --------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framework | Next.js 16 (App Router), React 19, TypeScript  | Pages and server code in one project. Pages are built on the server, so little JavaScript is sent. React with Vite would need a separate API.       |
| Database  | MongoDB Atlas with the official driver and Zod | A car with its categories and options fits in one document, so the configurator needs one read. Zod checks the data and gives the TypeScript types. |
| Login     | Better Auth                                    | Hashed passwords, sessions in the database and HttpOnly cookies, instead of writing our own security code.                                          |
| State     | Zustand                                        | Shared state for the configurator with very little code. Redux Toolkit would be more than this needs.                                               |
| Styling   | Tailwind CSS 4 and CSS variables               | Quick to work with, and each brand's colours come from the database as variables.                                                                   |
| Pictures  | `next/image` and Vercel Blob                   | Right size and format for each screen. Blob stores what the admin uploads.                                                                          |
| Hosting   | Vercel and GitHub Actions                      | Every merge to `main` is published automatically.                                                                                                   |

More detail and the alternatives: [docs/adr/001-tech-stack.md](docs/adr/001-tech-stack.md). Data model: [docs/database-plan.md](docs/database-plan.md).

## How it works

- **Choices and price.** A Zustand store holds the chosen options (`src/features/configurator/store.ts`). The picture, price bar and summary all read from it, so they change together. The price comes from one function, `calculatePrice`, used in both the browser and the server.
- **Car picture.** The car is a base picture with see-through layers on top, one for each chosen colour, wheel or interior. That way every combination works without its own picture. A layer starts loading when the option is pointed at or focused.
- **Saving (CRUD).** Server Actions create, change and delete configurations. The server takes the user from the session, works out the price itself and filters every query on the user's id, so nobody can reach someone else's cars (`src/lib/db/configurations.ts`).
- **Save before login.** Visitors can press Save without an account. Their choices are kept in the browser while they log in or register, and are then restored.
- **Admin.** Users have a role that can't be set when registering. Every admin page and admin action checks it on the server. Uploaded pictures are checked by content and size.
- **Speed.** The catalogue is cached and the public pages are built ahead of time. When an admin saves, the cache is cleared, so customers see the change straight away.
- **Accessibility.** Native radio buttons, checkboxes and dialogs, a skip link, focus that follows the steps, price changes announced to screen readers, and animations that respect reduced motion.

## Run it locally

Needs Node.js 24 and a MongoDB database (a free Atlas M0 cluster works). A MongoDB on your own computer must run as a replica set, otherwise accounts can't be created.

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

Ticked items are done. The others say what is left.

### G

- [x] Target audience analysis: [desk research](docs/research/target-audience.md), [competitor analysis](docs/research/competitors.md), [personas](docs/research/personas.md), [user stories](docs/research/user-stories.md) and [feedback from ten people](docs/research/feedback.md). No formal survey or interviews were done.
- [x] Project management tool with a backlog: GitHub Projects and [issues](https://github.com/IvoPivo1/Car-configurator-examen/issues)
- [x] Wireframes and clickable prototype in Figma, for desktop and mobile (#9, #11, #12)
- [x] Design checked for accessibility (#13)
- [x] Modern JavaScript framework: Next.js and React
- [x] Database: MongoDB
- [x] State handling and dynamic components
- [x] Semantic HTML and WCAG 2.1: see [docs/testing.md](docs/testing.md)
- [x] Responsive on mobile and desktop: tested from 320 to 1920 px
- [x] README
- [x] Git and a repository on GitHub
- [ ] Final report
- [x] Published: https://car-configurator-examen.vercel.app
- [x] No crashes or dead ends: the whole flow is tested, with pages for errors and missing pages

### VG

- [x] Interactive prototype that closely matches the finished app: made in Figma for desktop and mobile, with screens taken from the finished app
- [x] State management library: Zustand
- [ ] WCAG 2.1 A and AA without exceptions: 0 axe violations in four browsers, and no errors or alerts in WAVE on the [five pages tested so far](docs/testing.md#wave). WAVE on the other pages and a test with a real screen reader are left.
- [x] Optimised: Lighthouse performance 99–100 on the live site, see [docs/testing.md](docs/testing.md)
- [x] CRUD with safe handling of user data
- [x] Secure login that protects the data
- [x] Fully responsive
- [x] README that explains technical choices and how features work
- [x] Feature branches, pull requests and clear commit messages
- [x] Automatic build and deploy
- [ ] Final report with deeper analysis
- [ ] Tested on several devices and browsers: Chrome, Edge, Firefox and WebKit (Safari's engine) done. Real phones are left.
