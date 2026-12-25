# PLAYER MECHANICS — MASTER BLUEPRINT

Source reference: `bluunbiGaming/BluunbiRoom/recovery/Player Mechanics/PLAYER-MECHANICS-BLUEPRINT.md`

ShooterLand clean test build: white room + one centered player + mechanics only. No maps/worlds, machines, transporters, bosses/minions, story, progression, extra areas, or intro/menu overlay.

## Player and camera
- Real-time 3D third-person character, centered on spawn in a plain white test room.
- Smooth behind-player follow camera, Three.js perspective camera with 68° FOV.
- Camera yaw/pitch look; clamp vertical pitch and keep camera stable behind player.
- Camera-relative movement and character facing follow camera aim.
- Camera sensitivity and movement settings; controlled firing recoil.

## Mobile controls
- Left thumb virtual joystick for movement.
- Right-side drag/look zone for camera aim.
- Shoot/hold-fire button, left/right dodge buttons, reload, and weapon switch.
- Buttons separated, touch-safe, responsive; no overlapping joystick/look zones.
- Desktop fallback: WASD/arrows, drag/right mouse look, click/space fire, Q/E or 1–3 weapon switch, R reload, Shift dodge.

## Character locomotion
- Idle, walk/run, turn, combat stance, and dodge movement.
- Smooth acceleration/turning; avoid sliding/frozen body.
- Short lateral dodge burst with cooldown and stable camera.
- Gun remains attached and correctly posed through movement, dodge, reload, and switching.

## Weapons — test loadout only
- Assault rifle: primary, 30-round magazine, 125 ms reference cadence, projectile speed 36, spread 0.014, recoil 0.022.
- Machine gun: 32-round magazine, 92 ms reference cadence, projectile speed 38, spread 0.032, recoil 0.026.
- Pistol: 15-round magazine, 330 ms reference cadence, projectile speed 34, spread 0.006, recoil 0.018.
- No knife. No other weapons in this test build.
- Visible solid weapon model in hand; two-hand rifle/automatic pose and one-hand pistol grip.
- Switch weapon, show selected weapon and ammo; each gun has distinct model, cadence, recoil, and sound.

## Aim, shooting, ammo
- Camera/crosshair, character facing, gun barrel, and bullet path must agree.
- Aim and fire toward camera look direction; do not shoot vertically or in an unrelated yaw-only direction.
- Visible traveling projectile, muzzle flash, recoil, hit/impact feedback, and damage indicator.
- Firing consumes one round; empty magazine prevents fire and starts reload.
- Reload timer, clear reload feedback, weapon HUD, ammo, health, crosshair, and selected gun.

## Visuals and audio
- Bright plain white room with white floor/walls/ceiling, no map decor or machines.
- Readable player and realistic solid gun silhouettes; stable shadows and lighting.
- Restrained muzzle flash, projectile trails, impact effects; mobile-friendly rendering.
- Distinct weapon firing sounds, reload cue, dodge/action feedback, volume control.

## Stability acceptance checklist
- Mobile and desktop controls work; movement and look can be used together.
- Camera never snaps/flips/sticks; input resets on release, blur, or tab switch.
- Weapon stays attached to hands; gun/crosshair/projectile aim aligns.
- Fire rate, ammo, reload, recoil, projectiles, and hit feedback are consistent.
- No stuck movement/fire, JavaScript errors, or unnecessary start menu.
- Test room is only the white room; player spawns at its center.

This is a mechanics foundation and recovery reference. Keep the BluunbiRoom repo and its master recovery copy untouched.