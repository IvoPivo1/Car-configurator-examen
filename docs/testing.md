# Testing

- **Issues:** #49–#53, #66
- **Date:** 23 December 2026, 24 December for the [faster admin panel](#faster-admin-panel) and the [new header, login and home page](#new-header-login-and-home-page), and 27 December for the [whole site again](#whole-site-again)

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

### Faster admin panel

Tested on 24 December 2026 in Chrome only, on a production build with a local test database and a stand-in for Vercel Blob. Firefox, WebKit and Lighthouse were not run again.

| Test            | How                                                                                                                                                                                  | Result                           |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| Automated tests | Vitest, 221 tests including the database tests                                                                                                                                       | All pass                         |
| Whole flow      | New brand, first car without pictures, suggested categories, quick options, prices, copy from another car, preview, pictures, show to customers                                      | Works, no console errors         |
| Accessibility   | axe-core on 10 admin pages and states at 320, 375 and 1440 px                                                                                                                        | 0 violations                     |
| Responsive      | The same 10 states, also with WCAG text spacing                                                                                                                                      | No sideways scrolling            |
| Keyboard        | Tab through the options page, tick and add a category, save prices with Enter                                                                                                        | Focus is never behind the bar    |
| Admin security  | The four new admin requests (add categories, copy, save prices, show car) sent again as an ordinary user and logged out. Showing a car without pictures, with a request sent by hand | All refused, and nothing changed |

### New header, login and home page

Tested on 24 December 2026 in Chrome only, on a production build with a local test database. Firefox and WebKit were not run again.

| Test             | How                                                                                                                      | Result                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Automated tests  | Vitest, 230 tests including the database tests                                                                           | All pass                                                                                   |
| Whole flow       | Colour and interior on the home page, configurator, Save, register, save, saved configurations, log out                  | The choices are kept all the way, no console errors                                        |
| Header menus     | Escape, press outside, moving on with Tab, choosing a link, log out, at 375 and 1280 px                                  | Work, and focus goes back to the button after Escape                                       |
| Accessibility    | axe-core on home, login, register, form errors, the kept car, open menus, account and brand page at 320, 375 and 1440 px | 0 violations                                                                               |
| Responsive       | The same pages, also with WCAG text spacing. The header as admin at 768, 820 and 1024 px                                 | No sideways scrolling, and the header stays on one line                                    |
| Other catalogues | Home page with two brands, one brand with two cars, no colour pictures and no cars                                       | Shows the right parts                                                                      |
| Slow connection  | Login form sent before the page's scripts have loaded                                                                    | The password never ends up in the address                                                  |
| Lighthouse       | Performance on mobile and desktop                                                                                        | Home 93 and 100, login 96 and 100. The old home page got 94 on mobile on the same computer |

### Whole site again

Tested on 27 December 2026 with everything above in place, on a production build on Linux with a local test database. Picture upload was not part of it.

| Test            | How                                                                                                                                                                                                                                              | Result                                                                                |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Automated tests | Vitest, 230 tests including the database tests                                                                                                                                                                                                   | All pass                                                                              |
| Customer flow   | Colour and interior on the home page, configurator, Save, register with errors first, save, change, delete, header menu, log out. Chrome 159, Edge 159, Firefox 155 and WebKit 26.6, and the phone sizes iPhone 15 (WebKit) and Pixel 7 (Chrome) | Works in all six                                                                      |
| Admin flow      | New car, suggested categories, quick option, copy from another car, preview, hidden from customers, changed price shown to customers. The same four browsers                                                                                     | Works in all four                                                                     |
| Accessibility   | axe-core (WCAG 2.1 and 2.2 A and AA, best practice) on 22 pages and states: in Chrome at 320, 375, 640, 768, 1024 and 1440 px, in the other three at 320 and 1440 px                                                                             | 0 violations                                                                          |
| Responsive      | The same pages and widths, also with WCAG text spacing. 640 and 320 px are the same as 200% and 400% zoom on a 1280 px screen                                                                                                                    | No sideways scrolling                                                                 |
| Contrast        | Text on pictures, where axe can't tell: the pixels behind the letters were measured                                                                                                                                                              | Lowest 5.1:1, and 4.5:1 is needed                                                     |
| Reading order   | Home, configurator, login, saved configurations and admin preview read with a simulated screen reader (`@guidepup/virtual-screen-reader`)                                                                                                        | Every control has a name, a role and a state. This does not replace NVDA or VoiceOver |

WebKit writes a message in the console when a page is left while links are still loading in advance. Nothing on the page is affected.

Lighthouse in this run:

| Page                       | Performance mobile | Performance desktop | LCP mobile | LCP desktop |
| -------------------------- | ------------------ | ------------------- | ---------- | ----------- |
| `/`                        | 97                 | 100                 | 2.3 s      | 0.4 s       |
| `/nordvik`                 | 99                 | 100                 | 2.0 s      | 0.3 s       |
| `/nordvik/fjord/configure` | 99                 | 100                 | 1.7 s      | 0.3 s       |
| `/login`                   | 97                 | 100                 | 2.5 s      | 0.6 s       |

The live site (https://car-configurator-examen.vercel.app) on the same day:

| Page                       | Performance mobile | Performance desktop | LCP mobile | LCP desktop |
| -------------------------- | ------------------ | ------------------- | ---------- | ----------- |
| `/`                        | 99                 | 100                 | 2.1 s      | 0.3 s       |
| `/nordvik`                 | 100                | 100                 | 1.2 s      | 0.3 s       |
| `/nordvik/fjord/configure` | 99                 | 100                 | 1.6 s      | 0.4 s       |
| `/login`                   | 99                 | 100                 | 2.2 s      | 0.4 s       |

Accessibility and best practices were 100 on all pages in both runs. SEO was 100, except 63 on the login page, which is hidden from search engines. axe-core also found 0 violations on the live site's eight public pages and states, in Chrome and Edge at 320 and 1440 px.

### Deleting, and the first WAVE result

Tested on 27 December 2026 on a production build with a local test database. Picture storage was not part of it.

The WAVE extension gave a "Redundant link" alert on the home page of the live site: two links in a row to the same configurator. All pages were then checked with a script that follows [WAVE's published rules](https://wave.webaim.org/api/docs?format=html) for errors and alerts. It is not WAVE itself, so WAVE was run on the pages afterwards, see below.

| Test            | How                                                                                                                        | Result                                                                  |
| --------------- | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Automated tests | Vitest, 231 tests including the database tests                                                                             | All pass                                                                |
| Delete a car    | With mouse and keyboard, "Keep it" first, and in two tabs at once. Chrome, Firefox and WebKit                              | Works. Customers get the 404 page, and saved cars say it is unavailable |
| Delete a brand  | A brand with a car and one without. Chrome                                                                                 | The brand and its car are gone, other brands are untouched              |
| Admin security  | Both delete requests sent again as an ordinary user and logged out                                                         | All 4 refused, and nothing changed                                      |
| Customer flow   | As above, in Chrome, Firefox and WebKit                                                                                    | Works in all three                                                      |
| WAVE's rules    | The script on 28 pages and states at 390 and 1440 px: customer, account and admin pages, dialogs, form errors, 403 and 404 | 56 alerts before the changes, 0 after                                   |

### WAVE

Run by hand with the WAVE browser extension on a computer on 27 December 2026, after the fixes above. Five of the 15 pages have a screenshot. The login details are covered in the picture of the login page.

| Page                                        | Errors | Contrast errors | Alerts | Screenshot                                |
| ------------------------------------------- | ------ | --------------- | ------ | ----------------------------------------- |
| `/`, logged in as admin                     | 0      | 0               | 0      | [home.png](wave/home.png)                 |
| `/nordvik/fjord/configure`                  | 0      | 0               | 0      | [configurator.png](wave/configurator.png) |
| `/login`                                    | 0      | 0               | 0      | [login.png](wave/login.png)               |
| `/register`                                 | 0      | 0               | 0      | [register.png](wave/register.png)         |
| `/admin`, all cars                          | 0      | 0               | 0      | [admin.png](wave/admin.png)               |
| `/nordvik`                                  | 0      | 0               | 0      |                                           |
| `/account`                                  | 0      | 0               | 0      |                                           |
| `/account/configurations`, with a saved car | 0      | 0               | 0      |                                           |
| Changing a saved car                        | 0      | 0               | 0      |                                           |
| Admin: options and prices                   | 0      | 0               | 0      |                                           |
| Admin: car details                          | 0      | 0               | 0      |                                           |
| Admin: preview                              | 0      | 0               | 0      |                                           |
| Admin: add car                              | 0      | 0               | 0      |                                           |
| Admin: add brand                            | 0      | 0               | 0      |                                           |
| Admin: edit brand                           | 0      | 0               | 0      |                                           |

### Real phones

The live site was tried by hand on two phones on 27 December 2026. This was normal use, not a step-by-step test.

| Phone                    | Result                       |
| ------------------------ | ---------------------------- |
| iPhone 17 Pro Max        | Smooth, and no problems seen |
| Samsung Galaxy S24 Ultra | Smooth, and no problems seen |

## Problems found and fixed

| Problem                                                                                                                                                                                                     | Fix                                                                                     |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| After configuring a car and then opening a saved one, single-choice options could not be changed. Next.js keeps the previous page hidden in the document, so the two pages' radio buttons became one group. | Each configurator has its own group name (`single-choice.tsx`)                          |
| The header was wider than the screen on phones when logged in                                                                                                                                               | On phones every link is now behind one Menu button                                      |
| The price bar was too wide at 320 px with extra text spacing                                                                                                                                                | The bar can wrap                                                                        |
| Option groups had no `legend`, and the error summary had a name but no role                                                                                                                                 | Added both                                                                              |
| A quick option without a colour field could not be added                                                                                                                                                    | The hidden colour value is always sent (`quick-option.tsx`)                             |
| Focus could go to the previous car's page, which Next.js keeps hidden in the document                                                                                                                       | Ids on the admin pages have the car in them                                             |
| The Show button in the password field was 3 px too low                                                                                                                                                      | It fills the height of the field (`password-field.tsx`)                                 |
| Sent before the scripts had loaded, the login form put the password in the address                                                                                                                          | Both forms use `method="post"`                                                          |
| Two links next to each other went to the same page in the configurator                                                                                                                                      | The brand bar is no longer a link                                                       |
| Two links next to each other went to the same page on the home page, the 404 page, the saved configurations and the admin preview (WAVE: redundant link)                                                    | One link to each place. The logo in the footer is no longer a link                      |
| Short, big prices were paragraphs that looked like headings (WAVE: possible heading), and the logo was read twice on short pages (WAVE: nearby image has the same alternative text)                         | The prices are not paragraphs, and the logo in the footer has an empty alternative text |
| Keyboard focus was lost after "Keep it" in the admin panel                                                                                                                                                  | It goes back to the Delete button (`delete-section.tsx`)                                |

## Left to do by hand

- [ ] Screen reader: NVDA with Firefox or Chrome, VoiceOver with Safari
