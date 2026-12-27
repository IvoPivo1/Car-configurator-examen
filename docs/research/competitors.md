# Competitor analysis

- **Issue:** #4
- **Method:** desk research, 27 December 2026: published tests and reviews, and the public pages of the Volvo and Polestar configurators. The configurators were not clicked through on a phone and a computer, and WAVE and Lighthouse were not run on them.

## Comparison

|                     | Volvo                                                                      | Polestar                                                                     | Tesla                                                                  | BMW                                                                                                    | ConfigAuto                                        |
| ------------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| How choices are cut | Version, colour, interior, motor, then a summary ([Volvo][volvo])          | Motor, outside, wheels, interior, upgrades and extras ([Polestar][polestar]) | One list of options next to the car ([Monzani 2019][monzani])          | A scrolling panel next to the car ([Monzani 2019][monzani])                                            | One step per option category, then a summary      |
| Price               | Total with VAT in the summary, and a price on each choice ([Volvo][volvo]) | Many options only come in a package ([Polestar][polestar])                   | Shown the whole time ([Kallinich 2024][kallinich])                     | Packages are expensive, and it is unclear what is in them ([NAF 2024][naf])                            | Total in every step, and a price on every option  |
| Pictures            | The car in several surroundings in the summary ([Carbuyer 2020][carbuyer]) | Not checked                                                                  | Change with the choices ([Kallinich 2024][kallinich])                  | Large pictures that follow paint, wheels and interior ([NAF 2024][naf])                                | Change with the choices, outside and inside       |
| Summary             | Clear ([NAF 2024][naf])                                                    | Not checked                                                                  | Price at the bottom of the list ([Monzani 2019][monzani])              | Among the weakest in the test ([NAF 2024][naf])                                                        | Every choice on its own line with its price       |
| Save or share       | Not checked                                                                | Not checked                                                                  | Save, and share by email or social media ([Kallinich 2024][kallinich]) | Not checked                                                                                            | Save to an account, change and delete. No sharing |
| Best idea           | Good information along the way ([NAF 2024][naf], winner of ten brands)     | Few, clear choices ([Kunkel 2020][kunkel])                                   | Few choices, and easy to find your way ([NAF 2024][naf])               | The car is in focus on a computer ([Monzani 2019][monzani])                                            |                                                   |
| Biggest problem     | A little slow to update ([NAF 2024][naf])                                  | Some choices can't be made on their own ([Polestar][polestar])               | Could be a little clearer ([NAF 2024][naf])                            | Last place of ten ([NAF 2024][naf]). On phones the car disappeared from view ([Monzani 2019][monzani]) | Only one car with real pictures                   |

The most useful source is the test by NAF, the Norwegian automobile association, because the demo market is Norway. It covers the ten most popular brands there, so Polestar is not in it. The two reviews from 2019 and 2020 are old, and the sites have probably changed since.

## What we take from this

| Lesson                                                                             | In ConfigAuto                                                                                     |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| NAF's tester prefers every option on its own line in the summary, not one lump sum | The summary lists every choice with its price                                                     |
| Packages where the content is unclear are disliked                                 | Options are chosen one by one, each with its own price                                            |
| The car must stay in view on a phone                                               | The picture and the price stay in place while the options scroll                                  |
| A slow update is noticed even in the best configurator                             | The price is worked out in the browser, and a picture starts loading when an option is pointed at |
| Few and clear choices are easier than one long page                                | One category per step                                                                             |
| Tesla lets people share a car                                                      | Not built. It is a "Could" in the [user stories](user-stories.md)                                 |

[naf]: https://www.motor.no/aktuelt/dette-ma-du-tenke-pa-nar-du-skal-bygge-bil-pa-nett/293440
[volvo]: https://www.volvocars.com/se/build/ex30-electric/
[polestar]: https://www.polestar.com/se/polestar-4/configurator/
[monzani]: https://medium.com/@fabiomonzani/ux-ui-design-for-car-configurators-61d2bdc2d8a1
[kallinich]: https://www.marketer-ux.com/en/artikel/marketing-psychologie-tesla-webseite-analyse
[carbuyer]: https://www.carbuyer.co.uk/news/172444/best-car-configurators
[kunkel]: https://bernd.kunkel.online/uncertainty-with-cars/
