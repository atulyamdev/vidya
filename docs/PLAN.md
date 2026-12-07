# Vidya — Plan

Vidya (विद्या, "knowledge") is a single installable Chromebook app that holds many small
learning activities for one child. Parents curate the content; the child plays offline,
with touch, without ads, accounts or tracking.

## 1. Goals and non-goals

**Goals**
- One app icon on the Chromebook shelf; inside it, a launcher of big activity tiles.
- Touch-first (finger and stylus), landscape and tablet mode.
- Works fully offline once installed; the child never needs the internet.
- Parents add learning images (planets, continents, lab equipment…) once, and every
  activity can reuse them.
- Adding a new activity is cheap: one folder, one manifest entry, shared building blocks.

**Non-goals (for now)**
- Multiple children / user accounts, cloud sync, backend servers.
- Publishing to the Play Store.
- Anything that sends the child's data off the device.

## 2. Platform decision

Vidya is a **Progressive Web App (PWA)**: a website that Chrome installs as an app.

| Choice | Why |
|---|---|
| PWA over Android app | No store, no developer fees, no Developer Mode; updates are automatic |
| Vite + React + TypeScript | Fast dev loop, huge ecosystem, easy for Claude to extend |
| `vite-plugin-pwa` | Generates the service worker and manifest (offline + install) |
| IndexedDB (via `idb-keyval` or Dexie) | Stores images, drawings and progress on the device |
| Canvas 2D + Pointer Events | Drawing/touch for finger and stylus, including pressure |
| GitHub Pages + GitHub Actions | Free https hosting straight from this repo |

> GitHub Pages on a free account needs the repo to be **public**. The code holds no
> personal data (the child's images and drawings live only on the Chromebook), so that
> is fine. If you prefer it private, use Cloudflare Pages or Netlify instead (also free).

## 3. Architecture

```
vidya/
├─ public/
│  ├─ icons/                 app icons (192, 512, maskable)
│  └─ packs/                 built-in content packs
│     ├─ planets/            pack.json + images (+ license info)
│     ├─ continents/
│     └─ lab-equipment/
├─ src/
│  ├─ main.tsx               boot, router, service-worker registration
│  ├─ shell/                 launcher (home screen), top bar, routing, parent gate
│  ├─ kit/                   shared building blocks used by every activity
│  │  ├─ canvas/             drawing engine: brushes, flood fill, undo, export
│  │  ├─ vision/             edge detection, contour → dots
│  │  ├─ library/            image library: packs + parent images, tags
│  │  ├─ storage/            IndexedDB wrappers (images, artworks, progress)
│  │  ├─ ui/                 big buttons, colour palette, cards, dialogs
│  │  ├─ feedback/           sounds, speech (read names aloud), stickers/confetti
│  │  └─ sources/            image search (Wikimedia Commons, Openverse), upload, URL
│  ├─ parent/                parent zone: library manager, settings, progress
│  └─ apps/                  one folder per activity
│     ├─ registry.ts         list of activities (lazy-loaded)
│     ├─ dot-draw/
│     ├─ coloring/
│     └─ …
└─ docs/
```

### Activity contract

Every activity is a folder in `src/apps/<id>/` with an `index.tsx` default-exporting a
React component, plus one entry in `src/apps/registry.ts`:

```ts
{
  id: 'dot-draw',
  title: 'Dot & Draw',
  icon: '/icons/apps/dot-draw.svg',
  color: '#FFB347',
  ages: [4, 8],
  subjects: ['art', 'science'],
  usesLibrary: true,            // needs images from the shared library
  load: () => import('./dot-draw'),
}
```

The shell gives each activity: the chosen library image (if any), `kit` services,
`onExit()`, and `saveProgress()`. Activities never talk to the network.

### Shared image library

All activities draw from one library:
- **Built-in packs** shipped in `public/packs/` (openly licensed, credits in `pack.json`).
- **Parent-added images** stored in IndexedDB, each with a title, tags (e.g. `planet`,
  `continent`), and an optional "spoken name" for read-aloud.

Ways a parent can add images (parent zone only):
1. Upload from the device. On ChromeOS the file picker already includes **Google Drive**.
2. Search **Wikimedia Commons** / **Openverse** (free, no key, openly licensed).
3. Paste an image link (works when the site allows it; otherwise download and upload).
4. Take a photo with the camera (e.g. of a drawing in a book).

### Parent zone

Behind a parent gate (a PIN, or a "hold for 3 seconds + simple sum" check):
- Library manager: add, tag, delete images; preview dot generation.
- Settings: which activities are visible, sound on/off, optional session time limit.
- Gallery and progress: the child's artwork and what was played.
- Backup: export/import everything as one file (to save to Drive).

### Kid-safe UX rules
- Touch targets ≥ 64 px; no small text-only controls.
- Works for a pre-reader: icons, colours, and spoken prompts rather than text.
- No dead ends: a big Home button is always visible; no confirmation dialogs for the child.
- Nothing leaves the device; no external links in kid mode.

## 4. Roadmap

### Phase 0 — Foundation ✅
- Vite + React + TS scaffold, PWA (manifest, icons, offline cache).
- Shell: launcher with activity tiles, Home button, parent gate.
- `kit/storage`, `kit/ui` basics.
- GitHub Actions deploy to GitHub Pages; install on the Chromebook.

**Done when:** the empty launcher installs on the Chromebook and opens offline.

### Phase 1 — Dot & Draw (first activity) + image library ✅
- Parent: upload, web search, paste link; tag and title images.
- Dot generation: edge detection → contours → evenly spaced dots, with sliders for
  spacing and detail, faint-guide toggle, live preview.
- Child: trace the dots, then colour (brush, crayon, bucket fill, eraser, undo).
- Save artwork to the gallery.
- Starter packs: space (sun, Earth, Moon, Jupiter, Saturn, rocket, telescope) and science
  lab (beaker, flask, test tubes, microscope, magnifier, magnet, light bulb, atom), drawn
  for this project as outlines. Continents are not built in yet (real map outlines need
  map data); parents can search "Africa map" etc. in the meantime.

How dots are made (`src/kit/vision/dots.ts`): the picture is drawn at 512 px; drawings
use their dark lines, photos use their strongest edges (adaptive threshold); lines are
thinned to 1 px, specks dropped, chains traced, and a dot placed every *spacing* px.
Parents tune *Picture type*, *Detail*, *Dots* and a *faint outline* per picture.

### Phase 2 — Reuse the drawing engine ✅
- **Coloring Book**: line art with bucket fill that stays inside the lines.
- **Trace Letters & Numbers**: dotted A–Z, a–z, 0–9 on handwriting lines, a green start
  dot, read-aloud ("A is for Apple"), and a cheer once the dots are covered.
  Later: stroke-order hints, Hindi/regional scripts.
- **Jigsaw**: any library picture, or one of the child's saved drawings, cut into
  4 / 9 / 16 pieces that snap into place.
- Shared studio (`src/kit/canvas/PaintStudio.tsx`): palette + "more colours" chooser
  (72 swatches and a custom picker), brush sizes, fill, eraser, undo, autosave,
  ⭐ save to gallery, 🖨 print (Chrome's dialog also offers *Save as PDF*).
- Dots now sit *under* the paint in light grey, so colouring over them hides them.
- Parents: print or save any gallery drawing, and print/save a dot sheet for paper
  practice; a setting hides the kids' print button.
- Built-in packs grew to 103 outline drawings in 9 packs: Space, Science, My body,
  Computers & gadgets, Vehicles, Around the house, Nature & weather, Food, Animals.

### Phase 3 — Learning games on the same library ✅
- **Memory Match**: pick a topic (any pack, the parent's pictures, or everything) and
  6 / 12 / 16 cards; every flip says the picture's name.
- **Flashcards**: *Look & listen* (big picture, name read aloud, arrows or swipe) and
  *Find it!* (8 rounds of "find… Mars!" with 4 choices, gold star for a first try).
- **Sort It**: drag (or tap) each picture into the right group: Planet or not,
  Living or not living, Sky or ground, Healthy or treat, Body or gadget, and
  Space / animal / vehicle. Sets live in `src/apps/sort-it/sorts.ts`.
- **Label It**: drag words onto a picture: My face, Parts of a plant, Planets in order,
  Parts of a microscope (pictures in `public/labels/`, slots in
  `src/apps/label-it/scenes.ts`). Tapping a word reads it aloud.
  Later: continents on a world map (needs map outlines).
- Shared: `TopicPicker`, `kit/random.ts`, `flip`/`oops` sounds, end-of-game buttons.
- The launcher shows the app version (e.g. `v0.4.0`) so you can tell when an update
  has arrived.

### Phase 4 — Motivation and parent insight ✅
- **Stickers**: finishing something (a game, a traced letter, a ⭐-saved drawing) earns
  a sticker with a "New sticker!" pop-up. Finishing the same thing again within
  20 minutes gives none, so ⭐-tapping can't farm them. 72 emoji stickers on 6 pages
  (Space, Animals, Ocean, Yummy, Things that go, Magic).
- **My Stickers** (launcher): the sticker book; unfound stickers show as faint shapes,
  new ones glow, duplicates show ×2.
- **Progress** (parent zone): play time today / 7 days, per day and per activity, things
  finished, stickers, "done so far" per activity, recent list, drawings by day.
  Time only counts while the screen is visible and touched in the last 90 seconds.
- **Backup & restore** (parent zone): one JSON file with everything (pictures, drawings,
  stickers, progress, saved work, settings). Chrome's save window can put it straight
  on Google Drive; restore replaces everything after a confirmation.
- Code: `src/kit/progress/` (`recordFinish`, `usePlayTime`, stickers),
  `src/kit/backup.ts`, `src/parent/ProgressPage.tsx`, `src/parent/BackupPage.tsx`.

### Phase 5 — Explore, count and read ✅
- **Solar System**: the Sun and 8 planets orbit (pausable); tap one for a card with its
  picture, place from the Sun, 3 spoken facts, moons and its size next to Earth.
- **Spot the Difference**: built from any library picture; 3 or 5 differences (a missing
  part, an extra shape, a colour change, a shape gone), a 💡 hint, stars.
- **Maths**: adding and taking away up to 5 or 10 with pictures; a wrong answer counts
  the pictures out loud together.
- **Word Builder**: spell a picture's name from letter tiles, or fill the missing letter
  (library pictures with 3–6 letter names).
- **Opposites**: a word and picture; find its opposite from three.
- **Read It**: short sentences in two levels; tap a word to hear it, 👆 reads it along
  word by word, then pick the matching picture.
- **New packs with fun facts**: Sea animals (12), Vegetables (11), Vitamins (A, B, C, D,
  E, K: what each does and where it comes from). Pack items can carry `facts`;
  Flashcards "Look & listen" shows and reads them. New Sort It sets: meat eater or
  plant eater, sea or land, fruit or vegetable. Planet pictures redrawn so Mercury,
  Moon, Jupiter and Neptune no longer look alike.
- **Voice**: the parent zone picks the voice and speed; by default the best on-device
  English voice, skipping joke and old robotic voices. Online voices are marked, since
  they need internet and send the words to the voice service.
- Code: `kit/ui/Stars.tsx`, the `.choose` and `.quiz` styles in `styles.css`,
  `speakParts` in `kit/feedback` (speak pieces in turn and highlight each).

### Phase 6 — Patterns, stories and facts ✅
- **Patterns**: "What comes next?" (easy AB/AAB/ABB, tricky ABC/AABB/ABAC/AABC with the
  gap anywhere in the last repeat; the row is read aloud, lighting each thing) and
  "Put in order" (egg to hen, a plant grows, morning to night, the Moon changes…).
- **Make a Story**: six backgrounds drawn as SVG; add emoji stickers (people, places
  and the sticker-book pages), drag them, make them bigger or smaller, turn them round,
  take them away. Work in progress is kept; ⭐ saves a PNG to the gallery. Switching
  background keeps the stickers.
- **Did You Know?**: hear a fun fact with the name hidden and find the picture. Only
  pictures with facts are used, so topics without facts are hidden.
- **Facts** for the Space, Science, My body, Nature, Food, Animals and Vehicles packs
  (Flashcards reads them too). **Read It** gains a third level of two-sentence stories.
- Code: `TopicPicker` takes a `filter`; `src/apps/story/scenes.ts` for backgrounds.

### Ideas backlog
Music/rhythm pad · more facts (computers, home) · story builder: own photos as stickers ·
a "read me a story" activity with page-turning picture books.

## 5. Delivery and installing on the Chromebook

1. Pushes to `main` build and deploy to `https://atulyamdev.github.io/vidya/` via
   GitHub Actions.
2. On the Chromebook, open that address in Chrome → **Install** icon in the address bar
   (or ⋮ → Cast, save, and share → Install page as app). Pin it to the shelf.
3. If the child uses a **Family Link** (supervised) account: allow the site in Family Link,
   then install while signed in as the child.
4. Updates arrive automatically the next time the app is opened online; the app shows a
   small "new version ready" prompt in the parent zone.

## 6. Working style

- One activity per branch / pull request; `main` is always installable.
- Each activity starts as an MVP the child can try within a session, then gets polish
  from watching the child use it.
- New activities follow [ADDING_AN_ACTIVITY.md](ADDING_AN_ACTIVITY.md).
