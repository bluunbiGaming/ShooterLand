# Main Homeland

Main Homeland is a separate playable copy under `main-homeland/`. The original root shooter game and the permanent Master Bluunbi Room Shooter recovery archive remain separate and untouched.

## Connected 2×2 layout

- Top-left: Home Base — the original Test Room and Transporter Hub.
- Top-right: Bosses Testing — the original boss/minion inspection arena and machine lineup.
- Bottom-left: Player Home — the original personal home, build/placement system, and portals.
- Bottom-right: Earth – City — the original city district, traffic, pedestrians, and daily lighting.

The four districts are joined by walkable road connectors. Crossing into a district activates its environment and local runtime systems; walking onto a connector switches to the outdoor travel environment. District roots remain in the connected world instead of being destroyed and rebuilt at every boundary.

## Integration notes

- The existing map builders are reused rather than replacing the maps with new stand-ins.
- Bosses Testing, Earth City, and Player Home are positioned as separate roots around the original Home Base.
- Bosses Testing characters are parented to the arena root so the full lineup moves with its environment.
- Bosses Testing remains an inspection/test display, matching the source game's behavior.
- Player Home has walk-through exits to both connecting roads; its portals and home placement system remain available.
- The original separate map/travel modes remain available outside Main Homeland.

This is the first zone-integration pass. Browser playtesting is still required to verify collision edges, all machine interactions, portals, furniture placement, traffic, and every transition before calling the world finished.
