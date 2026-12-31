# ShooterLand — MAIN MAP Recovery / Build Specification
Date: 2026-12-30
Repo: bluunbiGaming/ShooterLand

## Safety and preservation
- Keep the previous Master Map/world generation, faction districts, structures, bosses, enemy content, gear, game mechanics, and all other maps intact as recovery material.
- Do not delete, move, overwrite, or duplicate existing faction content while building or expanding Main Map.
- Keep Metro City neutral and commercial: shopping, gear/weapons/equipment buying and upgrade facilities; it is not a faction boss district and should not get faction guard rosters.
- The other 11 faction districts keep their own themed enemy/boss rosters.
- Preserve the Loading Room's staged/background loading intent.
- Any Dev Room performance reductions apply only inside activeStage === -1, never to Main Map or other areas.
- Before each edit, make a separate recovery snapshot/branch. Never overwrite the master recovery baseline.

## Main Map
- The map destination/menu name is MAIN MAP.
- Use the existing full connected-world Master Map builder as the source of world content; do not substitute the small safety spawn platform for the full map.
- Full world includes large terrain, roads, themed faction districts, extensive structures/buildings, homes, workshops, scenery, boss sanctums/pre-boss spaces, and faction content.
- Preserve the existing 12-district layout and current content; expand/detail only without damaging existing placements.
- Retain existing futuristic gift boxes and any present discovery objects; do not assume reward/inventory logic exists unless implemented and tested.

## Player spawn and mobile play
- Spawn player visibly on solid ground at a safe Main Map starting pad.
- Make player model and its descendants visible; reset character pose and grounded state.
- Set camera at spawn, update camera/player world matrices, and ensure the gameplay camera follows the player after entry.
- Keep iPhone/iPad joystick movement, right-thumb camera look, aiming, shooting, and HUD functional.
- Enter Main Map only after the full map builder has completed; show a loading state during construction.
- Confirm the full terrain and player render in mobile Safari before claiming the map is fixed.

## Verification before saying complete
- Confirm GitHub commit and workflow/deployment status; do not claim deployment is verified if no workflow result is available.
- Test Enter Main Map: terrain visible, player visible and grounded, camera follows, controls work.
- Check console/runtime errors and ensure other maps still open.
- Report honestly any remaining unverified behavior.
