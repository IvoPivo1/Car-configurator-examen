# Contributing to ConfigAuto

## Workflow

1. Pick an issue from the **Ready** column on the project board and move it to **In progress**.
2. Create a branch from `main` (see naming below).
3. Commit in small steps using the commit message format below.
4. Push the branch and open a pull request that links the issue (`Closes #12`).
5. Move the issue to **In review**, check the Definition of Done, then merge.
6. The issue closes automatically and moves to **Done**.

## Project board

| Status      | Meaning                                     |
| ----------- | ------------------------------------------- |
| Backlog     | Planned, not ready to start yet             |
| Ready       | Dependencies are done and it can be started |
| In progress | Being worked on now                         |
| In review   | Pull request is open                        |
| Done        | Merged and closed                           |

Issues are also organised by:

- **Milestone**: which week the issue is planned for (Week 1–6).
- **Phase label**: `phase 1: research & planning` to `phase 6: quality & delivery`.
- **Priority label**: `priority: high`, `priority: medium`, `priority: low`.
- **Area labels**: `frontend`, `backend`, `database`, `authentication`, `design`, `accessibility`, `testing`, `deployment`, `documentation`, `research`, `brand-system`.

## Branch names

```
feature/<issue-number>-short-name   new functionality
fix/<issue-number>-short-name       bug fixes
docs/<issue-number>-short-name      documentation only
chore/<issue-number>-short-name     setup, config, dependencies
```

Examples: `feature/28-brand-selection-page`, `chore/17-install-nextjs`.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>: <short description in present tense>
```

| Type       | Use for                                         |
| ---------- | ----------------------------------------------- |
| `feat`     | New feature                                     |
| `fix`      | Bug fix                                         |
| `docs`     | Documentation                                   |
| `style`    | Formatting, no code change                      |
| `refactor` | Code change that is neither a fix nor a feature |
| `test`     | Adding or updating tests                        |
| `chore`    | Setup, config, dependencies                     |

Examples:

```
feat: add exterior colour selector
fix: correct price when removing equipment
chore: install Next.js with TypeScript
```

## Definition of Done

An issue is done when:

- [ ] All tasks and "Done when" points in the issue are checked
- [ ] The code is merged to `main` through a pull request
- [ ] CI passes (lint, type check, tests, build)
- [ ] The Vercel preview works
- [ ] It works on mobile and desktop
- [ ] It works with a keyboard and has visible focus
- [ ] There are no console errors
- [ ] Documentation is updated if needed

## Continuous integration

Every pull request and every push to `main` runs [`.github/workflows/ci.yml`](.github/workflows/ci.yml) on GitHub Actions:

1. `npm ci`
2. `npm run lint`
3. `npm run format:check`
4. `npm run typecheck`
5. `npm test`
6. `npm run build`

The workflow uses dummy environment variables, so it never needs real secrets. Run the same commands locally before you push.

To make CI required, go to **Settings → Branches → Add branch protection rule** for `main`, turn on **Require status checks to pass before merging**, and select **Lint, typecheck, test, build**.

## Folder structure

```
src/
  app/                      routes, layouts and pages (Next.js App Router)
  components/               shared UI components
  features/configurator/    configurator UI, store and logic
  lib/
    db/                     MongoDB client and collections
    auth/                   Better Auth setup, form rules and roles
    pricing/                price calculation
    validation/             Zod schemas
  server/                   data access and Server Actions (server-only)
scripts/                    seed and maintenance scripts
docs/                       ADRs and project documentation
```

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values. Only `.env.example` is committed.

- `BETTER_AUTH_SECRET` signs the login cookies. Generate a random one with `npx @better-auth/cli secret` (at least 32 characters). Use a different secret for each environment.
- `BETTER_AUTH_URL` is the address the app runs on, for example `http://localhost:3000`. Login requests from other addresses are refused. Open the app on exactly that address (not `127.0.0.1` or the network address), or login and register fail.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `ADMIN_NAME` are the test admin account. See [Admin account](#admin-account).
- `BLOB_READ_WRITE_TOKEN` lets the admin panel store pictures in Vercel Blob. See [Picture uploads](#picture-uploads).

## Database (MongoDB Atlas)

1. Create a free **M0** cluster in an EU region (for example Frankfurt `eu-central-1`, close to Vercel's `fra1`). `vercel.json` makes the server code run in `fra1`. Without it, Vercel uses Washington, and every database query crosses the Atlantic twice.
2. **Database Access:** add a user with the built-in role **readWrite** on the `configauto` database only. Use a long generated password.
3. **Network Access:** add your own IP for local development. For Vercel, use the Vercel–MongoDB Atlas integration, or allow `0.0.0.0/0` together with the strong password.
4. **Connect → Drivers:** copy the connection string into `MONGODB_URI` in `.env.local` and set `MONGODB_DB=configauto`.
5. Run `npm run db:check`. It connects, pings the database and lists the collections.
6. Run `npm run seed` to create the indexes and fill the database with the two brands.

7. Run `npm run admin:create` to create the test admin account.

### Seed data

The brands, models and options live in `scripts/seed/data/<brand>.json`, one file per brand.

- `npm run seed -- --check` validates the files with the Zod schemas and checks that every image path exists in `public/`. It does not need a database, and the same checks run in `npm test`.
- `npm run seed` does the same checks, then creates the indexes and upserts everything. It is safe to run again: brands are matched by slug, models by brand and slug, and existing categories and options keep their ids (matched by name), so saved configurations keep working.
- The Nordvik Fjord pictures are renders of a 3D model; see [Car renders](#car-renders). The other cars still have simple SVG placeholders.

### Car renders

The Fjord pictures in `public/cars/nordvik/fjord/` are made in Blender with `scripts/render/render-fjord.py`. The 3D model (a Volvo S90 from CGTrader) is not in the repository: its licence lets us publish renders, but not the model itself. `.gitignore` keeps `*.blend`, `*.fbx` and `textures/` out of git.

1. Put `Volvo S90.blend` and its `textures/` folder in the project root, and install Blender 5.
2. Test renders (small, into `render/`): `blender -b "Volvo S90.blend" --python scripts/render/render-fjord.py -- --preview`
3. Final renders (1600×640 WebP, into `public/`): the same command without `--preview`. Add `--only interior,interior-ivory` to render only some pictures.

Every picture uses the same camera, so the layers line up. The base pictures (`exterior.webp`, `interior.webp`) show the default car; the paint layers show the whole car; the wheel and seat layers show only those parts, with the rest cut out. The real car's logos and badges are hidden, so it reads as a Nordvik.

The edges of `exterior.webp` were faded to see-through after rendering, so the shadow does not end in a straight line. Do that again if the picture is rendered again.

The dark banner on the home page (`public/home-banner.webp`) is rendered with `--only home-banner`.

Below it, the home page shows the published car with the most colours that have a picture (`src/lib/showcase-car.ts` and `src/features/configurator/home-build.tsx`):

- The first colour is the one closest to the paint in the banner (`BANNER_PAINT`). Change that value if the banner gets another colour.
- The interior is shown if the car has a single-choice category for the inside with at least two options that have a colour and a picture.
- The price list uses `calculatePrice`, like the configurator. The choices are kept when the visitor goes on to the configurator.

## Header, login pages and black parts

- `.theme-dark` in `globals.css` turns a part of a page black. It only changes the colour variables, so fields, buttons and error messages inside it work as they are.
- The header is black on the home, login and register pages, so it runs into the banner, and white everywhere else (`DARK_PAGES` in `site-header.tsx`).
- The header reads the login state in the browser, so the catalogue pages stay static. On phones every link is behind one **Menu** button.
- `header-menu.tsx` is a button that shows and hides a list of links, not an ARIA `menu`. It closes on Escape, on a press outside it, when focus moves on and after choosing a link.
- When someone presses Save without being logged in, the login and register pages show that car with their choices and the price (`kept-car.tsx`).

- The pages read the cars from the database, so `npm run build` needs a database that has been seeded. CI starts its own empty MongoDB and runs `npm run seed` before the build.

In app code, always use `getDb()` from `src/lib/db/client.ts`. That module is marked `server-only`, so importing it from a Client Component fails the build. It reuses one connection across requests and across hot reloads in development.

## Saved configurations

Users can only reach their own saved configurations. In app code, use the functions in `src/server/configurations.ts`: `listMine()`, `getMine(id)`, `createMine(input)`, `updateMine(id, input)` and `deleteMine(id)`.

- Each function reads the user from the session itself, so a page or Server Action can never pass in another user's id. Visitors who are not logged in are sent to the login page.
- Every query filters on `{ _id, userId }`. Someone else's configuration, or an id that is not a MongoDB id, is reported as not found, the same as one that doesn't exist.
- The browser sends only `name`, `modelId` and `selections` (`src/lib/validation/configuration.ts`). A user id or price in the request is refused. The server works out the price with `calculatePrice` and stores it in `totalPrice`.
- Options that don't fit the car (unknown, two in a single-choice category, nothing in a required one) are refused with `reason: "invalid-selection"`. Hidden or deleted cars give `reason: "not-found"`.

On screen (`src/features/configurations/` and the configurator's summary):

- **Save** on the summary opens a form that asks for a name. The Server Actions in `src/features/configurations/actions.ts` turn the answers above into messages, and also answer with a message when the database is down. After a change they call `revalidatePath("/account", "layout")`, so the account pages show it straight away.
- Visitors who are not logged in can press Save too. Their choices are kept in `sessionStorage` (`kept-choices.ts`), the login page sends them back with `?save=1`, and the configurator restores the choices and opens the form. The configurator page reads the login state in the browser, so it stays static.
- `/account/configurations` lists the configurations with a picture of the car in the chosen colour. A configuration whose car was hidden or deleted can only be deleted.
- `/account/configurations/[id]/edit` opens the configurator with the saved choices, and the summary button updates it. If an option was deleted from the car since, the page says so and the standard choice is shown instead (`hasLostChoices`).
- Deleting asks once more in a dialog. Afterwards focus moves to the page heading and the deletion is announced.

### Database tests

`src/lib/db/configurations.test.ts` runs against a real MongoDB. It creates a database with a random name, fills it with a test car and drops it at the end. It only runs when `MONGODB_TEST_URI` is set, so `npm test` never touches the Atlas database. CI sets it to its own MongoDB service.

To run it locally, start a throwaway MongoDB and point the tests at it:

```bash
docker run -d --rm --name configauto-test-db -p 27017:27017 mongo:8
MONGODB_TEST_URI="mongodb://127.0.0.1:27017" npm test
docker stop configauto-test-db
```

Don't use the Atlas connection string here: the database user can't create or drop other databases.

## Admin account

Only users with the `admin` role can open `/admin`. Nobody can get the role by registering.

- Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env.local`, then run `npm run admin:create`. It creates the account and gives it the admin role. If the email already has an account, it only gives it the role and leaves the password alone, so it is safe to run again.
- Log in at `/login`. The header then shows an **Admin** link.
- Every admin page calls `requireAdmin()` from `src/server/session.ts`. Visitors who are not logged in go to the login page; logged-in users without the role get the 403 page (`src/app/forbidden.tsx`). Admin Server Actions must call `requireAdmin()` too.

### Cars and brands

The admin adds and changes brands (`/admin/brands/new`, `/admin/brands/[brand]`) and cars (`/admin/cars/new`, a car's **Car details**) in the panel; the seed script is only needed for the first data. The Server Actions are `saveBrandAction` and `saveCarAction` in `src/features/admin/actions.ts`, and the form rules are in `src/lib/admin/forms.ts`.

- After a new brand, the admin goes on to its first car, and after a new car to its options. The web address follows the name until it is typed by hand.
- A new car starts hidden and can be saved without pictures. It then gets the neutral drawings in `public/cars/stand-in/`. A car with one of those can't be shown to customers (`src/lib/admin/readiness.ts`). Changing a car keeps its options and the pictures that aren't replaced.
- The web address must be unique (per brand for cars). Saved configurations point to the car's id, so changing the address doesn't break them.
- Brand colours are checked when saving: text on buttons and on the picture background needs 4.5:1, and the button colour needs 3:1 against the white page.
- A save is refused if someone else changed the car or brand since the page was loaded, the same as for options.
- Customers see every change straight away (`updateTag(CATALOG_TAG)`).

### Categories, options and prices

The rules are pure functions in `src/lib/admin/category-edits.ts`, and the Server Actions around them are in `src/features/admin/actions.ts`.

- **Suggestions:** the ready-made categories and options are a list in `src/lib/admin/suggestions.ts`. Change that file to add one. A suggestion fills in the name and colour, never the price.
- **Copying from another car:** pictures stay behind, because they only fit the car they show. If the car already has a category with the same name, only the options it lacks are added, and its own prices stay.
- **Prices:** changed prices in the list are saved together. If one of them can't be saved, none are.
- **Preview** (`/admin/cars/[brand]/[model]/preview`): the real configurator without the save button, only for admins, so it also works for hidden cars. Above it is what is left to do and the button that shows or hides the car.

## Picture uploads

Pictures uploaded in the admin panel are stored in Vercel Blob, because a Vercel server can't keep files of its own.

1. In the Vercel project, open **Storage → Create → Blob** and create a store with **public** access. Connect it to the project; Vercel then adds `BLOB_READ_WRITE_TOKEN` to its environment variables.
2. For local development, copy the token from the store's settings into `.env.local` (or run `vercel env pull .env.local`).

How it works (`src/lib/admin/images.ts` and `src/server/images.ts`):

- Only WebP, PNG and JPG up to 2 MB are accepted. The type is read from the file's first bytes, so a renamed file is refused. Option pictures are drawn on top of the car, and logos sit on the page, so they must be WebP or PNG (see-through).
- The new pictures of one save may be at most 3.5 MB together, because Vercel refuses requests over 4.5 MB. The form says so before sending.
- The admin role is checked before anything is uploaded. If saving fails afterwards, the new file is deleted again.
- After a save, uploaded pictures that no option uses any more (replaced, or their option or category was deleted) are deleted from Blob. Pictures under `public/` are never deleted.
- Option pictures need no description of their own: the car picture's alt text already names the chosen options.
