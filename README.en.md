<p align="right"><a href="README.md">中文</a></p>

<p align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Mafa Survivor — three class cards: red Warrior, blue Wizard, green Taoist, with 10:00 · 12 waves · final boss below">
</p>

<p align="center">
  <a href="https://xiaosang.cc/mafa-survivor/?survivor">▶ Play Online · Survivor Mode</a>
  ·
  <a href="https://xiaosang.cc/mafa-survivor/">Original Mode</a>
  ·
  <a href="https://github.com/holynova/mafa-survivor">GitHub Repository</a>
</p>

Mafa Survivor is a mobile-first browser survivor game: three classes (Warrior, Wizard, Taoist), 33 skills with 8 ranks of growth, 10 maps, skill evolutions and equipment builds. New runs in the local v1.2.0 build last 10 minutes across 12 waves. The game automatically saves one adventure and offers three difficulty levels. An existing second run becomes available when the current run ends. See the [verification notes](docs/QA.md).

## Screenshots

<p align="center">
  <img src="./assets/readme/screenshot-desktop.jpg" width="600" alt="Desktop gameplay: wave 1 in the Biche Wilderness, a level 1 Warrior in the woods surrounded by Scarecrows, Orcs and Poison Spiders, with the skill bar and health/mana orbs at the bottom">
  <img src="./assets/readme/screenshot-mobile.jpg" width="220" alt="Mobile gameplay: the same scene in portrait mode, with potion, equipment and continue buttons at the bottom">
</p>

> Screenshots show alpha.36. The new branch has a redesigned lobby and combat interface.

## How to Play

- **Ten-minute runs** have twelve 50-second waves. The first elite appears at 01:00. Phase bosses can enter at 02:15, 04:30 and 06:45. Defeat the final boss from 08:30 and survive to 10:00. Existing saves keep their original deadlines.
- **Three classes**: Wizard (100 HP, ranged casting and AoE suppression, starts with 火球术 Fireball), Taoist (135 HP, poison/control plus healing and summons, starts with 火符 Fire Talisman), Warrior (185 HP, melee slashes and tough breakthroughs, starts with 半月 Crescent Blade in survivor mode).
- **33 skills, 8 ranks**: ranks 1–6 are base growth, ranks 7–8 specialize per skill (e.g. 火球术 Fireball rank 7: +20% projectile speed; rank 8: up to 4 projectiles).
- **Skill evolutions (9 recipes)**: a skill at rank 8 + its matching charm + an evolution chest evolves it (e.g. 火球术 Fireball → 爆裂火球 Burst Fireball, exploding with splash on hit; 雷电术 Lightning → 雷霆连锁 Chain Lightning, jumping up to 4 enemies). Only enemies that spawn from 04:00 onward can drop evolution chests. Every second elite and every stage boss drops a chest.
- **10 charms**: 火焰戒指 (Flame Ring), 锋锐戒指 (Sharp Ring), 灵魂项链 (Soul Necklace), 疾风项链 (Gale Necklace), 广域护符 (Wide Charm), 长生手镯 (Longevity Bracelet), 拾取护符 (Pickup Charm), 鹰眼戒指 (Eagle Eye Ring), 疾行靴 (Swift Boots), 回春戒指 (Rejuvenation Ring) — stat boosts that also serve as evolution ingredients.
- **10 maps**: chapters unlock out-of-run with 玛法水晶 (Mafa Crystals, 0–27), each with its own monster pool and boss.
- **Manual equipment** is optional at setup or during a pause. Empty slots fill automatically. Compare, swap or sell replacements from a six-slot bag. Overflow stays on the ground.
- **Two modes**: survivor mode (`?survivor`) and the original mode, with separate saves; a fast test mode and test-tools panel are included.

## Maps

| Map | Boss | Unlock (Mafa Crystals) |
| :--- | :--- | :---: |
| 比奇郊外 (Biche Outskirts) | 半兽勇士 (Orc Brave) | 0 |
| 矿洞与骷髅洞 (Mine & Skeleton Cave) | 尸王 (Corpse King) | 3 |
| 沃玛神殿 (Woma Temple) | 沃玛教主 (Woma Lord) | 6 |
| 祖玛神殿 (Zuma Temple) | 祖玛教主 (Zuma Lord) | 9 |
| 盟重土城 (Mengzhong) | 霸王教主 (Overlord) | 12 |
| 蜈蚣洞 (Centipede Cave) | 触龙神 (Venomous Dragon God) | 15 |
| 石阁地宫 (Stone Pavilion) | 白野猪 (White Boar) | 18 |
| 赤月山谷 (Red Moon Valley) | 赤月恶魔 (Red Moon Demon) | 21 |
| 白日门 (White Sun Gate) | 赤月恶魔 (Red Moon Demon) | 24 |
| 石墓一层 (Stone Tomb 1F) | 白野猪 (White Boar) | 27 |

## Skills (33, by class)

- **Wizard (14)**: 火球术 (Fireball), 雷电术 (Lightning Bolt), 火墙 (Firewall), 魔法盾 (Magic Shield), 抗拒火环 (Repelling Flame Ring), 地狱火 (Hellfire), 大火球 (Greater Fireball), 瞬息移动 (Teleport), 爆裂火焰 (Burst Flame), 疾光电影 (Lightning Beam), 地狱雷光 (Hell Lightning), 圣言术 (Holy Word), 冰咆哮 (Ice Roar), 诱惑之光 (Enticing Light).
- **Warrior (6)**: 基本剑术 (Basic Swordsmanship), 攻杀剑术 (Slaying Swordsmanship), 刺杀剑术 (Thrusting Swordsmanship), 半月弯刀 (Crescent Blade), 野蛮冲撞 (Savage Charge), 烈火剑法 (Blazing Sword).
- **Taoist (13)**: 治愈术 (Healing), 精神力战法 (Spirit Swordsmanship), 施毒术 (Poisoning), 灵魂火符 (Soul Fire Talisman), 召唤骷髅 (Summon Skeleton), 隐身术 (Invisibility), 集体隐身术 (Mass Invisibility), 幽灵盾 (Ghost Shield), 神圣战甲术 (Sacred Armor), 心灵启示 (Mind Revelation), 困魔咒 (Demon Binding Curse), 群体治疗术 (Mass Healing), 召唤神兽 (Summon Divine Beast).

## Run Locally

Phaser + React + TypeScript + Vite; assets must be imported first (original Mir2 images, maps and WAV files, sources recorded):

```sh
npm ci
python3 -m venv .venv
.venv/bin/pip install -r tools/requirements.txt
.venv/bin/python tools/import-assets.py
npm run dev
```

Checks and tests: `npm test` (vitest), `npm run build` (type checking + build). See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for development notes, [docs/STATUS.md](docs/STATUS.md) for progress, and [docs/ACCEPTANCE.md](docs/ACCEPTANCE.md) for acceptance criteria.

## Tech

- Phaser 3.90 (game rendering) + React 19 (UI) + TypeScript 5.9 + Vite 7 + zod (data validation) + idb (saves).
- Numbers and content live in `src/content.ts` (maps / equipment / monsters), `src/spells.ts` (33 skill definitions), `src/skill-growth.ts` (ranks 1–6), `src/survivor-growth.ts` (ranks 7–8 specialization), `src/survivor-evolutions.ts` (9 evolution recipes).
- Assets: registered original Mir2 images, maps and WAV files (sources and project authorization in `docs/asset-authorization.json`; mir2x_res license in `docs/licenses/`).

```
index.html                  Entry
src/main.tsx                React entry
src/App.tsx                 Original mode app
src/SurvivorApp.tsx         Survivor mode app
src/game.ts                 Game core (combat / waves / saves)
src/renderer.ts             Phaser rendering
src/content.ts              Maps / equipment / monsters / numbers
src/spells.ts               33 skill definitions
src/skill-growth.ts         Skill ranks 1–6
src/survivor-growth.ts      Skill ranks 7–8 specialization
src/survivor-evolutions.ts  9 evolution recipes
src/survivor.ts             Survivor mode rules (10 min / 12 waves / elites & bosses)
src/classes.ts              Three class stats
tools/import-assets.py      Asset import script
```
