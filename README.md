# Nice Try site code

Custom code for [nicetrychi.com](https://www.nicetrychi.com) (Squarespace).

This used to live in Squarespace → Website Tools → Code Injection → **Footer** (about 350,000 characters on every page). It now lives here and is served from jsDelivr, so browsers download it once and cache it.

## What's where

| Folder | What it is |
| --- | --- |
| `src/` | One file per feature, in the order they run. **Edit these.** |
| `src/manifest.json` | The run order. New files must be added here. |
| `dist/` | Built files the website actually loads. Don't edit by hand. |
| `build.js` | Combines `src/` into `dist/` and minifies it. |

The Code Injection **Header** stays in Squarespace. It's small, and parts of it must run before the page loads: the GA4 internal-traffic setting, the Google tag, business info and the category search descriptions.

## Changing something

1. Edit the file in `src/` (or add a new one and list it in `src/manifest.json`).
2. Run `npm install` once, then `npm run build`.
3. Commit, then create a new release/tag with the next version number, e.g. `v1.0.1`.
4. In Squarespace Code Injection, change the version number in the 4 links (2 in Header, 2 in Footer) to the new one.

Version numbers matter: jsDelivr caches tagged versions permanently, so a new tag is the reliable way to make a change go live everywhere at once.

## Rolling back

Change the version number in Code Injection back to the previous tag. To undo the move entirely, paste the footer backup (kept outside this repo) back into Code Injection → Footer.

## Notes

- Each feature runs inside its own `try { } catch`, so if one breaks, the rest keep working, just like separate `<script>` tags.
- CSS is minified without reordering rules, so the cascade is unchanged.
- Seasonal code to revisit: `49/50-holiday-order-by-messaging` (stops showing after Dec 25, 2026), `54/55-ships-later-products`, `00-free-shipping-minimum` (switches to $125 on Jan 1, 2027).
- Removed in v1.0.0: block 22 (exact duplicate of `20-gift-guide…js`) and block 21 (older copy of `19-gift-guide…css`).
