# Static site built with Astro, no backend of our own

The site is meant to feel "dynamic", but that means motion and content that is easy to update, not a backend. We build it as a static site with Astro, where each Project is a content file: Astro turns them into finished HTML, CSS, JavaScript and image files ahead of time, and GitHub Pages serves those files under the custom domain `arktys.dev`. All interactivity runs in the visitor's browser. We run no code of our own on a server and keep no database, admin login or contact form: those add hosting cost, upkeep and attack surface, and they do nothing to impress employers. Contact is by email link.

## Considered Options

- **Plain HTML/CSS/JS**: rejected because each new Project would mean hand-copying markup and optimizing images by hand.
- **Next.js / React**: rejected as more complexity than a content site needs.
