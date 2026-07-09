# Zen Image Scout

Hold `Ctrl` and hover an `<img>` to see its size. Release `Ctrl`, or move the
mouse off the image, and the overlay disappears. Inspired by the hover-based
inspection approach in [RCNMT/image-scout](https://github.com/RCNMT/image-scout).

## Files

```
manifest.json   # WebExtension manifest (MV3)
content.js      # logic — event handling, size calculation, overlay
content.css     # overlay styling, injected via manifest content_scripts
```

Keep all three files in the same folder — the manifest references the other
two by relative path.

## Behaviour

| Trigger                            | Result                                                |
|-------------------------------------|--------------------------------------------------------|
| Hold `Ctrl` while hovering an image  | Shows the overlay                                       |
| Release `Ctrl`                      | Hides the overlay                                       |
| Mouse leaves the image               | Hides the overlay                                       |
| `Ctrl+Alt+M`                        | Toggles between the two display modes (saved locally)  |

**Two display modes** (`CONFIG.mode` in `content.js`, default `"popup"`):

1. `"popup"` — a small tooltip that follows the cursor, showing **rendered
   size** (as displayed on the page) and **original size** (`naturalWidth`/
   `naturalHeight` of the loaded resource), plus the scale ratio between them.
2. `"corner"` — a fixed panel in the top-right corner showing only the
   **original size**.

Switch the default by editing `CONFIG.mode` in `content.js`, or just press
`Ctrl+Alt+M` while browsing — the choice persists per-browser via
`localStorage`.

## Installing (Zen Browser / Firefox, temporary load for debugging)

1. Open `about:debugging` in the address bar.
2. Click **This Firefox** in the left sidebar.
3. Click **Load Temporary Add-on…**.
4. Select `manifest.json` from this folder.
5. The extension appears in the temporary list. Click **Inspect** next to it
   to open a dedicated debug target for the extension itself.

Notes:

- This is a **temporary** install — it's removed when the browser restarts.
  Reload it from `about:debugging` each session, or use `web-ext run` for
  automatic hot-reload during active development.
- Console output from `content.js` appears in the **regular page's DevTools
  console** (`F12` on the tab you're testing), since it's a content script
  injected into the page — not the extension's background/inspect console.
- After editing `content.js` or `content.css`, click **Reload** in
  `about:debugging` to pick up changes.

## Notes / limitations

- "Original size" reflects the image resource actually loaded by the browser
  (`naturalWidth`/`naturalHeight` of `img.currentSrc`). For `<picture>`/
  `srcset` images serving a smaller variant to your viewport, that's the size
  of the variant that was fetched, not necessarily the largest version that
  might exist on the server.
- Only `<img>` elements are handled, per the original request; CSS
  `background-image` elements are intentionally out of scope.
- No special permissions are required — everything is computed from the DOM.