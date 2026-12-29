# Enemy UI and Combat Planning

This folder prepares the UI and design notes for future enemies that attack the player. This document is planning only; it does not add enemies, combat logic, weapons, or HUD elements to the live game.

## Enemy identity drives its combat style
Enemies should fight in a way that fits what they are—not all use the same weapon or attack animation:
- **Human enemies:** use guns and human-style aiming, firing, reloads, and cover behavior when those mechanics are implemented.
- **Cook enemies:** use cookware or kitchen tools as their themed weapons and attack with fitting animations.
- **Dragons:** use dragon-appropriate attacks and abilities rather than human guns.
- **Other enemy types:** use their own recognizable equipment, natural abilities, attack style, and animations.

Enemy UI should identify the enemy type and communicate its health, damage, attack state, and threat clearly, while matching the game's mobile layout and keeping the player's aiming and controls unobstructed.

## UI elements to plan
- Enemy health bars and damage feedback
- Enemy name/type indicators
- Clear hit, attack, and defeated-state feedback
- Survival wave and remaining-enemy counters
- Kill points and combo feedback
- Mobile-friendly HUD placement that does not block aiming, movement, or buttons

## Survival behavior reference
For the future Black Ops Zombies-style survival mode, defeated enemies stay dead and new enemies spawn in to continue the waves. Do not revive the same defeated enemy.

Keep this separate from the Shooting Test Room's existing 5-second enemy respawn behavior.

## Implementation status
Planning only — wait for the user to request enemy implementation before adding gameplay or UI code.
