# Zen Image Scout

Ctrl + hover an `<img>` to inspect its size. Release Ctrl or move the mouse off
the image and the overlay disappears. Inspired by the hover-based inspection
approach in [RCNMT/image-scout](https://github.com/RCNMT/image-scout).

## Behaviour

| Trigger                          | Result                                              |
|-----------------------------------|------------------------------------------------------|
| Hold `Ctrl` while hovering an image | Shows the overlay                                    |
| Release `Ctrl`                    | Hides the overlay                                    |
| Mouse leaves the image             | Hides the overlay                                    |
| `Ctrl+Alt+M`                       | Toggles between the two display modes (saved locally) |

**Two display modes** (`CONFIG.mode` in `image-scout.uc.js`, default `"popup"`):

1. `"popup"` — a small tooltip that follows the cursor, showing **rendered
   size** (as displayed on the page) and **original size** (`naturalWidth`/
   `naturalHeight` of the loaded resource), plus the scale ratio between them.
2. `"corner"` — a fixed panel in the top-right corner showing only the
   **original size**.

You can switch the default in the file, or just press `Ctrl+Alt+M` while
browsing (the choice persists per-site via `localStorage`).

## Files

```
chrome/image-scout.uc.js   # logic (event handling, size calculation, overlay)
chrome/image-scout.css     # overlay styling
```

## Installing in Zen Browser

Zen mods that touch web content (not just browser chrome) are loaded as a
content script + stylesheet. There are two common ways to get these two files
running in Zen:

### Option A — Zen's "Custom JS/CSS" (fx-autoconfig based mods)

1. Enable custom mods: `zen.mods.enabled` (and, if present in your build,
   `toolkit.legacyUserProfileCustomizations.stylesheets`) via `about:config`.
2. Locate your Zen profile's `chrome` folder
   (`about:support` → "Profile Folder" → `chrome/`).
3. Copy both files into that `chrome/` folder (or a subfolder like
   `chrome/JS/image-scout/`).
4. Add a content-script registration entry to your `userContent.js` /
   mod loader per your fx-autoconfig setup, pointing at
   `image-scout.uc.js` and `image-scout.css`, so they're injected into
   the content (web page) context — not the browser UI. If you're using
   a mod manager (e.g. Sine) that supports a `content` array in its
   manifest, list both files there instead of manually editing
   `userContent.js`.
5. Restart Zen.

### Option B — Universal fallback (works in Zen since it's Firefox-based)

The `.js` file is already written with a valid Tampermonkey/Violentmonkey
`==UserScript==` header (`@match *://*/*`), so the simplest cross-platform
install is:

1. Install the Tampermonkey (or Violentmonkey) extension in Zen.
2. Create a new script and paste in `image-scout.uc.js`.
3. Separately inject `image-scout.css` — either add a small
   `GM_addStyle(cssText)` call at the top of the script with the CSS
   pasted in, or use a userstyle manager (e.g. Stylus) to load
   `image-scout.css` globally.

This avoids touching browser chrome/profile files at all and is the
recommended path if you just want it working quickly.

## Notes / limitations

- "Original size" reflects the image resource actually loaded by the
  browser (`naturalWidth`/`naturalHeight` of `img.currentSrc`). For
  `<picture>`/`srcset` images serving a smaller variant to your viewport,
  that's the size of the variant that was fetched, not necessarily the
  largest version that might exist on the server.
- Only `<img>` elements are handled, per the request; CSS `background-image`
  elements are intentionally out of scope.
- No external permissions or network access are required — everything is
  computed from the DOM.
