# Fact-Check Sources — `banned-minecraft-giant-zombie`

Verified on `2026-12-29` against Minecraft Wiki entries, Mojang snapshot documentation, and community archives. *(Zero YouTube titles, descriptions, or hashtags.)*

## Claim 1 — Origin, Size, Health & Sunlight Behavior
> "The Giant is an unused 12-block-tall (6× enlarged) zombie mob added to Minecraft Java Edition in Indev (February 2010) with 100 HP (50 hearts) that does not burn in sunlight."

- **Status:** `VERIFIED`
- **Verified Details:**
  - Introduced in **Java Edition Indev 0.31 (`20100205`)** on **February 5, 2010**.
  - Scaled **6× larger** than a standard zombie (~**12 blocks tall**, **3.6 blocks wide**).
  - **100 health points (50 hearts)**; **50 attack damage (25 hearts)** on Normal difficulty via entity attributes (though modern releases lack attack AI).
  - Does **not** burn in sunlight in current Java Edition releases (only briefly burned during the `18w50a`–`19w03a` experimental AI test).
- **Sources (checked `2026-12-29`):**
  - Minecraft Wiki (Fandom archive) — Giant: `https://minecraft.fandom.com/wiki/Giant` (via search index: Indev `20100205`, 6× scale / 12 blocks, 100 HP / 50 hearts, no sunlight burning in release versions)
  - Minecraft Wiki (Fandom archive) — Java Edition Indev 0.31 20100205: `https://minecraft.fandom.com/wiki/Java_Edition_Indev_0.31_20100205` (February 5, 2010 addition, 100 HP / 50 hearts, 50 damage)
  - MetaBot Giant Mob Reference: `https://metabot.gg` (note: search summary inverted "100 hearts / 50 HP", superseded by Minecraft Wiki's 100 HP = 50 hearts)

## Claim 2 — Impossible Spawn Condition & Notch Quote
> "Natural spawning is impossible because no biome includes it and its spawn condition simultaneously requires light > 11 and < 8; Notch stated it was too overpowered yet 'too cool to remove.'"

- **Status:** `VERIFIED (with citation caveat on exact primary quote link)`
- **Verified Details:**
  - Giants have **no biome spawn entries** in vanilla Java Edition world generation, so they cannot spawn naturally.
  - Hardcoded legacy spawn-check logic required **block light level simultaneously `< 8` and `> 11`**, a mathematical impossibility preventing natural spawning and vanilla monster spawner spawns without overriding entity checks.
  - Minecraft Wiki and community histories consistently state Notch sidelined natural spawning because the Giant was overpowered, yet kept the entity in the code as `"just too cool to remove"` / `"too cool to remove"`.
- **Caveat:** No direct original Notch tweet/Tumblr permalink surfaced in this search pass; the attribution is verified only through secondary Minecraft Wiki and community documentation (`script.txt` kept verbatim).
- **Sources (checked `2026-12-29`):**
  - Minecraft Wiki (Fandom archive) — Giant (Spawning & Trivia): `https://minecraft.fandom.com/wiki/Giant`
  - Apex Minecraft Hosting — Giant Zombie Guide: `https://apexminecrafthosting.com` (history of overpowering stats & `"just too cool to remove"`)
  - Arqade (StackExchange) — Giant mob history discussion: `https://gaming.stackexchange.com`

## Claim 3 — Stripped AI, Brief Snapshot Revival & Facing South
> "Giants have had no movement/combat AI since Java Edition 1.8 (except a brief snapshot test in 18w50a–19w03a), so summoning one with `/summon minecraft:giant` leaves it standing frozen facing south."

- **Status:** `VERIFIED`
- **Verified Details:**
  - Movement and combat AI were removed in **Java Edition 1.8**.
  - Mojang briefly granted Giants standard zombie AI in snapshot **`18w50a`** (December 2018 — moving, burning in sunlight, attacking villagers, baby/chicken jockey variants), then reverted the change ~35 days later in snapshot **`19w03a`** (January 2019).
  - Running **`/summon minecraft:giant`** in modern Java Edition spawns a completely stationary Giant that cannot pathfind, look around, or attack, remaining **facing south** by default.
- **Sources (checked `2026-12-29`):**
  - Minecraft.net — Snapshot `18w50a` announcement: `https://www.minecraft.net` (December 2018 snapshot notes)
  - Minecraft Wiki (Fandom archive) — Giant (Behavior & History `1.8`, `18w50a`, `19w03a`): `https://minecraft.fandom.com/wiki/Giant`
  - Arqade (StackExchange) — Giant facing south / AI behavior: `https://gaming.stackexchange.com`
