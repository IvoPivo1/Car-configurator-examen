# Testing

- **Issues:** #49–#53, #66
- **Date:** 23 December 2026

Tested on a production build (`next build`, `next start`) on a local computer, with a separate test database.

## Results

| Test                                                        | How                                                                                                                                | Result                                                           |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Automated tests                                             | Vitest, 165 tests including the database tests                                                                                     | All pass                                                         |
| Accessibility (WCAG 2.1 A and AA, 2.2 AA and best practice) | axe-core in Chrome on 26 pages and states at 375 and 1440 px: customer, account and admin pages, dialogs, form errors, 403 and 404 | 0 violations                                                     |
| Keyboard                                                    | Whole customer flow with keys only: skip link, steps, options, save dialog, Escape                                                 | Works. Focus is visible and never hidden behind the sticky parts |
| Responsive                                                  | The same 26 states at 320, 375, 768, 844 (landscape), 1024, 1440 and 1920 px, also with WCAG text spacing                          | No sideways scrolling                                            |
| Browsers                                                    | Register, save, change, delete and log out in Chrome, Firefox and WebKit (Safari's engine), and WebKit in phone size               | Works in all, no console errors                                  |
| Admin security                                              | Four real admin requests (add category, save brand, save car, delete option) sent again as an ordinary user and logged out         | All 8 refused, nothing changed                                   |

axe can't work out the contrast where a sticky part covers the text, so it lists those places for manual review.

### Lighthouse

Performance, accessibility and best practices were 100 on every page below, on both mobile and desktop, except performance on the home page on mobile, which was 99.

| Page                       | SEO | LCP mobile | LCP desktop | Layout shift  |
| -------------------------- | --- | ---------- | ----------- | ------------- |
| `/`                        | 100 | 2.2 s      | 0.3 s       | 0.001 or less |
| `/nordvik`                 | 100 | 1.4 s      | 0.3 s       | 0.001 or less |
| `/nordvik/fjord/configure` | 100 | 1.4 s      | 0.3 s       | 0.001 or less |
| `/login`                   | 63  | 0.8 s      | 0.2 s       | 0.001 or less |

The login page scores lower on SEO because it is deliberately hidden from search engines. The live site also has network delay, so measure it there too.

## Problems found and fixed

| Problem                                                                                                                                                                                                     | Fix                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| After configuring a car and then opening a saved one, single-choice options could not be changed. Next.js keeps the previous page hidden in the document, so the two pages' radio buttons became one group. | Each configurator has its own group name (`single-choice.tsx`)  |
| The header was wider than the screen on phones when logged in                                                                                                                                               | Log out is on the account page on phones, and the menu can wrap |
| The price bar was too wide at 320 px with extra text spacing                                                                                                                                                | The bar can wrap                                                |
| Option groups had no `legend`, and the error summary had a name but no role                                                                                                                                 | Added both                                                      |
| Two links next to each other went to the same page in the configurator                                                                                                                                      | The brand bar is no longer a link                               |

## Left to do by hand

- [ ] WAVE on every page, also logged in and as admin, with screenshots
- [ ] Screen reader: NVDA with Firefox or Chrome, VoiceOver with Safari
- [ ] A real iPhone and a real Android phone
- [ ] Edge
- [ ] Lighthouse on the live site
