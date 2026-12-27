# Target audience

- **Issue:** #3
- **Method:** desk research, 23 December 2026. No interviews or survey were done. Informal feedback from ten people is in [feedback.md](feedback.md), and other configurators are compared in [competitors.md](competitors.md).

## Questions

1. Who configures a car online, and what do they want from it?
2. Which devices and accessibility needs must the site support?
3. Who at a car company would run the admin panel, and what do they need?

## What the sources say

| Finding                                                                                                                                                                              | Source                                                            | What it means for ConfigAuto                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Few people buy a car entirely online: 7% did, 53% did every step at the dealership, and the rest mixed the two.                                                                      | [Cox Automotive, Car Buyer Journey 2025][cox] (USA, 2,300 buyers) | The configurator is for exploring and deciding, not for paying. Saving a car and coming back matters more than a checkout. |
| A quarter of the buyers visited car makers' own websites, and buyers visited 4.6 sites on average.                                                                                   | [Cox Automotive][cox]                                             | Visitors compare. The price must be easy to find, and trying the site must not need an account.                            |
| 95.9% of new cars in Norway in 2025 were fully electric.                                                                                                                             | [European Alternative Fuels Observatory][eafo]                    | The demo market is Norway (prices in NOK), so the demo cars are electric and show range and power.                         |
| 1.3 billion people, 16% of the world's population, have a significant disability, and the number grows as people live longer.                                                        | [WHO][who]                                                        | WCAG 2.1 AA is a requirement for the whole site, not an extra.                                                             |
| A configurator needs the product picture, previous/next navigation, the options for the current step and a price. On mobile, the picture and controls compete for one narrow screen. | [Smashing Magazine][smashing]                                     | One category per step, and the picture and total price stay in view while the options scroll.                              |

**Limits:** the buying study is American, so its numbers may not match Norway or Sweden. None of the sources measure configurator use directly.

## Audience segments

1. **Private buyers who are comparing** (main customer group). They want to see the car and the real price quickly, without an account, often on a phone.
2. **Buyers who have almost decided.** They want to save one or more versions, discuss them at home or with a dealer, and change details later.
3. **Product or marketing staff at a car company** (the customer for ConfigAuto itself). They want to add cars, options and prices without a developer, and without being able to break the public site.

## Needs and where they are met

| Need                                             | In the app                                                                         |
| ------------------------------------------------ | ---------------------------------------------------------------------------------- |
| See the price all the time                       | Price bar in every step, itemised summary                                          |
| Try without an account                           | Login is only asked for when saving, and the choices are kept                      |
| Use it on a phone                                | Tested from 320 px, see [testing.md](../testing.md)                                |
| Use it without a mouse or without seeing colours | Native radio buttons and checkboxes, colour names in text, price changes announced |
| Come back later                                  | Saved configurations that can be changed and deleted                               |
| Change the catalogue without code                | Admin panel for brands, cars, options, prices and pictures                         |

[cox]: https://www.coxautoinc.com/insights-hub/cox-automotive-car-buyer-journey-study-finds-efficiency-digital-tools-and-ai-drive-record-satisfaction/
[eafo]: https://alternative-fuels-observatory.ec.europa.eu/general-information/news/norway-hits-98-ev-share-europe-enters-2026-policy-era
[who]: https://www.who.int/news-room/fact-sheets/detail/disability-and-health
[smashing]: https://www.smashingmagazine.com/2018/02/designing-a-perfect-responsive-configurator/
