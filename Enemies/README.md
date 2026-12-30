# ShooterLand Enemies Reference

This folder is the design and implementation reference area for hostile characters in ShooterLand. It is separate from the live enemy code in `game.js` and the HUD planning notes in `EnemyUI/`.

## Enemy design records
Keep one reference per enemy or enemy family, covering:
- Faction, habitat, territory, and home/work location.
- Appearance, scale, movement, health, and combat role.
- Weapons or natural abilities appropriate to the enemy (human gun users, cooks with kitchen tools, dragons with natural attacks, and other themed enemies).
- Patrol, guard, work, rest, alert, attack, hit-reaction, and defeat behavior.
- Animations, sound, effects, drops/reward hooks, and testing notes.

## Bosses and minions
Document each boss separately from its themed minions. Preserve the 12 faction identities and the existing boss/minion testing lineup. Boss lairs belong in their faction territories; do not move or replace existing arenas without approval.

## Shared behavior rules
- Open-world enemies are not survival waves. Defeated enemies stay defeated; world replenishment must not revive the same defeated enemy.
- The five-second upright respawn/recovery rule applies only to enemies in DEV-00 / the Shooting Test Room.
- Keep any future Zombies-style wave mode separate from ordinary open-world encounters.
- Preserve kill points, multipliers, combos, health bars, hit reactions, death animations, and faction-specific visual effects.

## Status
Reference/planning folder. Adding documents here does not by itself add or change live enemy AI or combat code.