# Adding an activity

1. **Branch:** `git switch -c app/<id>` (e.g. `app/jigsaw`).
2. **Folder:** create `src/apps/<id>/index.tsx` that default-exports the activity component.
3. **Register:** add an entry to `src/apps/registry.ts` (id, title, icon, colour, ages,
   subjects, `usesLibrary`, lazy `load`).
4. **Icon:** add `public/icons/apps/<id>.svg` — simple, bold, recognisable without text.
5. **Reuse the kit** before writing new code: `kit/canvas`, `kit/library`, `kit/ui`,
   `kit/feedback`, `kit/storage`. If something is generally useful, put it in `kit/`.
   Handy pieces:
   - `PicturePicker` (choose one picture) and `TopicPicker` (choose a whole group;
     `filter` keeps only some pictures, e.g. ones with facts) in `kit/library`
   - `PaintStudio` in `kit/canvas` for anything you draw or colour on
   - `shuffle` / `sample` in `kit/random.ts`
   - `playSound` (`tap`, `pop`, `flip`, `oops`, `cheer`…), `speak`, `speakParts`
     (read pieces in turn, highlighting each) and `confetti` in `kit/feedback`
   - `Stars` in `kit/ui/Stars.tsx` for a round's score; the `.choose` (mode/level
     buttons) and `.quiz` (question + choices) layouts in `styles.css`
   - `facts` on library pictures (built-in packs) for things worth saying about them
   - the `done-bar` / `done-inline` classes for "Play again" at the end of a game
   - `recordFinish(activityId, { item, title })` from `kit/progress` when the child
     finishes something: it earns a sticker and shows on the parent Progress page
6. **Check the kid-safe rules** (see [PLAN.md §3](PLAN.md#kid-safe-ux-rules)):
   - [ ] Touch targets ≥ 64 px; usable with a finger and a stylus
   - [ ] Playable without reading (icons, colour, spoken prompts)
   - [ ] Home button always visible; no dead ends
   - [ ] No network calls; works offline
   - [ ] Progress/artwork saved through `kit/storage`; finishes reported with `recordFinish`
7. **Test** in Chrome device mode at 1366×768 landscape and in tablet portrait, then on
   the Chromebook itself.
8. **Ship:** bump `version` in `package.json` (it shows on the launcher), open a pull
   request; merging to `main` deploys it.
