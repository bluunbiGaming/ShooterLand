# Enemy UI and Open-World Combat Planning

This folder prepares UI and design notes for future enemies. Planning only: it does not add enemies, combat logic, weapons, HUD elements, or AI to the live game.

## Open-world enemy behavior (not waves)
- Enemies live and operate throughout the open world; do not organize their fighting into numbered survival waves.
- Enemies can patrol, work, rest, guard, or interact with their surroundings, then respond to threats and fight naturally when alerted or engaged.
- Defeated enemies stay defeated. Do not revive the same enemy; any world replenishment should happen naturally elsewhere and not as a wave.
- Keep this separate from the Shooting Test Room's existing 5-second enemy respawn behavior.

## Homes, caves, and living places
Enemies should have appropriate places where they live and work—such as houses, kitchens, camps, caves, lairs, or faction bases. Their behavior and UI should reflect the location:
- Show what the enemy or group is doing there (working, guarding, resting, crafting, eating, patrolling, or preparing for combat).
- Give each habitat a fitting identity/status display, such as home/cave name, occupant or faction, activity, alert state, and relevant health/threat information.
- Use contextual UI near the habitat or enemy when useful, plus clear enemy name/type and health indicators during combat. Keep it readable on mobile and out of the player's aiming/control space.
- Enemies should be able to leave their homes/caves, travel through the open world, and fight outside them; their home is their living/work area, not a wave-spawn point.

## Enemy identity drives its combat style
Enemies should fight in a way that fits what they are—not all use the same weapon or attack animation:
- **Human enemies:** guns and human-style aiming, firing, reloading, and cover behavior.
- **Cook enemies:** cookware or kitchen tools as themed weapons, with fitting animations.
- **Dragons:** dragon-appropriate natural attacks and abilities, not human guns.
- **Other enemy types:** recognizable equipment, natural abilities, attack style, and animations that fit them.

## UI elements to plan
- Enemy name/type, health, damage, attack/alert state, and defeated-state feedback
- Habitat/home/cave identity, activity, occupants/faction, and local alert status
- World activity or nearby-threat indicators, without wave counters
- Kill points and combo feedback
- Mobile-friendly placement that does not obstruct aiming, movement, or buttons

## Implementation status
Planning only — wait for the user to request enemy implementation before adding gameplay or UI code.
