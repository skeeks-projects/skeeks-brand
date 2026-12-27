# skeeks-brand package development

Shared brand layer of SkeekS product sites. Read README.md first.

## Boundaries

- This is a layer, not a theme. Do not add a Theme class, do not extend or require
  `cms-theme-unify-v2`/`theme-unify-shop`, jQuery or Bootstrap. Sites keep their own
  themes and plug the layer in.
- Keep it light: every page pays for what a bundle registers. Each feature has its own
  small AssetBundle registered by its widget or only on pages that use it. Do not
  create a global "brand.css/brand.js" that every page loads.
- Add a component here only when at least two product sites use the same markup and
  behavior. Site navigation, texts, page layouts and page-only styles stay in projects;
  shared page blocks, tiles and the hero scene live here (README "Блоки страниц").
- Block class names are a contract with CMS texts (description_full via REST): never
  rename or drop one without migrating those texts.
- `Products` is the single source of product names, links and accents. A product
  without a confirmed URL has no link; never invent URLs.
- Reference look and behavior: skeeks-platform.ru (`common/themes/platform`).
- The site shell (`SiteHeader` + `ShellAsset`) owns header, search, drawer and the product
  mark. Sites pass data and may override tokens in their own `:root`; package tokens are
  declared with `:where(:root)` so they never win. Do not copy shell CSS back into a site.
- Scripted demonstrations: `DemoAsset` owns only the runner (on-screen switch of `[data-sx-live]`, `window.sxDemo.register`, cursor/wait helpers). Scene markup and scenarios stay in the sites; do not move a site's scenarios here.
- Scenes about building sites (`WordsScene`, `SiteWall`, `WordEdits` over `MiniSite`) are the exception the owner asked for (2026-12-25): markup and scenario live here, the site passes data only. Text of a visitor goes in by `textContent`; nothing is sent from a sketch.
- `TalkScene`, `WorkTiles` and `Mascot` were asked for by the owner for every product (2026-12-27). Works shown are real and signed as works of the studio; there are no lines on behalf of a person. Phrases of the mascot are ready ones, given by the site; the assistant answers elsewhere. Sound only after a click; never synthesize speech in the visitor's browser. Recordings belong to the site, with their source and licence.
- `Companion` (owner, 2026-12-27): he never covers words or buttons of the page in his places (a place is an empty box, checked at 1024–1440), speaks once about a section and only when scrolling has stopped, and is silent under an open dialog and with a microphone on. Scene and companion talk by events `sx-companion` and `sx-scene-sound`; the sound is one for the page.
- The footer (`SiteFooter` + `FooterAsset`) also owns the cookie notice look; the notice markup belongs to skeeks/cms LegalComponent, so only CSS lives here.

## Assets

- `brand/favicons` and `brand/logos` are the canonical brand files with their
  generators; their READMEs own the rules. Generators write only into their folder.
- Favicons are installed through the standard CMS site setting, not hard-coded
  links in layouts (brand/favicons/README.md).

## Verification

Check every consumer site locally at 320, 390, 768, 1024 and 1440 px: no overlap,
no horizontal scroll, no JS errors, keyboard and Escape behavior, no focus ring
after a mouse click.
