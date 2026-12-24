# Faster admin panel: design

Decided on 24 December 2026, with one shared admin login.

## Why

A car company that tries ConfigAuto should go from nothing to its own working car in one sitting, without help. Today a car like the Fjord takes 21 pop-ups (4 categories, 17 options), nothing can be reused between cars, and a hidden car can't be checked before customers see it.

## What we build

1. **Suggested categories.** A list of ready-made categories (Colour, Wheels, Interior and so on) to tick and add together. Each has sensible rules: one or several, required or not, outside or inside picture. On a car with no categories, Colour, Wheels, Interior and Extras are ticked from the start. Suggestions the car already has are not shown. "Write your own" opens the existing form.
2. **Quick options.** Every category has a row for name and price, and suggestions that fill in the name and colour sample. A suggestion never fills in a price, and an empty price is an error, so nothing becomes free by mistake.
3. **Copy from another car.** Choose a car and which of its categories to copy. Names, descriptions, prices, rules and colour samples come along. Pictures don't, because they only fit one car. If the car already has a category with that name, only the options it lacks are added.
4. **Prices in the list.** Every price can be changed in the list, with one save for all of them.
5. **Private preview.** Admins can try a hidden car as customers would see it, with a list of what is missing and a button to show or hide the car.
6. **Smoother start.** A new brand leads to its first car with the brand chosen. The web address fills itself in from the name. A hidden car can be saved without pictures and gets a neutral stand-in drawing. A car with a stand-in drawing can't be shown to customers.

Also: the "0–100 km/h" label in the car form is garbled and gets fixed.

## Not now

A login per company, deleting cars and brands, and statistics about chosen options.

## Constraints

- Handed in on 15 January 2027. No new packages and no change to the stored data.
- Every action checks the admin role on the server.
- WCAG 2.1 AA, keyboard use, and from 320 px, like the rest of the site.

## Approaches

- **Suggestions in code (chosen).** A typed list in one file. Quick, tested, and nothing to set up. Changing it needs a developer.
- Suggestions in the database: admins could edit them, but that needs a screen of its own and solves nobody's problem yet.
- Suggestions worked out from the other cars: no list to maintain, but useless for the first car, which is when they matter most. "Copy from another car" covers this need better.

## Left to the builder

Which suggestions there are, exact wording, and layout within the existing look.
