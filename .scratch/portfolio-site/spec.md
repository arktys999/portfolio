# Spec: Portfolio site (arktys.dev)

Status: ready-for-agent

## Problem Statement

The owner is a cybersecurity student and generalist looking for work in security. They have a wide spread of work to show: Security home lab and CTF-style work, Game Dev projects and Photography. None of it is in one place an employer can see. Employers spend about 30 seconds on a portfolio, so the owner needs a site that makes a strong first impression, puts their Security work first without hiding their other interests, and lets an interested reader go deeper into any single Project.

The owner wants to write most of the content themselves, add new Projects without touching layout code, and understand how the site works well enough to maintain it and talk about it in an interview. They are security-minded: the site must not leak anything about their real infrastructure or personal details, and must not track visitors.

## Solution

A dark-themed, static personal site (see ADR 0001) that will eventually live at `arktys.dev`. It has three kinds of page:

- **The Home Page** (milestone 1): an intro, up to three Featured Projects with a "View all projects →" link to the Project Index, an About section and a contact footer.
- **The Project Index** (milestone 1b), titled "Projects" for visitors: every Project, sorted and filterable by Category.
- **A Project Page for each Project** (milestone 2, not yet built): the owner's full write-up, with text, images and charts mixed freely, plus their full Reflection and Project Links. A Photo Series also gets a gallery.

Each Project is one hand-written Markdown file. Adding a Project means adding a file. Everything personal (name, bio, skills, certifications, education, Profile Links, contact) lives in one data file.

The look is a modern dark minimal base with small terminal touches. It feels alive through subtle motion, all of which turns off for visitors who ask their device for reduced motion.

## User Stories

### Employer, first impression (Home Page)

1. As an employer, I want to see the owner's real name as the main heading, so that I can match the site to the résumé I'm holding.
2. As an employer, I want a `$ whoami` line that types out the owner's handle and a one-line tagline, so that I immediately get a sense of who they are and that they're in security.
3. As an employer, I want a short intro saying what the owner does and what role they want, so that I know within seconds whether they fit my opening.
4. As an employer, I want a "View projects" button that scrolls to the Featured Projects and a "Get in touch" button near the top, so that I can jump straight to what I came for.
5. As an employer, I want the Featured Projects right after the intro, so that I see the owner's strongest work before biography.
6. As an employer, on the Project Index, I want Security Projects listed first by default, so that the work relevant to my role is what I see first.
7. As an employer, I want each card to show a cover image, title, Category, Status and up to three tool tags, so that I can scan the whole body of work quickly.
8. As an employer, I want each card to show a one-sentence teaser from the owner's Reflection (when the Project has one), so that I hear the owner's voice and judgement, not just a list of tools.
9. As an employer, I want In Progress Projects clearly labelled, so that a half-finished Project doesn't read as broken or abandoned.
10. As an employer, on the Project Index, I want In Progress Projects listed before Shipped ones within each Category, so that I see what the owner is actively doing now.
11. As an employer, on the Project Index, I want the newest Projects first within the same Status, so that I see the owner's current level of skill.
12. As an employer, on the Project Index, I want to filter Projects by Category (All, Security, Game Dev, Photography), so that I can focus on one kind of work.
13. As an employer, I want the whole card to be clickable, so that I don't have to aim for a small link.
14. As an employer, I want an About section with a short bio, so that I understand the person behind the Projects.
15. As an employer, I want to see the owner's skills grouped (for example Security, Tools, Code), so that I can check them against a job description.
16. As an employer, I want certifications labelled "earned" or "in progress", so that I know exactly where the owner stands.
17. As an employer, I want to see the owner's education, so that I can tell their stage and expected graduation.
18. As an employer, I want to download a résumé PDF, so that I can forward it to my hiring team.
19. As an employer, I want a clearly visible contact email, so that I can reach the owner without a form.
20. As an employer, I want links to the owner's accounts elsewhere (GitHub, LinkedIn, TryHackMe, itch.io, photography), so that I can see more of their activity.
21. As an employer, I want a short line saying what the owner is open to (for example internships), so that I know whether to reach out.
22. As an employer on a phone, I want the site to work well at mobile width, so that I can review it between meetings.
23. As an employer, I want a sticky header whose "projects" link opens the Project Index and whose "about" and "contact" links jump to those Home Page sections, from any page, so that I can move around the site.

### Employer, browsing everything (Project Index)

55. As an employer, I want the Home Page to show only the owner's chosen Featured Projects (at most three), so that my first impression is their strongest work rather than their newest.
56. As an employer, I want a "View all projects →" link under the Featured Projects, so that I can go on to browse everything.
57. As an employer, I want a Project Index listing every Project, so that I can see the full range of the owner's work.
58. As an employer, I want the Project Index to open with a short line from the owner, so that it feels written rather than generated.
59. As a recruiter, I want a link that opens the Project Index already filtered to one Category, so that I can send my hiring manager just the Security work.
60. As an employer, I want the browser's Back button from a Project Page to return me to the Project Index with my filter still selected, so that I don't lose my place.
61. As an employer, I want Featured Projects to look like every other card on the Project Index, so that the full list reads consistently.

### Employer, going deeper (Project Page)

24. As an employer, I want each Project to have its own page, so that I can read about the one that interests me in depth.
25. As an employer, I want the Project Page to show the Project's Category and Status, so that I keep context after clicking through.
26. As an employer, I want the owner's full write-up explaining what they built or did and why, so that I can judge their technical depth.
27. As an employer, I want the full Reflection on every Shipped Project's Project Page, highlighted so it stands out from the other sections, so that I can see how the owner learns from their work.
28. As an employer, I want images placed throughout the write-up, so that I can see the work, not just read about it.
29. As an employer, I want charts drawn in the site's own colours, so that numbers (for example failed logins per day on a honeypot) are easy to read and look consistent with the site.
30. As an employer, I want each Project's Project Links (source code, playable build, full album, write-up), so that I can verify the work myself.
31. As an employer, I want an "< all projects" link back to the Project Index, so that I can look at another Project.
32. As an employer, I want each Project Page to have a meaningful title and description, so that the tab and any shared link make sense.
33. As an employer, I want a Photo Series to show its photos as a gallery, so that I can see the owner's eye as a photographer.
34. As an employer, I want to open a gallery photo full screen and close it again, so that I can see detail and get back easily.
35. As an employer, I want gallery photos to load quickly, so that the page doesn't stall on large files.
36. As an employer reviewing a Security Project, I want to see diagrams and screenshots that are clearly Sanitized, so that I can trust the owner's operational security judgement.

### Visitor experience and accessibility

37. As a visitor who has set my device to reduce motion, I want all animation (typing, fades, card lifts, pulsing status dot) turned off, so that the site is comfortable to use.
38. As a visitor with JavaScript disabled, I want all content (including the full `whoami` text and every Project) to be visible, so that nothing is hidden behind scripts.
39. As a keyboard user, I want a "Skip to content" link and visible focus outlines, so that I can navigate without a mouse.
40. As a screen reader user, I want each card announced as one link, the filter buttons to say which one is selected, and a message announcing how many Projects are shown after filtering, so that the grid makes sense without seeing it.
41. As a screen reader user, I want every image to have meaningful alt text, so that I don't miss what it shows.
42. As a screen reader user, I want charts to have a text alternative describing what they show, so that the data isn't locked inside a picture.
43. As a privacy-conscious visitor, I want no cookies, tracking or third-party requests (including fonts), so that visiting doesn't expose me to anyone else.

### Owner, maintaining the site

44. As the owner, I want to add a Project by creating one Markdown file, so that I never have to edit layout code to publish work.
45. As the owner, I want the build to fail with a clear message if a Project file is missing a required field, uses an unknown Category or Status, has more than three tags, has an overlong Reflection teaser, is Shipped without a Reflection teaser or `## Reflection` section, or has an image without alt text, so that mistakes never reach the live site.
46. As the owner, I want to put images into my write-up with a single line, so that writing stays simple.
47. As the owner, I want to add a chart by typing its numbers into my Project file, so that I don't need a separate charting tool.
48. As the owner, I want to drop in a screenshot of a chart instead if I already have one, so that I'm not forced to retype data.
49. As the owner, I want images optimised automatically, so that I can add full-size photos without slowing the site down.
50. As the owner, I want all my personal text in one data file, marked with TODO placeholders until filled in, so that I can update my details without hunting through components.
51. As the owner, I want colours and fonts defined in one place, so that I can adjust the look without editing every component.
52. As the owner, I want to delete the sample Projects once I've added real ones, without anything breaking, so that no placeholder content ships.
53. As the owner, I want to preview the site locally while I write, so that I can see changes as I save.
54. As the owner, I want the site to be understandable to me, so that I can explain how it works in an interview.
62. As the owner, I want to make a Project Featured by giving it a slot number (1, 2 or 3) in its file, so that I control both which Projects appear on the Home Page and their order.
63. As the owner, I want the build to fail with a clear message if two Projects claim the same Featured slot, so that I can't accidentally feature the wrong Project.
64. As the owner, I want the Home Page to show only the Projects I've Featured, without filling empty slots automatically, so that every card there is a deliberate choice.
65. As the owner, I want to be able to Feature an In Progress Project, so that I can show what I'm building right now.
66. As the owner, I want to write the Project Index's one-line intro in the site data file, so that it's edited alongside the rest of my text.

### Profile Photo and Project Page writing

67. As an employer, I want to see the owner's Profile Photo beside their bio, so that I can put a face to the work.
68. As the owner, I want to add my Profile Photo by dropping one square image into the Home Page's assets folder, so that I never edit code to change it.
69. As the owner, I want the About section to show no photo (and no broken image) until I add one, so that the site works before I've chosen a picture.
70. As the owner, I want each Project to live in its own folder with an `assets/` folder for its cover and images, so that everything belonging to a Project sits together.
71. As the owner, I want to choose my own `##` sections for each Project, so that a game, a lab and a Photo Series can each be written the way that suits them.
72. As the owner, I want an In Progress Project to need no Reflection or Reflection teaser yet, so that I can publish work I've only just started.
73. As the owner, I want to put an image anywhere in any section with one line, with an optional caption, so that I can show my Setup or illustrate my Reflection.
74. As an employer, I want an "On this page" list on longer Project Pages, so that I can jump straight to the section I care about.
75. As a privacy-conscious owner, I want location and device metadata removed from every image I publish, so that a photo never reveals where I live.

## Implementation Decisions

### Architecture (see ADR 0001)

- Static site built with Astro, with no backend of our own: no database, admin login or contact form. Everything interactive runs in the visitor's browser.
- Will be hosted on GitHub Pages at `arktys.dev`, with `www.arktys.dev` redirecting to it, and HTTPS through GitHub's certificate (required because `.dev` only loads over HTTPS).
- Astro is pinned to 7.4.1 because later 7.4.x releases require a newer Node than the machine has (22.23.1). Unpin once Node is upgraded.

### Content model

- Each **Project** has: title, Category, Status, start date, a Reflection teaser (one sentence, at most 140 characters), up to three tool tags, a cover image with alt text, a list of Project Links (label and URL), and a Markdown body holding the write-up.
- **Each Project is a folder**: the Markdown file plus an `assets/` folder holding its cover and every image in the write-up. The folder name is the Project's address.
- **Shipped Projects** must have a Reflection teaser and a `## Reflection` section; the build fails if either is missing. **In Progress Projects** may have neither; a card with no teaser shows no quote line.
- **Category** is one of Security, Game Dev or Photography, exactly one per Project. The order Security, Game Dev, Photography is the display order.
- **Status** is In Progress or Shipped, exactly one per Project.
- **Featured slot:** an optional whole number from 1 to 3. No two Projects may share a slot; the build fails and names both Projects if they do. A Project of any Status may be Featured.
- **Sort order:** by Category order first, then In Progress before Shipped, then newest start date first.
- Site-wide data lives in one module: name, handle (`arktys`), tagline, intro, Project Index intro line, availability line, contact email, résumé path, bio paragraphs, grouped skills, certifications (each earned or in progress), education, Profile Photo alt text, and Profile Links.
- **Profile Photo**: one square image named `profile` (jpg, png or webp) in the Home Page's assets folder (outside any Project). It shows beside the bio in the About section as a circle with a thin mint ring. If the file is absent, no photo is shown.
- **Proposed (not yet discussed):** a Photo Series lists its gallery photos in the Project file, each with alt text and an optional caption.
- **Proposed (not yet discussed):** a chart is declared in the Project body with a type (bar or line to start), labels, values, a title and a text summary used as its accessible description.

### Home Page (milestone 1, delivered with sample content)

- Section order: intro, Featured Projects, About, contact/footer, under a sticky header with a handle-style brand (`>arktys_`). The header's `projects` link goes to the Project Index; `about` and `contact` go to those Home Page sections. The links work from every page.
- The intro's "View projects" button scrolls to the Featured Projects section.
- The Featured Projects section shows the Featured Projects in slot order, with no filters. If fewer than three are Featured it shows only those, and if none are Featured it shows only the link. Below the cards is a "View all projects →" link to the Project Index (no count).
- The `whoami` line types itself out once. The full text is in the HTML, so it shows as-is without JavaScript or with reduced motion.
- Sections fade in on scroll, and are hidden only when JavaScript is running.

### Project Index (milestone 1b)

- Lives at `/projects/` and is titled "Projects" for visitors.
- Shows the `~/projects` heading, the owner's one-line intro, the Category filters, then every Project in the sort order. Featured Projects get no badge or special treatment here.
- Category filters are buttons that hide non-matching cards, report their selected state to assistive technology, announce the visible count, and replay a short entry animation.
- The selected filter is kept in the address (for example `?category=security`). Opening such an address shows that filter already selected, and returning with the Back button restores it. An unknown category in the address falls back to All.

### Project Page (milestone 2, to build)

- One page per Project, generated from the Project files.
- Content: an "< all projects" link to the Project Index, Category and Status, title, the write-up, and Project Links.
- **The write-up is the Project's Markdown as written.** Sections are whatever `##` headings the owner chooses, in the owner's order; none are fixed. Each `##` heading and the text under it forms one section.
- A section headed exactly **Reflection** is highlighted (mint left border, slightly raised background). Other sections look alike.
- An **"On this page"** list is generated from the `##` headings when there are three or more. It sits beside the text on wide screens and above it on phones.
- **Images** can appear anywhere in any section, one line each. Every image must have alt text (the build fails otherwise) and may have an optional caption, shown beneath it.
- A Photo Series adds a gallery whose photos open full screen (a lightbox) and close with a button, the Escape key or a click outside. Keyboard focus is trapped while it's open and returns to the photo afterwards.
- Charts are drawn from numbers in the Project file, in the site's colours, and stay sharp at any size. **Proposed:** they are drawn when the site is built rather than in the browser, so they work without JavaScript and add no charting library.
- A screenshot of a chart can be used instead, as an ordinary image.

### Visual design

- Dark only, with no light mode. Background `#0E1116`, surfaces `#151A21` and `#1B222B`, border `#252D37`, text `#E6EAEF`, muted text `#9AA4B0`.
- Accent is mint `#7DD3A8` (10.6:1 contrast on the background). It was chosen as a softer green than a saturated "terminal green", which the owner explicitly rejected as harsh.
- Fonts: Inter for body text and JetBrains Mono for terminal touches (the intro line, section headings shown as `~/projects`, tags, `>` before links). Both fonts are served from the site itself, never from Google.
- Motion is subtle: typing intro, fade-in on scroll, card lift on hover, filter transitions, a pulsing dot on In Progress. All of it is disabled under reduced motion.

### Privacy and safety rules

- No analytics, cookies or third-party requests at launch.
- The public résumé has no phone number or street address.
- Contact is `hello@arktys.dev`, forwarding to the owner's real inbox through the registrar.
- Security Project material must be Sanitized before publishing: no real IPs, hostnames, credentials or live endpoints, and screenshots cropped or blurred as needed.
- **Every image goes through the image optimiser**, which strips location and device metadata. Images are stored with the content (a Project's `assets/` folder, or the Home Page's assets folder for the Profile Photo) and never in the public folder, whose files are served untouched.

## Testing Decisions

- **One test seam: the built site in a real browser.** Tests build the site against a small set of test Projects, serve the output, and drive it with Playwright, checking only what a visitor sees and does. There are no unit tests of internal pieces (for example the sort function); their behaviour is covered through the page, so the tests survive refactoring.
- A good test describes visitor-visible behaviour: "clicking Game Dev shows only Game Dev cards", not "the function sets `hidden`".
- **Behaviours to cover:**
  - The Home Page shows exactly the Featured Projects, in slot order, and the "View all projects →" link opens the Project Index.
  - With one Featured Project, the Home Page shows one card; with none, it shows only the link.
  - Two Projects claiming the same Featured slot fails the build with an error naming both.
  - Project Index card order follows the sort rules, and Featured Projects appear there like any other.
  - Each Category filter shows only matching Projects, All restores them, and the selected state and count announcement are correct.
  - Opening `/projects/?category=…` shows that filter selected; an unknown category shows All; Back from a Project Page restores the filter.
  - The header's `projects` link opens the Project Index from the Home Page and from a Project Page.
  - With JavaScript disabled and with reduced motion emulated, the full `whoami` text and all Projects are visible.
  - Each Project gets a Project Page showing its Category, Status, write-up, Reflection, images, charts and Project Links.
  - A chart has a text alternative.
  - A Photo Series gallery opens full screen, closes with Escape, and returns focus to the photo.
  - A Project Page shows the owner's `##` sections in order; a Reflection section is highlighted; the "On this page" list appears with three or more sections and not with fewer.
  - An image with a caption renders the caption beneath it; an image without alt text fails the build.
  - A Shipped Project without a Reflection teaser or `## Reflection` section fails the build; an In Progress Project without them builds, and its card has no quote line.
  - The About section shows the Profile Photo when the file exists and nothing when it doesn't.
  - Published images carry no location metadata.
  - A Project file with a missing field, unknown Category or too many tags fails the build with an error naming the problem.
- **Test Projects** are kept separate from the owner's real content, so deleting sample or real Projects never breaks the tests.
- **Prior art:** none. The repo has no tests yet, so this spec introduces the first.

## Out of Scope

- **Launching or deploying.** Nothing goes live until the owner decides. The DNS records, GitHub Pages setup, `www` redirect and email forwarding are recorded above for later.
- Any backend: contact form, comments, admin panel, database, logins.
- A blog.
- A light theme or theme toggle.
- Automatically importing Projects from GitHub. A "more on GitHub" list may come later.
- Analytics of any kind. A privacy-respecting option could be added later.
- Writing the owner's real content: bio, Projects and Reflections. The owner writes these. The agent may help edit and check that Security material is Sanitized.
- Projects belonging to more than one Category.

## Further Notes

- **Already delivered (milestone 1):** user stories 1–23 and 37–41, 43–44, 50–51 and 53 are built and committed with sample content. The build succeeds, and the layout was checked in screenshots at desktop and mobile widths. The filter, typing and scroll behaviours have not yet been checked in an interactive browser; the browser tests above should cover them first.
- **Milestone 1b (Featured Projects and the Project Index):** stories 55–66 and the revised stories 4–6, 10–12, 23 and 31. This was decided in a second grilling session after milestone 1 was built, and moves the filters from the Home Page to the Project Index. **Built.**
- **Milestone 1c (Profile Photo and the Project Page write-up):** stories 67–75 and the revised stories 8, 27 and 45. Decided in a third grilling session; it delivers the Project Page layout part of milestone 2. **Built.**
- **Remaining work** is the rest of milestone 2 (charts: stories 29, 42, 47–48; the Photo Series gallery: stories 33–35) and the first test suite. How charts are written and how a Photo Series lists its photos are still undecided.
- Vocabulary follows `GLOSSARY.md`: Home Page, Project Index, Project Page, Project, Featured Project, Status, Category, Reflection, Photo Series, Sanitized, Project Link, Profile Link, Profile Photo. "Projects Page" and "overview page" are on the glossary's avoid list.
- The owner wants to learn while building. Agents should explain their choices and leave clearly bounded pieces for the owner to write themselves where reasonable.
- Before launch, the owner must replace every TODO in the site data, add the public résumé, set real Profile Links and Project Links, and remove the sample Projects.
