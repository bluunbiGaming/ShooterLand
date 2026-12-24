# BLUUNBI ROOM — Website Starter

**Your Room. Your Games. Your World.**

This is the editable starter project for Bluunbi Room. It is designed as a cinematic gaming-bedroom hub with a computer interface, mini-games, RAM demo currency, achievements, a collection/shop, and a player profile.

## Five room progression

The project is configured for exactly five room tiers, from the starter room to the richest room:

1. The Struggle Room
2. Starter Setup
3. The Upgrade
4. Elite Setup
5. Master Luxury

All five backgrounds should use a consistent wide room composition and camera perspective, with enough open floor space for future visitor movement. Keep the computer setup on the back wall and leave visible wall space for plaques and shelves. **Do not use crowns or crown-shaped artwork anywhere.**

## Add or replace bedroom pictures

1. Open `assets/backgrounds/`.
2. Add your wide JPG, PNG, or WebP room background.
3. Use these filenames (or update `config.js` if you choose different names):
   - `room-1-struggle.jpg`
   - `room-2-starter.jpg`
   - `room-3-upgrade.jpg`
   - `room-4-elite.jpg`
   - `room-5-master-luxury.jpg`
4. The five room entries are already listed in `config.js`. After adding each image, put its path into the matching `file` field and set `defaultBackground` to the first room image path.

Recommended image shape: 16:9 or 16:10, full-room wide view, matching camera angle and layout across all five tiers.

## Add furniture and decorations

Put transparent PNG or WebP item artwork in `assets/items/`. Then add the item to `shopItems` in `config.js`. This starter currently tracks owned shop items, but purchased furniture is not yet rendered as movable image layers in the room; that is a later development step.

## Project folders

- `assets/backgrounds/` — five room backgrounds
- `assets/items/` — transparent furniture and decoration artwork
- `assets/avatars/` — future avatar artwork
- `assets/icons/` — future UI and achievement icons
- `assets/effects/` — future visual effects
- `assets/sounds/` — future sound effects and music
- `games/` — future standalone browser games
- `functions/api/` — Cloudflare Pages Function starter

## Upload to GitHub

Upload the **contents** of this ZIP into the root of your GitHub repository named `bluunbi-room`. Do not upload only the ZIP file.

## Publish with Cloudflare Pages

1. In Cloudflare, open **Workers & Pages → Create → Pages → Connect to Git**.
2. Choose the `bluunbi-room` GitHub repository.
3. Framework preset: **None**.
4. Build command: leave blank.
5. Build output directory: `/` (or `.` if the dashboard asks for a relative directory).
6. Deploy.

Future commits to GitHub will trigger a new Cloudflare Pages deployment.

## Important prototype limitations

- RAM, inventory, player name, and settings are currently saved in browser `localStorage` for this demo.
- This is not yet a secure account system and saves do not sync across devices.
- The included Pages Function and D1 schema are scaffolding, not a completed production backend.
- Multiplayer room visits, live chat, real authentication, server-validated currency, and persistent movable furniture still need implementation.

Never trust browser-only values for real purchases, RAM rewards, achievements, or player identity. Validate important actions on the server before opening the platform to real players.
