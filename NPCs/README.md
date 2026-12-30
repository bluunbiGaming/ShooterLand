# ShooterLand NPCs Reference

This folder is the design and implementation reference area for friendly, neutral, and non-hostile characters. Keep it separate from hostile enemy references in `Enemies/` and from live game code.

## NPC design records
For each NPC, document:
- Name, role, faction or affiliation, appearance, and home/work location.
- Daily routine and world activities (working, crafting, eating, resting, traveling, or guarding when appropriate).
- Dialogue, personality, interaction range, and player-facing prompts.
- Services, missions, trades, information, or other interactions only when explicitly designed.
- Movement, navigation, animation, sound, and testing notes.

## World integration
NPCs should belong naturally in their faction areas and use the appropriate houses, workshops, kitchens, camps, and other structures. Keep them in their designated territories unless travel is part of their behavior. Avoid placing them inside walls or inaccessible structures.

## Status
Reference/planning folder. Adding documents here does not by itself add live NPCs, dialogue, AI, missions, or interaction systems.