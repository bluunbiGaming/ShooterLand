# ShooterLand Rewards

This folder is the shared foundation for the faction reward system across the connected Master Map and boss encounters.

## Reward tracks
- **Boss-fight rewards:** each faction boss can be registered and its defeat tracked.
- **Futuristic gift boxes:** containers in faction shelters/work areas can be registered and discovery tracked.
- **Faction progress:** query progress per faction or across all 12 factions.

## Current scope
This is a system registry and integration layer. It tracks boss and box records/statuses, but deliberately does **not** award items, currencies, weapons, upgrades, or loot yet. No box-opening UI or inventory has been invented; reward contents and claim rules will be designed later.

## Integration
`rewards.js` exports `FactionRewards` and `REWARD_FACTIONS`. Game code imports it and registers each spawned faction gift box. Boss registration and defeat/discovery hooks are exposed for the later reward flow.

Faction IDs: city, kitchen, forest, dragon, witch, office, studio, blue, red, roach, alien, castle.
