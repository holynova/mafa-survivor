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
