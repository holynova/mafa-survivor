# v1.1.1 原素材界面 · 2026-12-25

使用工程已导入的原版图集。来源、坐标和授权范围见 [原素材清单](asset-manifest.json) 与 [授权记录](asset-authorization.json)。v1.1.0 的生成稿已从当前源码移除，旧版铜铸插画也未接入当前界面。下方历史信息仅供追溯。

| 文件或组件 | 取材与处理 |
| --- | --- |
| party.webp | 战士、法师、道士的衣服、武器、动作阴影各四帧，按原始锚点和武器前后顺序合成。每帧 112 × 88，Scale2x 从相邻像素中选色放大至 224 × 176，无损编码。减少动态效果时只显示首帧。 |
| courtyard.webp | 白日门地图以 (1060, 734) 为中心取 1200 × 848 像素，按屏幕比例裁切。 |
| chapters.webp | 真实地图按地面、物件与深度排序绘制。十个 480 × 192 区域按 CHAPTER_PATH 排成两列，用于整装、选章、续玩、暂停与结算。地图导出使用 WebP 质量 84。 |
| wood.webp | 背包内部网格区域取 35 × 35 木纹，无损编码，用于按钮和空格。 |
| 菜单与战斗 | 原始 ui 目录的 panel、chat、board、hp、mp、ornament、close。红球按生命裁切，蓝球常满，幸存者模式不消耗法力。标题排系统楷体，缺字库时回退宋体。 |
| 技能与物品 | 使用 [技能对应表](../tools/skill-icon-sources.json) 的 32 个文件。基本剑术与精神力战法在源包中像素相同。金创药与九个被动属性使用已有物品图，具体对应见 [upgrade-copy.ts](../src/upgrade-copy.ts)。被动属性按物品类别借用原图。 |

缺图保留记录。心灵启示显示「启」，疾行靴显示「靴」，人物仍缺独立头发及部分头盔图层。战斗精灵和地图保持原有渲染精度。后续补图需核对原帧来源，避免自行补画。

**重新导出**　在已有 public/assets/mir 的工作区运行 `node tools/render-mir-menus.cjs`，输出到 [src/assets/native](../src/assets/native)。离线导出使用当前锁文件中 miniflare 带入的 sharp 0.35.2，常规构建直接读取已提交的四个文件。调整职业造型、地图或章节顺序时同步校对导出脚本和截图。

---

# v1.1.0 界面插画与图标

2026-12-25 按项目所有人提出的界面和美术升级需求，在本次会话用图像生成工具制作六张独立原稿。下表记录生成编号与 `src/assets/legend/` 中的交付文件。使用 cwebp 编码，压缩方法为 6。素材随源码保存，构建不依赖原稿路径或在线生成服务。下方旧城铜铸素材记录保留供历史版本查阅。

| 输出 | 生成编号 | 用途 | 编码质量 |
| --- | --- | --- | --- |
| heroes.webp | exec-641f9b6f-58e8-425f-9442-630148abd4b6 | 横版大厅、三职业肖像 | 84 |
| heroes-tall.webp | exec-3c45f257-4bde-4113-8bab-e2669f90cbc0 | 竖屏大厅，宽 880 | 83 |
| title.webp | exec-ddc60651-8990-416c-97a0-7189d4f14215 | 书法标题，宽 1300 | 87 |
| chapters.webp | exec-f1b95078-c714-4e67-97e7-1ad0e47762ec | 1080 方图，2 列 × 5 行，按 CHAPTER_PATH 排列 | 84 |
| skills.webp | exec-c5d929fe-c092-4d51-9926-aa922d525e21 | 768 方图，6 列 × 6 行，前 33 格为 SKILL_IDS，第 34 格为药瓶 | 86 |
| charms.webp | exec-bba78beb-93ff-4df2-87f2-a82c55a7f505 | 512 × 384，前十格按 charmArt 映射，末两格为金币和伤害 | 86 |

更改技能或章节顺序时须同步核对图集格位。合计 1,074,698 字节。无存档的大厅在本组素材中只请求标题和对应方向的主视觉。选章、暂停、结算与续玩共用章节图。灰盒配置替换以上图片。插画仅用于界面，Phaser 的地图、装备外观、怪物、动作、影子、法术与音效仍沿用原始导入链。

排版参考 Xbox 游戏无障碍指南的[文字显示](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/101)与[对比度](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/102)。用暗色遮罩分离背景与文字，同时使用选中轮廓、勾和文字提示。未做完整无障碍合规认证。

# 旧城铜铸界面素材

素材位于 `src/assets/bronze/`，用于连续生存入口的 React 界面。战斗地图、角色和敌人继续由 Phaser 绘制。

## 方案 1 设计稿

选定的方案 1 设计图由本项目会话生成，生成记录为 `exec-e1969729-66ac-4b59-8b52-a769fbdc4ee1`。项目中的切片裁自该图稿，按用途清除了示例文字或数值，并保留了可伸缩边框或透明底。

| 文件 | 用途 |
| --- | --- |
| `lobby-title.webp` | 大厅题字。首屏背景由当前章节的原版游戏场景实时渲染。 |
| `panel-frame.webp`、`panel-surface.webp`、`entry-frame.webp` | 弹窗铜框、内底及列表铜边 |
| `button-gold.webp`、`button-dark.webp` | 主操作与次级操作的按钮材质 |
| `clock-plaque.webp`、`title-plaque.webp`、`result-plaque.webp`、`boss-frame.webp`、`pause.webp` | HUD 和页面标题铭牌、首领框与暂停按钮 |
| `health-orb.webp`、`health-orb-empty.webp` | 生命球的充填和空态 |
| `icon-*.webp`、`skill-cleave.webp`、`skill-firesword.webp`、`charm-edge.webp` | 设计稿里的战士、设置、结算、半月弯刀、烈火剑法和锋锐戒指图标 |
| `illustration-{bairimen,biche,mine,shimu,woma}.webp` | 设计稿对应章节的菜单插画 |

## 现有游戏截图与图集

以下章节缩略图以 alpha.52 的项目手机视口实拍为源，裁切并缩放至 300 × 125。坐标采用原始截图的左、上、右、下顺序，单位为像素。

| 文件 | 源截图 | 裁切 |
| --- | --- | --- |
| `chapter-centipede.webp` | `16-centipede.png` | 0, 74, 310, 204 |
| `chapter-mengzhong.webp` | `15-mengzhong.png` | 24, 476, 384, 626 |
| `chapter-redmoon.webp` | `21-redmoon-valley.png` | 2, 88, 362, 238 |
| `chapter-stone.webp` | `20-stone.png` | 0, 36, 360, 186 |
| `chapter-zuma.webp` | `19-zuma.png` | 28, 67, 388, 217 |

装备页角色正面站姿、武器层及装备槽图标通过 `drawSurvivorArt` 读取当前 Phaser 已加载图集。角色外观与装备来自游戏状态，其来源沿用项目的 [原版素材清单](asset-manifest.json) 和 [授权记录](asset-authorization.json)。

章节页全高底图 `chapter-background.webp` 来自同一组 alpha.52 实拍中的比奇郊外截图。裁下原场景并以附近地面像素覆盖角色、触控圈和浏览器浮标，独立保存为 390 × 708 WebP 供菜单使用。

52 件装备的地面和背包图均有来源。补齐的 8 件使用已固定提交的客户端原版 `DnItems.wil` 与 `Items.wil` 图集，索引核对及源文件哈希记录在 `tools/native-equipment-icons.json`。
