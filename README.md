# Embody Playwright Sample

Playwright tests for a real web app, ready to run on your own machine or on **TestMu Embody** cloud Chrome.

The app under test is the [Embody TestApp To-Do](https://github.com/LambdaTest/Embody-TestApp-Todo), live at https://lambdatest.github.io/Embody-TestApp-Todo/. The suite covers every feature of the app and a wide range of Playwright features along the way: 105 desktop tests and 8 phone tests in 16 files.

## Quick start

Needs Node 20+.

```bash
npm install
npx playwright install chromium        # or set CHROME_PATH to an installed Chrome
./run.sh                               # all tests; results in results/<date-time>-local/
./run.sh --project=desktop-chromium tests/02-tasks-add.spec.ts   # just some tests
npm run test:smoke                     # the smoke tests only
```

Reports land in `results/<date-time>-<local|embody|cdp>/`, for example `results/2026-12-15-2039-local/`.

Each run writes `summary.md` (totals, results by feature, failures, known app issues), `report.json`, `run.log` and an HTML report (`npx playwright show-report results/<run>/html`).

## Run on TestMu Embody

[TestMu Embody](https://github.com/LambdaTest/embody) gives your tests a cloud Chrome on Linux, already running, over the Chrome DevTools Protocol (CDP). No local browser is needed.

1. Set your TestMu AI username and access key in your shell or in `.env` (never commit them):

   ```bash
   export LT_USERNAME=<your username>
   export LT_ACCESS_KEY=<your access key>
   ```

2. Run with `EMBODY=1`:

   ```bash
   EMBODY=1 ./run.sh
   ```

3. Optional browser settings go in `EMBODY_CAPABILITIES` as JSON. In `.env`, wrap the JSON in single quotes (`EMBODY_CAPABILITIES='{"geoLocation":"DE"}'`), or the shell drops the double quotes:

   ```bash
   EMBODY=1 EMBODY_CAPABILITIES='{"geoLocation":"DE"}' ./run.sh       # visit from Germany
   EMBODY=1 EMBODY_CAPABILITIES='{"resolution":"1280x720"}' ./run.sh  # window size
   ```

   See the [browser capabilities](https://github.com/LambdaTest/embody/blob/main/.agents/skills/embody-browser/references/capabilities.md) for every setting.

How it works and what to know:

- **One worker, one browser.** Each Playwright worker opens one connection, which is one billable browser, and every test gets a fresh browser context inside it. Over TestMu Embody the default is 1 worker; set `WORKERS` up to your plan's parallel sessions.
- **Credentials stay out of the URL.** The access key travels only in the `Authorization` header (`fixtures/remote-browser.ts`). A failed connection reports only its HTTP status, because the raw error can echo the headers. `run.sh` also hides the key in everything it saves.
- **No debug logging.** Playwright's `DEBUG=pw:*` logs print request headers, access key included. `run.sh` and the config clear `DEBUG` when connecting to TestMu Embody.
- **Billing.** Sessions are charged for each connected minute. Closing the worker's browser at the end of the run ends the session; time waiting in the queue is free.
- **No tunnel needed.** The app is public. To test a local build instead, start a LambdaTest Tunnel and run with `EMBODY_CAPABILITIES='{"tunnel":true,"tunnelName":"<name>"}'` and `BASE_URL=http://localhost:4173/Embody-TestApp-Todo/`.

Any other remote Chromium works too: set `CDP_ENDPOINT` to its `ws://`, `wss://` or `http://` CDP address instead of `EMBODY=1`. If that address is one shared browser (for example a Chrome started with `--remote-debugging-port`), keep `WORKERS=1`: two Playwright connections to the same browser override each other's emulation settings, such as dark mode and phone layout. Traces are off for `CDP_ENDPOINT` runs, because Playwright would store the endpoint URL (which can hold a token) in them.

## The app under test

| View | What it does |
|---|---|
| Tasks | Add a task (with an optional due date), complete it, edit it with a double-click, delete it with a 5-second Undo, filter All / Active / Completed, mark all, clear completed. Past due dates are flagged as overdue. |
| Forms | Save a form (name, age, city, email) with validation, then view, edit and delete it. |
| Both | Switch views from the top bar; each view has its own URL (`/Forms`). Data is kept in `sessionStorage`, so it survives a reload but not a new tab. |

## What the tests cover

| File | App feature | Playwright features used |
|---|---|---|
| `01-smoke` | Page loads, end-to-end task flow | Title, text and accessibility-snapshot checks |
| `02-tasks-add` | Adding: button, Enter, trimming, empty input, order, markup shown as text, other scripts and emoji, long text, due dates | `fill`, `press`, list assertions |
| `03-tasks-complete` | Completing, counters, mark all, half-checked state | `check` / `uncheck`, `toHaveJSProperty`, `toHaveClass` |
| `04-tasks-filters` | Filters, counts, empty messages, clear completed | Elements that leave the view, `toBeDisabled` |
| `05-tasks-edit` | Double-click editing: Enter, Escape, click away, empty text | `dblclick`, focus and text-selection checks |
| `06-tasks-delete-undo` | Delete, Undo in place, the 5-second message | **Clock API** (`clock.install`, `fastForward`), live region checks |
| `07-tasks-due-dates` | Overdue marking, US and UK date formats | Clock pinned to a date, `locale` emulation |
| `08-persistence` | Reload, storage shape, a new tab, two separate users | Init scripts, `sessionStorage`, `expect.poll`, extra pages and browser contexts |
| `09-routing` | Tasks and Forms views, Back and Forward, direct links, unknown paths | `toHaveURL`, `goBack` / `goForward`, response status |
| `10-forms-crud` | Create, list, detail, edit, cancel, delete, reload | Page objects, value checks |
| `11-forms-validation` | Required name, age and email rules, browser vs app validation, trimming | Native form validity read from the page |
| `12-keyboard-a11y` | Keyboard-only use, accessible names, accessibility snapshot | `keyboard`, `toHaveAccessibleName`, `toMatchAriaSnapshot` |
| `13-network` | Same-site requests, offline use, slow scripts, changed responses, blocked CSS, HTTP checks | `route` (abort, delay, `fetch` + `fulfill`), `setOffline`, API `request` |
| `14-emulation` | Desktop and phone layouts, touch, dark mode, reduced motion, time zone, JavaScript off | Device emulation, `tap`, `colorScheme`, `reducedMotion`, `timezoneId`, `javaScriptEnabled` |
| `15-screenshots` | Full-page and element screenshots, optional visual comparison | `screenshot`, `toHaveScreenshot` |
| `16-scale` | 100 tasks typed in, 1,000 tasks loaded from storage | Many actions in one test |

Every test also fails if the page throws an error or logs a console error (see `fixtures/test.ts`). Failed tests keep a trace and a screenshot.

## Settings

Copy `.env.example` to `.env`. `run.sh` reads it.

| Setting | What it does |
|---|---|
| `BASE_URL` | The site under test (default: the live app) |
| `EMBODY`, `LT_USERNAME`, `LT_ACCESS_KEY`, `EMBODY_CAPABILITIES` | Run on TestMu Embody cloud Chrome |
| `CDP_ENDPOINT` | Run on any other remote Chromium over CDP |
| `WORKERS`, `RETRIES` | Parallel workers and retries |
| `CHROME_PATH` | A local Chrome to use instead of Playwright's download |
| `VISUAL=1` | Turn on the visual comparison tests. First run with `--update-snapshots` to create the baselines |
| `VIDEO=1` | Record a video of failed tests |

## Known app issues

The suite found 2 problems in the app on phones. These tests are marked as expected to fail, so they don't count as failures. When the app is fixed they will fail, and the `test.fail` line should be removed.

1. The page is wider than a phone screen (565 px on a 412 px Pixel 7), so the browser zooms out.
2. On that zoomed-out layout the date box sits over the Add button, so the button can't be tapped. Pressing Enter still works.

## Layout

| Path | What |
|---|---|
| `playwright.config.ts` | Base URL, desktop and phone projects, reporters, traces |
| `fixtures/remote-browser.ts` | Connects a worker to TestMu Embody or another CDP endpoint |
| `fixtures/test.ts` | The remote browser, the console-error guard and the page objects as fixtures |
| `pages/` | Page objects for the Tasks and Forms views |
| `tests/` | The 16 test files |
| `scripts/summarize.mjs` | Builds `summary.md` from `report.json` |
| `run.sh` | Runs the tests into a dated results folder |
