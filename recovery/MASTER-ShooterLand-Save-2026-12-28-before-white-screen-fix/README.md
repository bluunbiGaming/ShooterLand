# ShooterLand

ShooterLand is a browser-based 3D shooter project built around mobile-friendly combat controls, weapon testing, enemy encounters, and a connected game world. The project includes both a protected developer test area and the wider Master Map.

## Main game areas

- **DEV-00 — Shooter's Training Grounds:** a separate, protected space for shooting, weapon, movement, and combat testing. Keep this area and its access route available as a reliable developer test and recovery point.
- **Master Map:** a connected world with a central crossroads, road network, Metro City, and themed regions associated with the boss factions.
- **Boss areas and encounters:** boss arenas and their themed enemy groups are part of the game's encounter structure. Preserve their distinct identities and locations when making world changes.
- **Phone map travel:** the in-game phone provides access to the connected Master Map and boss arenas while keeping the developer test grounds separate.

See [WORLD-LOCATION-DIRECTORY.md](WORLD-LOCATION-DIRECTORY.md) for the location IDs, region names, protected-zone rules, and the distinction between the current visual world pass and work that still needs implementation.

## Player, controls, and combat

- Third-person 3D player movement and follow camera.
- Mobile movement joystick, camera-look area, and on-screen combat/action controls.
- Desktop keyboard and mouse fallback controls.
- Weapon handling, aiming, firing, projectiles, recoil, ammunition, reloading, weapon switching, and combat HUD feedback.
- Multiple weapon types, including the assault rifle, machine gun, and pistol test loadout.
- Dodge movement, health and ammunition displays, sound controls, and game settings.
- Enemy factions with bosses, themed minions/generals, and Regular, Specialist, and Heavy troop roles.
- Shared enemy combat behavior and visual feedback, with the five-second upright respawn/recovery behavior restricted to enemies in DEV-00 / the Shooting Test Room.

The player-mechanics blueprint is a useful reference for the original control and weapon-handling goals. It describes an earlier clean white-room test-build baseline; it is **not** a complete inventory of the current maps or game systems. See [PLAYER-MECHANICS-BLUEPRINT.md](PLAYER-MECHANICS-BLUEPRINT.md).

## Project structure and important files

- `index.html` — browser entry point and HUD/interface structure.
- `game.js` — Three.js scene, player, controls, weapons, enemies, maps, and game behavior.
- `styles.css` — layout, HUD, and responsive/mobile presentation.
- `WORLD-LOCATION-DIRECTORY.md` — connected-world location index and build-status notes.
- `PLAYER-MECHANICS-BLUEPRINT.md` — player and combat mechanics reference.
- `.github/workflows/` — GitHub Actions workflow used to publish the site.
- `Recovery/` and `recovery/` — intentionally separate recovery/backup folders. Keep both folders, their contents, and their capitalization distinct; do not merge or rename them.

## Recovery and safe-change rules

1. Before changing project files, create a dated recovery snapshot in the appropriate recovery folder.
2. Keep a known-good copy of the core game files (`game.js`, `styles.css`, and `index.html`) with the snapshot when making a project update.
3. Preserve existing maps, enemy types, weapons, controls, settings, effects, and other working features unless a change is explicitly requested.
4. Make focused edits. Do not replace the project with an older prototype or copy content from another game repository.
5. After a code change, run available syntax/static checks and inspect the changed files.
6. Check the GitHub Actions build and deployment result before describing a change as live. A queued or running workflow is not a completed deployment.

### Latest README-update recovery snapshot

The files as they existed immediately before this README refresh are preserved in [recovery/MASTER-ShooterLand-Save-2026-12-28-before-readme-refresh](recovery/MASTER-ShooterLand-Save-2026-12-28-before-readme-refresh/).

## Current implementation notes

The world directory records the current visual world pass and separately identifies systems that still require implementation or playtesting, including mission progression, fully walkable building interiors, solid wall/prop collision, and enemy faction AI. Treat the directory's build-status notes as the source of truth for what is implemented versus planned; do not assume every listed sublocation or gameplay system is complete.

ShooterLand is its own project. Keep it separate from the BluunbiRoom repository and other game repositories unless an explicit cross-project change is requested.


## Enemy Testing Room
- New phone destination: bright white room with the same 340 × 320 arena footprint as the Shooting Test Room.
- Center machine opens a faction selection and wave test panel on arrival.
- Wave sizes: 10, 20, 100, 200, 300, or 500 cloned faction models; clones reuse source geometry/materials to reduce duplicate GPU memory.
- Behavior options: stand still, chase/run toward player, or attack player in the testing room. Attack mode has a 100-point test-only health counter and resets the player position when depleted.
- Enemy test wave is isolated to this room and clears when the room is left or Clear Enemies is pressed. Existing game enemies/maps are preserved.
- High-count 200/300/500 waves are stress tests and may be heavy on mobile GPU/CPU; real iPhone performance still needs testing.
