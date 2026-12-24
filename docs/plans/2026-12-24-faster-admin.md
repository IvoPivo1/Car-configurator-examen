# Faster admin panel Implementation Plan

**Goal:** A company can build its own car in the admin panel in one sitting, without 21 pop-ups.

**Architecture:** New rules are pure functions in `src/lib/admin/`, tested with Vitest. Server Actions in `src/features/admin/actions.ts` load the car, call them through the existing `editCategories`, and save. Client components in `src/features/admin/` call the actions.

**Tech Stack:** Next.js 16.5 (App Router), React 19, MongoDB, Zod 4, Tailwind 4, Vitest.

**Spec:** [docs/plans/2026-12-24-faster-admin-design.md](./2026-12-24-faster-admin-design.md)

## Global Constraints

- No new packages. No change to `src/lib/validation/catalog.ts` (the stored data).
- Every new Server Action calls `requireAdmin()` before it reads or writes anything.
- A suggestion never fills in a price. An empty price is an error.
- Pictures (`layer`, `image`) are never copied between cars.
- A car with a stand-in drawing can't be published, checked on the server.
- WCAG 2.1 AA, keyboard use, no sideways scrolling from 320 px.

## Review Focus

- The company calls its category "Paint" or "Rims": "Colour" and "Wheels" must not be suggested again (Task 1).
- Suggestions were added first and the same category is then copied: the options land in the empty category instead of an error (Task 2).
- A copied default must not replace or add to what customers get from the start in a category that already has options (Task 2).
- A price is changed in the list, but the option was deleted or its price changed elsewhere: no wrong price is saved (Tasks 2 and 5).
- A brand or car called "Škoda" or "Citroën ë-C4": the suggested web address is valid (Task 3).

---

### Task 1: Suggested categories and options

**Files:** Create `src/lib/admin/suggestions.ts`, `src/lib/admin/suggestions.test.ts`

**Interfaces, produces:**

- `type CategorySuggestion = Pick<OptionCategory, "name" | "selection" | "required" | "view"> & { aliases?: string[]; starter?: boolean; options: { name: string; colour?: string }[] }`
- `categorySuggestions: CategorySuggestion[]`, in configurator order: Motor and battery, Colour, Wheels, Roof, Lights, Interior, Seats, Decor, Driver assistance, Charging, Packages, Extras
- `findSuggestion(name: string): CategorySuggestion | undefined`, by name or alias, ignoring case
- `unusedCategorySuggestions(categories: { name: string }[]): CategorySuggestion[]`
- `unusedOptionSuggestions(category: { name: string; options: { name: string }[] }): CategorySuggestion["options"]`

- [x] Tests: names and aliases are unique; every suggestion passes `optionCategoryInputSchema` as an empty category; starters are Colour, Wheels, Interior, Extras; no suggestion has a price; "paint" finds Colour; a car with "Rims" is not offered Wheels; an option already in the category is not offered.
- [x] Run `npx vitest run src/lib/admin/suggestions.test.ts`: fails, then passes after writing the file. Commit.

### Task 2: Edits for many categories, options and prices

**Files:** Modify `src/lib/admin/category-edits.ts` and its test

**Interfaces, produces** (all return `EditResult`):

- `addSuggestedCategories(categories: OptionCategory[], names: string[])`: adds them last, in suggestion order, without options. Skips ones the car already has. Unknown names fail.
- `copyCategories(categories: OptionCategory[], source: OptionCategory[], categoryIds: string[])`: new `_id`s, no pictures, merges into a category with the same name.
- `savePrices(categories: OptionCategory[], prices: Record<string, number>)`: keyed by option id. Fails without changing anything if an option no longer exists.

- [x] Tests for each rule above, plus: copying keeps price, detail, colour and the default; copying into a category with options keeps its default and its existing prices; `source` is not changed; an empty list of names or ids fails with "Choose at least one category".
- [x] Fail, implement, pass, commit.

### Task 3: Web address, stand-in pictures and "what is missing"

**Files:** Create `src/lib/admin/slug.ts`, `src/lib/admin/readiness.ts` and tests, `public/cars/stand-in/exterior.svg`, `public/cars/stand-in/interior.svg` (600×240 viewBox). Modify `src/lib/admin/forms.ts` and test.

**Interfaces, produces:**

- `slugify(name: string): string`: "Fjord GT" → `fjord-gt`, "Škoda" → `skoda`, "Blå Ærlig Øy" → `bla-aerlig-oy`, at most 60 characters, never ends in a dash, `""` when nothing is left
- `STAND_IN: { exterior: string; interior: string; main: string }`, `isStandIn(src: string): boolean`
- `missingPictures(images: Model["images"]): ("exterior" | "interior" | "main")[]`
- `type Missing = { text: string; page: "options" | "details" | "brand"; required: boolean }`
- `whatIsMissing(brand: { name: string; published: boolean }, car: AdminCar): Missing[]`: stand-in pictures (required), no options at all, categories without options, options without a picture in a category with a view when the category has at least one, price 0, hidden brand
- `carFormSchema.mainAlt` may be empty; the action requires it when the car has its own list picture
- `pricesFormSchema`: `Record<option id, price>` from text values
- `copyFormSchema`: `{ brand, model, categoryIds }`

- [x] Tests for each rule, fail, implement, pass, commit.

### Task 4: Server Actions

**Files:** Modify `src/features/admin/actions.ts`

**Interfaces, produces:**

- `addCategoriesAction(ref: CarRef, previous, formData)`: reads `formData.getAll("category")`
- `copyCategoriesAction(ref: CarRef, previous, formData)`: reads `car` ("brand/model") and `getAll("category")`
- `savePricesAction(ref: CarRef, prices: Record<string, string>): Promise<ActionState>`: errors keyed by option id
- `setCarPublishedAction(ref: CarRef, published: boolean): Promise<ActionState>`
- `saveCarAction` uses `STAND_IN` for missing pictures of a new car, and refuses `published` while one is left
- `saveBrandAction` sends a new brand to `/admin/cars/new?brand=<slug>`

- [x] Implement, `npm run typecheck`, commit. Proven in Task 7 against a real database, also as an ordinary user and logged out.

### Task 5: Options page

**Files:** Create `src/features/admin/add-categories.tsx`, `quick-option.tsx`, `copy-dialog.tsx`, `price-editor.tsx`. Modify `category-section.tsx`, `category-dialog.tsx`, `option-dialog.tsx`, `src/app/admin/cars/[brand]/[model]/page.tsx`

- [x] `AddCategories`: checkboxes that look like chips, a button that counts ("Add 4 categories"), "Write your own", "Copy from another car". Announces what was added.
- [x] `QuickOption`: suggestions, name, price, colour sample where the category uses colours. After adding, the fields are empty, focus is on the name, and the addition is announced.
- [x] `PriceEditor` holds changed prices as `{ value, from }`, so a change is dropped when the option is gone or its saved price is no longer `from`. A bar with "Save prices" and "Undo" shows while something is changed. The browser asks before leaving with unsaved prices.
- [x] `CopyDialog`: car list, then its categories, all ticked.
- [x] Lint, typecheck, commit.

### Task 6: Preview and smoother start

**Files:** Create `src/app/admin/cars/[brand]/[model]/preview/page.tsx`, `src/features/admin/publish-button.tsx`, `src/features/admin/name-and-address.tsx`. Modify `car-header.tsx`, `car-form.tsx`, `brand-form.tsx`, `image-field.tsx`, `src/app/admin/page.tsx`, `src/app/admin/cars/new/page.tsx`, `src/features/configurator/configurator.tsx`, `summary.tsx`

- [x] Preview tab: what is missing, show or hide button, and the configurator with `preview`, which has no save button.
- [x] `NameAndAddress`: the address follows the name until it is typed by hand, only for new brands and cars.
- [x] Pictures are optional in the car form. "Add car" per brand on the overview. Fix the "0–100 km/h" label.
- [x] Lint, typecheck, commit.

### Task 7: Test everything in a browser and update the documents

- [x] Production build with a local database. Walk through: new brand → first car without pictures → suggested categories → quick options → prices → copy → preview → refuse to show → pictures → show → customer page.
- [x] axe-core on the new screens at 375 and 1440 px: 0 violations. No sideways scrolling at 320 px. Keyboard only. No console errors.
- [x] The four new actions sent as an ordinary user and logged out: refused, nothing changed.
- [x] Update `README.md`, `CONTRIBUTING.md` and `docs/testing.md`. Lint, format, typecheck, all tests including the database tests, build. Commit and push.
