# Vidya

A touch-first learning app for a Chromebook: one installable app with many small
activities for a child: dot-to-dot drawing, colouring, tracing, puzzles and learning games
built around pictures a parent chooses (planets, continents, science equipment…).

- Works offline, no ads, no accounts; nothing leaves the device.
- Installs from Chrome as an app (Progressive Web App).
- Parents add images by upload (including Google Drive), web search or link.

**Docs:** [Plan and roadmap](docs/PLAN.md) · [Adding an activity](docs/ADDING_AN_ACTIVITY.md)

## Status

- **Phase 0 (foundation):** done: launcher, parent zone behind a PIN, offline support,
  automatic deploys.
- **Phase 1 (Dot & Draw + picture library):** done: parents add pictures (upload/Drive,
  Wikimedia or Openverse search, link) and tune their dots; kids join the dots, colour,
  undo, and save to the gallery. Built-in packs: Space (7) and Science lab (8).
- **Phase 2 (Colouring Book, Trace Letters & Numbers, Jigsaw):** done, plus lighter dots
  that colour hides, a colour chooser, print / save as PDF, and 103 built-in pictures
  in 9 packs.
- **Phase 3 (Memory Match, Flashcards, Sort It, Label It):** done; the launcher now
  shows the version number.
- **Phase 4 (stickers, progress, backup):** done: stickers for finishing things, a sticker
  book, a parent Progress page, and backup/restore to one file (e.g. on Google Drive).
- **Phase 5 (Solar System, Spot the Difference, Maths, Word Builder, Opposites, Read It):**
  done, plus sea animal, vegetable and vitamin packs with fun facts, new sorting games,
  redrawn planets, and a voice choice in the parent zone.
- **Phase 6 (Patterns, Make a Story, Did You Know?):** done, plus fun facts for most
  picture packs and a third Read It level.
- Next: ideas backlog in the [plan](docs/PLAN.md#ideas-backlog).

## Develop

Needs Node 22 (`nvm use` picks it up from `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:5173/vidya/ — live reload, no offline cache
npm run build      # production build into dist/
npm run preview    # serve dist/ at http://localhost:4173/vidya/ (offline cache active)
npm run icons      # regenerate PNG app icons from public/logo.svg
```

Parent zone: on the home screen, **press and hold the lock button for 2 seconds**, then
enter the PIN (created on first use; "Forgot PIN?" resets it with a sum).

## Deploy

Every push to `main` builds and publishes to `https://atulyamdev.github.io/vidya/` via
[.github/workflows/deploy.yml](.github/workflows/deploy.yml).

One-time setup on GitHub: **Settings → Pages → Build and deployment → Source: GitHub
Actions**. (Free GitHub accounts need the repo to be public for Pages.)

## Install on the Chromebook

1. Open `https://atulyamdev.github.io/vidya/` in Chrome.
2. Click the **Install** icon at the right of the address bar (or ⋮ → Cast, save, and
   share → Install page as app), then pin Vidya to the shelf.
3. Supervised (Family Link) account: allow the site in Family Link first, then install
   while signed in as the child.
4. In the parent zone, tap **Protect** under "Keep drawings safe".

New versions download in the background; apply them from the parent zone
(**Update now**) so the app never reloads while your child is playing.
