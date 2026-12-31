# ShooterLand — Connected World Location Directory
Version: 1.0
Date: 2026-12-25

## Protected Developer Zone (not part of the open-world map)
**DEV-00 — Shooter's Training Grounds / Dev Room**
- Shooting Range
- Weapon Testing
- Combat and movement test space
- Primary developer recovery and verification room
- Must remain a distinct, protected, reliable test area—not merged into a biome, not removed, and not replaced by a boss arena.
- Future world edits must preserve this zone and its access route. Keep a known-good fallback spawn/access path to it.

## Connected World Regions
These regions are the intended connected-world layout. Current implementation status: Metro City is a separate neutral hub stage, while the 11 boss arenas remain separate destinations. Continuous roads/terrain connections from Metro City into every boss region are future work. Names and sublocation IDs are stable references; terrain/buildings can evolve without renaming IDs.

### 01 — Metro City (City Biome)
- 01A — Downtown Streets
- 01B — Central Plaza
- 01C — Apartment Blocks
- 01D — Industrial Backstreets
- 01E — City Gate / Road Junction

### 02 — Chef's Kitchen Kingdom (Chef Boss Biome)
- 02A — Grand Kitchen
- 02B — Oven Hall
- 02C — Chef's Pantry
- 02D — Food Storage Basement
- 02E — Chef Boss Arena
- 02F — Minion Preparation Room

### 03 — Moonfang Forest (Werewolf Biome)
- 03A — Dark Forest Trail
- 03B — Moonlit Clearing
- 03C — Wolf Pack Den
- 03D — Old Watchtower
- 03E — Werewolf Boss Grounds

### 04 — Dragonfire Mountains (Dragon Biome)
- 04A — Volcanic Ridge
- 04B — Lava Caves
- 04C — Ashen Bridge
- 04D — Dragon Nest
- 04E — Dragon Boss Crater

### 05 — Witchwood Hollow (Witch Biome)
- 05A — Cursed Forest
- 05B — Glowing Crystal Grounds
- 05C — Witch Tower
- 05D — Potion Ruins
- 05E — Witch Boss Circle

### 06 — Tycoon Heights (Business Tycoon Biome)
- 06A — Skyscraper Avenue
- 06B — Executive Tower Lobby
- 06C — Luxury Boardroom
- 06D — Rooftop Helipad
- 06E — Tycoon Boss Suite

### 07 — Soundwave District (Studio Engineer Biome)
- 07A — Recording Studio
- 07B — Main Soundstage
- 07C — Equipment Hall
- 07D — Mixing Room
- 07E — Engineer Boss Stage

### 08 — Crip City (Crip Crew Biome / Boss Section 8)
- 08A — Crip Territory Streets
- 08B — Crip Headquarters
- 08C — Block Courtyard
- 08D — Crew Boss Grounds

### 09 — Bloodstone District (Blood Crew Biome / Boss Section 9)
- 09A — Blood Territory Streets
- 09B — Blood Headquarters
- 09C — District Courtyard
- 09D — Crew Boss Grounds

### 10 — The Roach Underground (Giant Roach Biome)
- 10A — Sewer Entrance
- 10B — Nest Tunnels
- 10C — Swarm Chambers
- 10D — Brood Pit
- 10E — Giant Roach Boss Lair

### 11 — Alien Riftlands (Alien Biome)
- 11A — Rift Landing Zone
- 11B — Strange Terrain
- 11C — Alien Reactor
- 11D — Research Outpost
- 11E — Alien Boss Grounds

### 12 — Black Knight Dominion (Black Knight Biome)
- 12A — Outer Dark Forest
- 12B — Fortress Gate
- 12C — Castle Courtyard
- 12D — Throne Room
- 12E — Black Knight Boss Arena

## Build Status — 2026-12-30 (Metro City feature branch)
Metro City now has a separate visual city-hub implementation on the `feature/metro-city-build-2026-12-30` branch: a central plaza and fountain, connected street grid, downtown towers, apartment blocks, industrial backstreets, static parked cars, street trees/lighting, and visual storefronts for weapons, gear, upgrades, and supplies. The Loading Room countdown now targets Metro City, and the phone map menu includes a Metro City destination. Metro City is neutral and does not activate faction boss/minion rosters.

This is a visual environment pass, not a completed shop or multiplayer system. Storefronts are scenery only; purchases/upgrades, walkable interiors, solid building/prop collision, networked multiplayer, and full in-game playtesting remain future work. The existing 11 boss arenas and protected DEV-00 Shooting Test Grounds are preserved. This branch has not been merged or deployed.

## Navigation / Naming Rules
- Use IDs plus names in development requests, e.g. **02C — Chef's Pantry** or **03B — Moonlit Clearing**.
- Every named location must be registered here before it is added or moved in-game.
- Each biome connects through roads, trails, bridges, tunnels, or terrain transitions; avoid isolated map instances for normal exploration.
- Preserve existing boss arenas, minions, machines, props, and playable spots by mapping them to a location ID rather than deleting them.
- Dev Room DEV-00 stays separate from the connected world and is the first place to test builds and recover from issues.
- This directory is the stable location index for the connected world; see Build Status above for what is currently implemented versus planned.
