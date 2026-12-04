# Browser tests

```sh
npm test                           # run everything (about 30 seconds)
npx playwright test gallery        # only files whose name contains "gallery"
npx playwright test --headed       # watch the browser while it runs
npx playwright show-report         # open the last run's results
```

First time on a new machine: `npx playwright install chromium` downloads the browser.

## How it works

The tests never use your real Projects. Before they run, the site is built from
`tests/fixtures/content/` (five small test Projects and a test Profile Photo)
and served at `http://127.0.0.1:4329`. Each test then opens pages in a real
browser (Chromium, driven by [Playwright](https://playwright.dev)) and checks
what a visitor would see and do.

`content-rules.spec.ts` builds extra copies of the test content with one thing
changed: a missing Reflection, a duplicate Featured slot, a photo without alt
text and so on. It checks that each one fails the build with a clear message.

Build output goes to `tests/.output/`, which git ignores. You can delete it at
any time.

## Adding a test

Describe what a visitor sees, not how the code does it: "clicking Game Dev
shows only Game Dev Projects", not "the filter sets `hidden`". If a test needs
a different kind of Project, add it to `tests/fixtures/content/` (and update
the tests that count or order Projects).
