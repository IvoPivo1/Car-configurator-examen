# Database plan

- **Issue:** #15
- **Database:** MongoDB Atlas, official `mongodb` driver, Zod for validation (see [ADR 001](adr/001-tech-stack.md))

## Overview

| Collection       | Owner       | What it holds                                                  |
| ---------------- | ----------- | -------------------------------------------------------------- |
| `brands`         | App         | Brand name, logo and theme colours                             |
| `models`         | App         | Cars, base price, specs, images, option categories and options |
| `configurations` | App         | Configurations saved by users                                  |
| `user`           | Better Auth | Accounts, with an extra `role` field (`user` / `admin`)        |
| `session`        | Better Auth | Login sessions                                                 |
| `account`        | Better Auth | Password hashes and provider links                             |
| `verification`   | Better Auth | Verification tokens                                            |
| `rateLimit`      | Better Auth | Counts recent login and register attempts to block guessing    |

The Better Auth collections are created and managed by `@better-auth/mongo-adapter`. `rateLimit` is stored in the database because on Vercel each request can run on a different server, so counting in memory would not work. The app only adds the `role` field to `user` and reads `user._id` when saving configurations.

## Diagram

```mermaid
erDiagram
  BRAND ||--o{ MODEL : has
  MODEL ||--|{ OPTION_CATEGORY : "embeds"
  OPTION_CATEGORY ||--|{ OPTION : "embeds"
  USER ||--o{ CONFIGURATION : saves
  MODEL ||--o{ CONFIGURATION : "is configured in"
  USER ||--o{ SESSION : has

  BRAND {
    ObjectId _id
    string slug UK
    string name
    object logo "src, alt"
    object theme "hex colours"
    bool published
  }
  MODEL {
    ObjectId _id
    ObjectId brandId FK
    string slug "unique per brand"
    string name
    int basePrice "NOK"
    object specs
    object images "main, exterior, interior"
    bool published
  }
  OPTION_CATEGORY {
    ObjectId _id
    string name
    string selection "single or multiple"
    bool required
    int order
    string view "exterior, interior or none"
  }
  OPTION {
    ObjectId _id
    string name
    int price "NOK"
    object image "src, alt"
    string layer "image layer, optional"
    bool isDefault
    int order
  }
  CONFIGURATION {
    ObjectId _id
    string userId FK
    ObjectId modelId FK
    string name
    array selections
    int totalPrice "NOK, at save time"
    date createdAt
    date updatedAt
  }
  USER {
    string _id
    string email UK
    string name
    string role "user or admin"
  }
  SESSION {
    string _id
    string userId FK
    date expiresAt
  }
```

## Collections

All prices are whole numbers in NOK (no øre), matching `formatPrice` in `src/lib/format-price.ts`. All documents get `createdAt` and `updatedAt`.

### `brands`

```ts
{
  _id: ObjectId,
  slug: "nordvik",                 // unique, used in URLs
  name: "Nordvik",
  logo: { src: "/brands/nordvik/logo.svg", alt: "Nordvik logo" },
  theme: {
    primary: "#1F3A5F",            // buttons, active states
    onPrimary: "#FFFFFF",          // text on primary, must reach 4.5:1
    accent: "#E0A526",
    onAccent: "#111111",
    background: "#F7F7F5",
    text: "#1A1A1A"                // must reach 4.5:1 on background
  },
  published: true,                 // hidden from users while false
  createdAt: Date,
  updatedAt: Date
}
```

- The theme keys are turned into CSS variables (`--brand-primary` and so on), so no brand is hardcoded in the UI (#36). Rename the keys to match the token names in the Figma design system if they differ.
- Zod checks that every colour is a 6-digit hex value, and the admin form checks contrast for each text/background pair before saving.

### `models`

```ts
{
  _id: ObjectId,
  brandId: ObjectId,               // -> brands._id
  slug: "fjord-e",                 // unique per brand
  name: "Fjord E",
  basePrice: 459900,
  specs: { range: "520 km", power: "250 kW", seats: 5 },
  images: {
    main: { src: "/cars/fjord-e/main.webp", alt: "Fjord E seen from the front left" },
    exterior: "/cars/fjord-e/exterior/base.webp",
    interior: "/cars/fjord-e/interior/base.webp"
  },
  optionCategories: [
    {
      _id: ObjectId,
      name: "Paint",
      selection: "single",         // "single" = radio group, "multiple" = checkboxes
      required: true,              // a single-choice category must have one option chosen
      order: 1,
      view: "exterior",            // which image view to show while this step is open
      options: [
        {
          _id: ObjectId,
          name: "Glacier White",
          price: 0,
          image: { src: "/cars/fjord-e/swatches/glacier-white.webp", alt: "" }, // decorative, name is the label
          layer: "/cars/fjord-e/exterior/paint-glacier-white.webp",
          isDefault: true,
          order: 1
        }
      ]
    }
  ],
  published: true,
  createdAt: Date,
  updatedAt: Date
}
```

**Why categories and options are embedded in the model:** the configurator needs the whole car in one read, categories are always used together with their car, and one car has at most a few dozen options, far below MongoDB's document limit. Admin edits use `$push`, `$pull` and `$set` with `arrayFilters` on the embedded `_id`s (#62, #63). Each category and option keeps its own `_id`, so saved configurations can point at them even after they are renamed or reordered.

**Images:** following ADR 001, the car picture is built from layers. `images.exterior` / `images.interior` are the base pictures, and each option with a `layer` is drawn on top in category order (#34). Swatch images are uploaded through the admin panel (#64).

**Rules enforced in Zod and server code** (MongoDB has no foreign keys):

- `brandId` must point to an existing brand.
- A `single` + `required` category has exactly one option with `isDefault: true`. A `multiple` category may have none.
- Option names are unique within a category.
- Prices and `order` are whole numbers ≥ 0.

### `configurations`

```ts
{
  _id: ObjectId,
  userId: "…",                     // -> user._id (Better Auth)
  modelId: ObjectId,               // -> models._id
  name: "My winter setup",
  selections: [
    { categoryId: ObjectId, optionIds: [ObjectId] }  // one entry per category
  ],
  totalPrice: 487400,              // price when it was saved
  createdAt: Date,
  updatedAt: Date
}
```

- Only ids are stored, not option names or prices, so admin changes show up in saved configurations (#65). The price is always recalculated from the model when a configuration is opened. `totalPrice` is kept so the user can be told if the price changed since they saved.
- If an option has been deleted since saving, the configurator falls back to the category default and tells the user.
- Every read, update and delete filters on `userId` from the session, never from the request, so users can only see and change their own configurations (#40, #43–#45).
- The functions are in `src/lib/db/configurations.ts`; app code uses the wrappers in `src/server/configurations.ts` (`listMine`, `getMine`, `createMine`, `updateMine`, `deleteMine`), which read the user from the session (#41). Another user's configuration is reported as not found, not forbidden.
- `selections` gets one entry per category the customer sees, in the car's order, so choosing "None" in an optional category is saved too.

### `user` (Better Auth)

Better Auth owns this collection. The app adds one field through `user.additionalFields` in the Better Auth config:

```ts
role: { type: "string", defaultValue: "user", input: false }  // "user" | "admin"
```

`input: false` means the field cannot be set from the register form, so nobody can sign themselves up as admin. Admins are made with `npm run admin:create` (see CONTRIBUTING.md). The config is in `src/lib/auth/options.ts`.

## Validation in code

The Zod schemas live in `src/lib/validation/catalog.ts`, and the TypeScript types are inferred from them. There are two kinds:

- **Input schemas** (`brandInputSchema`, `modelInputSchema`) for data written by hand in the seed files and the admin forms. They have no `_id`s or timestamps.
- **Document schemas** (`brandSchema`, `modelSchema`, `configurationSchema`) for what is stored, with `ObjectId`s and dates.

A few small fields were added while writing the schemas (#20). All of them are optional or have defaults:

| Field               | Why                                                                     |
| ------------------- | ----------------------------------------------------------------------- |
| `brand.description` | The short text on the brand selection cards                             |
| `model.tagline`     | "SUV · Electric" under the model name                                   |
| `model.specs`       | Fixed keys: `bodyType`, `range`, `acceleration`, `power`, `seats`       |
| `option.detail`     | The second line in the option list, for example "Metallic"              |
| `option.colour`     | Hex swatch colour for paint and interior options, set in the admin form |
| `category.view`     | Defaults to `"none"`                                                    |

Typed collection accessors are in `src/lib/db/collections.ts` (`getCollections()` in app code).

## Indexes

Created by `npm run db:indexes` (`src/lib/db/indexes.ts`). The seed script runs it too:

| Collection       | Index                            | Why                                     |
| ---------------- | -------------------------------- | --------------------------------------- |
| `brands`         | `{ slug: 1 }` unique             | Brand page lookup, no duplicate slugs   |
| `models`         | `{ brandId: 1, slug: 1 }` unique | Model page lookup, list models of brand |
| `configurations` | `{ userId: 1, updatedAt: -1 }`   | "My configurations", newest first       |

Better Auth creates the indexes for its own collections.

## Queries by page

| Page / action      | Query                                                                                                                             |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Brand selection    | `brands.find({ published: true })`                                                                                                |
| Model selection    | `brands.findOne({ slug })`, then `models.find({ brandId, published: true })` with a projection that leaves out `optionCategories` |
| Configurator       | `models.findOne({ brandId, slug, published: true })`                                                                              |
| Save configuration | `configurations.insertOne(...)` after validating selections against the model                                                     |
| My configurations  | `configurations.find({ userId }).sort({ updatedAt: -1 })`                                                                         |
| Edit / delete      | `configurations.updateOne / deleteOne({ _id, userId })`                                                                           |
| Admin deletes      | `models.findOneAndDelete({ brandId, slug })`; for a brand `models.deleteMany({ brandId })`, then `brands.deleteOne({ _id })`      |
| Admin overview     | `brands.find()` and `models.find()` including unpublished                                                                         |

The pages never query the database directly. They call the functions in `src/server/catalog.ts`, which turn the documents into plain objects with string ids (`src/lib/catalog-mapping.ts`), so no `ObjectId` or date reaches the browser.

## Caching

The catalogue (brands, models and options) changes only when an admin edits it, so every catalogue read uses `"use cache"` with `cacheLife("hours")` and the tag `catalog`:

- The pages are built ahead of time from the database and refreshed in the background at most once an hour.
- When the admin panel saves a change (#62–#64, #67), it calls `updateTag("catalog")`, so customers see the change straight away.
- Saved configurations belong to one user and are never cached.
