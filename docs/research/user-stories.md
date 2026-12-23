# User stories and MVP scope

- **Issue:** #7

Written down on 23 December 2026, after most of the app was built, from the backlog issues. Priority uses MoSCoW: **Must** is the MVP.

| As a…                                      | I want to…                                 | so that…                          | Priority | Status                                       |
| ------------------------------------------ | ------------------------------------------ | --------------------------------- | -------- | -------------------------------------------- |
| customer                                   | choose a brand and a car                   | I can start configuring           | Must     | Done (#28, #29)                              |
| customer                                   | choose options one category at a time      | it is not overwhelming            | Must     | Done (#30, #31, #33)                         |
| customer                                   | see the car change with my choices         | I know what I am getting          | Must     | Done (#32, #34)                              |
| customer                                   | always see the total price                 | I can stay within my budget       | Must     | Done (#27, #35)                              |
| customer                                   | register and log in                        | my cars are private               | Must     | Done (#37–#40)                               |
| customer                                   | save, change and delete configurations     | I can decide later                | Must     | Done (#41–#45)                               |
| customer using a keyboard or screen reader | do all of this without a mouse             | I can use the site on equal terms | Must     | Keyboard done; screen reader test left (#50) |
| admin                                      | add and change brands and cars             | the catalogue is up to date       | Must     | Done (#67)                                   |
| admin                                      | decide the options and prices for each car | no developer is needed            | Must     | Done (#62, #63)                              |
| admin                                      | upload pictures                            | customers see the real product    | Should   | Done (#64)                                   |
| admin                                      | hide a car until it is ready               | nothing unfinished is shown       | Should   | Done (#67)                                   |
| customer                                   | share a configuration with a link          | others can see it                 | Could    | Not planned                                  |
| customer                                   | order or pay                               | –                                 | Won't    | Outside the project                          |

## Quality requirements

- WCAG 2.1 level A and AA
- Largest contentful paint under 2.5 s and layout shift under 0.1
- Works in current Chrome, Edge, Firefox and Safari, from 320 px and up
- Prices and access rights are always checked on the server
