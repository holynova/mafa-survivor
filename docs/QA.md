# v1.6.0 进化反馈与路线追踪 · 2026-12-26

- 运行 pnpm test --maxWorkers=1。141 个文件共 1451 项。新增覆盖选前推演无副作用、多配方选择、满栏、追踪与主修共存、旧开箱、七级与八级紫电延时伤害、暂停恢复和重修清除。
- pnpm run assets:check、pnpm run assets:visual-check、pnpm run build 通过。类型检查包含在构建中。主脚本压缩前约 1983 kB，gzip 578 kB，仍有体积提示。预览复用现有图集，未新增整份游戏包或录制视频。
- Vite 端口 5178。为 PLAYWRIGHT_PATH 设置本机 Playwright 包路径后，运行 node tools/test-evolution-ui.cjs。覆盖 1280×800、844×390、320×568、390×844。测试在隔离存档中选择强化、查看招式时按数字键、关闭对照、触发庆祝、重播、查看指定技能详情、追踪下一条路线、切换设置、保存续玩及实战紫电伤害。
- 用 node tools/test-survivor-ui.cjs 复测原大厅和新手卡片，用 node tools/test-woool.cjs、node tools/test-branches.cjs 复测十招和分支。node tools/test-field.cjs 检查图鉴、主修替换、法术与音乐。node tools/test-survivor-slots.cjs 检查标签页接管、老记录、放弃、容量不足与通关清档。浏览器为本机 Chrome，手机尺寸是模拟，未验证实体手机。
- 三职业普通局固定策略 18 局，17 局通关。首次进化 03:00 至 04:39，中位数 03:19。比奇战士种子 176 在 03:12 被半兽勇士近战击倒，与 v1.5.0 同样。另测法师雷电起手、指定紫电分支，6 局均获得紫电并通关，首次进化 03:08 至 03:36。两组共 231 次存档检查。模拟可读战斗状态，不能据此推算真人胜率。
- 结果保存在 .artifacts/v16，旧脚本输出也会写入 .artifacts/mir、.artifacts/field-guide、.artifacts/v15。dist 和 .cache/game-public-build 可用 pnpm run build 重建。以下命令可重跑两组模拟。

```sh
node tools/simulate-survival.mjs --strategy=dual --maps=biche,mine --seeds=42,176,17 --hunt-elites --seek-experience --seek-chests --use-recovery --check-save --out=.artifacts/v16/tempo.json
node tools/simulate-survival.mjs --strategy=dual --maps=biche,mine --roles=wizard --starter=alternative --main-skills=lightning,explosion --alternate-branch=lightning --seeds=42,176,17 --hunt-elites --seek-experience --seek-chests --use-recovery --check-save --out=.artifacts/v16/dragon.json
```

# v1.5.0 传世绝学 · 2026-12-26

- pnpm test --maxWorkers=1 全量 140 个文件、1444 项通过。pnpm run assets:check 核验补充图集 1383 帧、18 个图标。pnpm run assets:visual-check 无失败。pnpm run build 通过，主包压缩前 1966 kB、gzip 571 kB，仍有分块体积警告。
- 本地 Vite 使用 127.0.0.1:5178。将 PLAYWRIGHT_PATH 指向本机 Playwright 后，执行 node tools/test-branches.cjs 检查新七招命中、八只骷髅、指定分支、开箱和刷新恢复。node tools/test-woool.cjs 复测原三招。node tools/test-survivor-ui.cjs 覆盖 320×568、390×844、844×390、1280×800。node tools/test-field.cjs 检查战场、图鉴和音频，本轮为较慢的资源加载放宽了该浏览器脚本的等待时间，另存到 .artifacts/v15/field.cjs。演武场与原三招独立入口另用该目录的 gallery.cjs 和 try.cjs 检验。测试均使用临时浏览器环境。
- 三职业、比奇与矿洞、三组种子共 18 局模拟，17 局在 03:00 至 05:00 首次进化，中位 03:19。比奇战士种子 176 于 03:12 被近战击倒。指定分支另跑八局，抱月刀成型 3/4，强化骷髅术成型 4/4。战士同一种子重复早死，道士有一局成型后在 08:49 阵亡。合计 242 次存档检查。固定策略和重复种子仅用于回归，不能推算玩家胜率。
- 普通局复测命令为 node tools/simulate-survival.mjs --strategy=dual --maps=biche,mine --seeds=42,176,17 --hunt-elites --seek-experience --seek-chests --use-recovery --check-save --out=.artifacts/v15/tempo.json。分支局改用种子 42,176 和独立输出文件。战士追加 --roles=warrior --main-skills=cleave,thrust --alternate-branch=cleave --starter=default。道士追加 --roles=taoist --main-skills=skeleton,talisman --alternate-branch=skeleton --starter=alternative。
- .artifacts/v15 留存截图、测试日志和模拟结果，现有环境可用 bash .artifacts/v15/balance.sh tempo、bash .artifacts/v15/alt.sh 和 python3 .artifacts/v15/stats.py tempo warrior taoist 复测。旧用例输出在 .artifacts/field-guide 和 .artifacts/mir。dist 与 .cache/game-public-build 可用 pnpm run build 重建。public/assets/field 是运行必需的本地图集，按 STATUS.md 的说明备齐两个源项目后用 pnpm run assets:field 重建。

# v1.4.0 传世三式 · 2026-12-26

- 最后一次调整后首次全量运行通过 1427/1428 项，一项长局超过 20 秒。高负载下重跑全量时长局与矿洞也发生超时。保留原有限制，分别单跑 tests/long-run.test.ts 和 tests/mine-combat.test.ts，4/4 与 13/13 项通过。日志为 test-final.log、full-retry.log、long-retry.log、mine-retry.log。
- 三职业测试使用各自角色真实开局，在隔离上下文内设置技能等级、护符与金箱，触发进化后模拟命中，检查伤害记录和原版帧加载，再经保存、回大厅和刷新复查。浏览器命令为 node tools/test-woool.cjs、node tools/test-field.cjs、node tools/test-survivor-ui.cjs，按需设置 PLAYWRIGHT_PATH。通用界面复测含 320×568、390×844、844×390、1280×800。
- 本轮运行 pnpm test --maxWorkers=1、pnpm run assets:check、pnpm run assets:visual-check、pnpm run build。补充校验覆盖五种怪物与四套法术的 1224 帧和 9 张图标，校验文件大小、帧索引、裁切矩形和图标格式。基础原图另走原有脚本。
- 进化路线模拟用 node tools/simulate-survival.mjs --roles=wizard --maps=biche,mine --main-skills=beam,fireball --strategy=dual --seeds=42,176,17,23,905,2026 --hunt-elites --seek-experience --seek-chests --use-recovery --check-save。战士用 warrior、thrust,cleave，道士用 taoist、skeleton,talisman，各用 42、176 两组种子。机器按两技能均分升级，结果不能当作真人胜率。初始法师两图四局均未进化，单纯提高精英瞄准优先级会损失清群能力，最终保留密集射线并在四级追加落雷。
- 最终模拟中，法师 12 局有 10 局获得狂龙紫电、7 局通关，战士 4 局均获得雷霆剑法、2 局通关，道士 4 局有 2 局获得幽冥火咒、1 局通关。20 局共经历 158 次存档检查。比奇的召唤路线在这两颗种子下均未成型，仍需真人复核。
- 本地场景 tools/woool-trial.html?survivor&skill=dragon、thunder、curse 隔离 localStorage。三个入口均通过浏览器点击继续并记录到对应进化伤害。截图、模拟日志和脚本保留在 .artifacts/field-guide。重跑 bash .artifacts/field-guide/retest.sh bolt 测法师，bash .artifacts/field-guide/simulate.sh 测三职业双种子，node .artifacts/field-guide/try.cjs 测三个本地入口。

# v1.3.0 进化图鉴与首领招式 · 2026-12-26

- pnpm test --maxWorkers=1 通过 138 个文件、1418 项测试。新增覆盖 27 种招式蓄力与读档、五套八方向动作序列、经典电系帧序和光束长度。运行 pnpm run assets:check、pnpm run assets:visual-check、pnpm run build。基础素材校验不含补充图集。
- 用 PLAYWRIGHT_PATH 指向可用的 Playwright，运行 node tools/test-field.cjs、node tools/test-survivor-ui.cjs。独立 Chrome 上下文，验证点击播放、三职业配方图标解码、键盘移动、缺一级及已寄存、横竖切换、原图怪物、地形遮挡、药品和电系技能。调试画面冻结模拟并设定阵容，不能代表自然掉落率。产物在 .artifacts/field-guide，通用 UI 脚本默认另存 .artifacts/mir。

# v1.2.6 敌群节奏与绝境突围 · 2026-12-26

- 设计参考[风与叶兮的讲解视频](https://www.bilibili.com/video/BV1qTk8zME9k/)。约 02:00 有效伤害，03:14 强化缓冲，03:50 补给，04:07 围困救急，05:30 按构筑判断收益，06:30 防止反馈失控，07:52 无渲染模拟。按十分钟制调整。刷怪只改变普通怪下一次入场的间隔，单体属性不接收反馈，溢出伤害、精英和首领伤害、援军不计入清怪量。每次最高上调 5 个百分点、下调 10 个百分点。救急限一次，不抵消致命伤。
- 比奇标准难度，种子 176、42、17、23，各职业四局。站桩 0/12、固定绕圈 6/12、主动走位并捡取资源 9/12。前两者自动选卡，不主动喝药。用 `node tools/simulate-survival.mjs --movement=idle --strategy=dual --seeds=176,42,17,23` 复测，绕圈改用 `--movement=circle`。
- 比奇和矿区主动策略共 36 局（包含上面 12 局），27 局通关。战士 7/12、法师 9/12、道士 11/12。6 局触发突围，33 局至少进化一次，首次进化中位数 208.6 秒，331 次存档检查。相同的两图旧基线种子 176、42 原为 9/12，新版该子集 6/12。不要把种子和机器人策略的差异解释为真人胜率。
- 复测用 `node tools/simulate-survival.mjs --maps=biche,mine --seeds=176,42,17,23,905,2026 --strategy=dual --hunt-elites --seek-experience --seek-chests --use-recovery --check-save`。本次未对十张地图逐一实玩。
- `pnpm test --maxWorkers=1` 通过 137 个文件、1,415 项。并行时经典模式长局测试曾超出 20 秒，原超时设置下单独与串行均通过。复盘计入突围治疗后，相关 6 文件 45 项复测通过。生产构建与原版素材校验通过，仍有大包和 Zod 注释警告。
- Chrome 320×568、390×844、844×390、1280×800 验证开局、移动、保存续玩、选卡与技能升级。另在隔离会话构造残血围困、已存金箱和六级火球，核对突围、进化、保存与刷新后缓冲期及突围次数。截图、模拟、复测脚本在本机 `.artifacts/video-balance/`，不进入构建产物。

# v1.2.5 双召唤成长、精英范围与脚下提示 · 2026-12-25

- pnpm test 通过 136 个文件、1,402 项。覆盖两条召唤成长线、技能升级后的补召、十二宠读档、低级旧档超额处理、无描边填色、脚下提示、精英近战与远程技能范围。pnpm run build、pnpm run assets:check、pnpm run assets:visual-check 通过，构建仍有大包与 Zod 注释警告。
- 比奇、矿区、赤月三个职业，普通难度，种子 176、12、99。固定策略 20/27 局通关，221 次存档检查。另用道士骷髅起手、双召唤主修，9/9 局通关，89 次存档检查。都升满了两项技能，只有 3 局在决战首帧满编。阵亡与补召会影响实际在场数量，脚本通关率不能代表真人胜率。
- 复测用 `node tools/simulate-survival.mjs --strategy=dual --seek-experience --seek-chests --use-recovery --focus-evolutions --hunt-elites --maps=biche,mine,redmoon --seeds=176,12,99 --difficulty=normal --check-save --trace-final-boss --out=.artifacts/legion/wide.json`。第二组追加 `--roles=taoist --starter=alternative --main-skills=skeleton,beast` 并改名为 pack.json。
- 在 Chrome 1280×800、390×844 隔离会话中核对首领交叉与狂暴三线、半兽勇士宽火道、D+S 移动、S 侧移脱离后无扣血和普通存档标记。已查看人物脚下、地面、树冠、无边框火阵和升级卡截图。手机另核对 1、3、5 级和进化、决战试玩的骷髅与神兽数量，依次为 1+1、3+2、5+3、8+3、8+4。给出一级骷髅升级卡并点击，确认第二只入场。测试会话已关闭。
- 复测日志与截图在 `.artifacts/legion/`。本机开发服务运行时，用 `node .artifacts/legion/check.cjs` 和 `node .artifacts/legion/growth.cjs` 重拍。

# v1.2.4 最终首领与精英强化 · 2026-12-25

- pnpm test 通过 136 个文件、1,393 项。覆盖运动预判、转向脱离、交叉单次命中、狂暴三线缺口、视线与墙体截断、攻击并发、技能中续玩、反击窗口和旧规则。pnpm run build、pnpm run assets:check、pnpm run assets:visual-check 通过。构建仍有 Zod 注释和大包警告。
- 比奇、矿区、赤月，三个职业，普通难度，种子 176、12、99。改前 26/27 局通关，改后 22/27，其中法师 9、战士 5、道士 8。通关局最终首领最后一次存活采样距 510 秒的中位数约从 38 秒增至 61 秒，采样间隔约一秒。新版脚本能识别新增的火道，24 局实际受到裂阵伤害，4 局死于裂阵。脚本表现不能直接推算真人胜率。
- 其余七图各职业用种子 176，16/21 局通关。新版合计 38/48 局通关，432 次存档检查，未见决战超时。赤月恶魔提升 18% 生命的中间方案曾在赤月有两局超时，最终将其增幅降至 7%。
- 复测命令为 `node tools/simulate-survival.mjs --strategy=dual --seek-experience --seek-chests --use-recovery --focus-evolutions --hunt-elites --maps=biche,mine,redmoon --seeds=176,12,99 --difficulty=normal --check-save --trace-final-boss --out=.artifacts/pressure/final.json`。另一次换用 `--maps=woma,zuma,mengzhong,centipede,stone,bairimen,shimu --seeds=176`，输出 remaining.json。基线在 00c3095 用第一组命令复测。
- Chrome 1280×800 和 390×844 隔离会话点「继续」，八只召唤物进入 08:30 决战。D+S 走位、交叉追击、近身反击、手动设半血后的三线预警均已检查。另设 01:00 半兽勇士，按 S 离开火道，确认落地未扣血。已查看地面、人物、树冠与火焰层次，返回普通入口时存档标记仍在。测试会话已关闭。
- 本地截图和日志在 `.artifacts/pressure/`。开发服务运行时，以 `node .artifacts/pressure/check.cjs` 在本机重拍，试玩页本身不进入生产构建。

# v1.2.3 进化节奏 · 2026-12-25

- pnpm test 通过 135 个文件、1,387 项。pnpm run build 和 pnpm run assets:check 通过，主包仍有体积警告。覆盖 02:00 前后击杀、精英与首领掉落、召唤单位排除、存箱续玩、重复拾取、双配方选择、主修与护符提示、二十分钟旧档。
- 27 个普通难度样本使用比奇、矿区、赤月，三个职业，种子 176、12、99。旧版 20 局进化，首次进化中位时间 304.4 秒，4 分钟内 0 局。新版 27 局进化，首次进化中位时间 204.6 秒，4 分钟内 25 局，21 局至少进化两项，264 次存档检查。中位数只含完成进化的场次。按新规则更新了模拟器的主动存箱与护符选择时机，模拟优先追精英、经验与进化。新版脚本通关 26/27，需实玩评估后半程压力，不代表真人胜率。
- 复测用 node tools/simulate-survival.mjs --strategy=dual --seek-experience --seek-chests --use-recovery --focus-evolutions --hunt-elites --maps=biche,mine,redmoon --seeds=176,12,99 --out=.artifacts/evolution/final.json --difficulty=normal --check-save。历史对照使用 a583d2f 同参数，输出 before.json。
- Chrome 隔离会话 390×844。法师固定战场 D 键拾取金箱、存档回大厅再继续、6→7 自动进化、第二个金箱手选雷霆连锁通过。道士开发试玩 W 键拾取金箱，手选圣兽并恢复战斗通过。已查看方向提示、存箱状态、人物地面、树冠、两类升级卡截图。测试会话关闭。截图和模拟日志在 .artifacts/evolution/，当前机器可在开发服务下运行 node .artifacts/evolution/qa.cjs 和 node .artifacts/evolution/demo.cjs 重建截图。

# v1.2.2 道士双召唤 · 2026-12-25

- pnpm test 共 134 个文件、1,380 项通过。覆盖各级上限、满编停止、单只补位、狭窄地形、八只读档、经典模式。pnpm run build、pnpm run assets:check 通过，主包体积仍有警告。开发用 tools/summon-trial.html 不进入生产构建。
- Chrome 390×844 与 1280×800 隔离会话。先向普通存档键写入测试标记，打开 /tools/summon-trial.html?survivor，点「继续」后显示 6/6、2/2，按 S 移动。模拟阵亡并将补召冷却设为 1.5 秒，核对计数从 5/6 恢复至 6/6。回到普通入口后原标记未变。截图检查人物、树冠遮挡、原色召唤物与地面。脚本和截图保留在 .artifacts/summons/，本机复测用 node .artifacts/summons/qa.cjs 和 node .artifacts/summons/desktop.cjs。
- 道士普通难度固定策略骷髅起手，种子 176、12、99，比奇、矿区、赤月各通关 2/3，合计 86 次存档检查。样本只反映脚本走位和养成。复测用 node tools/simulate-survival.mjs --roles=taoist --starter=alternative --strategy=dual --seek-experience --seek-chests --use-recovery --focus-evolutions --hunt-elites --maps=biche,mine,redmoon --seeds=176,12,99 --out=.artifacts/summons/paired.json --difficulty=normal --check-save。

# v1.2.1 人物碰撞 · 2026-12-25

- pnpm test 共 133 个文件、1,371 项通过，含 12 项碰撞回归。pnpm run assets:check 和 pnpm run build 通过，主包仍有体积警告。
- Chrome 隔离会话在 390×844 比奇战场停用双方攻击，放置静止半兽人。按住 D，战士前进 46 像素后与怪物保持 24 像素间距，生命 185 → 184，来源为 orc:contact。转按 S 后拉开至 108 像素以上，未再次扣血。检查人物、怪物、地面、树冠遮挡与伤害飘字。四视口界面与多标签存档、旧档、重开、死亡、胜利回归通过。
- 固定策略普通难度模拟 27 局，214 次存档检查。比奇、矿区、赤月分别通关 5、4、4 局（各 9 局）。法师、战士、道士分别通关 6、5、2 局（各 9 局）。战士比奇首轮 0/3，最后 2/3。模拟器沿用原走位策略，可能尝试穿怪，不能据此推算真人胜率。道士在矿区和赤月各 0/3，后续优先实玩。
- 复测用 node tools/simulate-survival.mjs --strategy=dual --seek-experience --seek-chests --use-recovery --focus-evolutions --hunt-elites --maps=biche,mine,redmoon --seeds=176,12,99 --out=.artifacts/contact/final.json --difficulty=normal --check-save。截图和过程日志在 .artifacts/contact/，当前机器可用 node .artifacts/contact/qa.cjs 复测碰撞，常规回归为 node tools/test-survivor-ui.cjs 和 node tools/test-survivor-slots.cjs。

# v1.2.0 十分钟战局 · 2026-12-25

- 132 份测试文件共 1,359 项通过。pnpm run build 通过，主包仍有体积警告。pnpm run assets:check 和 pnpm run assets:visual-check 通过，核验 954 帧已有魔法。未新增贴图。
- Chrome 隔离上下文实测 320×568、390×844、844×390、1280×800。出战、移动、暂停、恢复、装备面板、技能图鉴和升级卡通过。升级界面夹具从真实候选池指定取样，消除随机抽取偶尔缺项的失败。多标签交接、过期写入、旧档恢复、配额回滚、重开、死亡与胜利清理通过。构建产物模拟清单和图集失败后重试通过。
- 390×844 勾选手动换装，局内注入法师武器掉落，点击背包换上、换回位置核对及回收。用固定战场核对横扫、冲锋、跃击、毒雾、喷毒蓄力与树冠遮挡。推进时钟经过 08:30、10:00，核对首领与超时结果。单元测试覆盖背击躲避、充能中存档、墙体截断、近身加成、满包叠加掉落与回收防重复。
- 标准难度十章、三职业、种子 176、12、99 共 90 局。通关 74 局，首次升级平均 10.36 秒。法师 28/30、战士 26/30、道士 20/30。比奇 8/9、矿区 7/9、沃玛 7/9、祖玛 6/9、盟重 8/9、蜈蚣洞 9/9、石阁地宫 9/9、石墓一层 7/9、白日门 8/9、赤月 5/9。轻松和炼狱仅测比奇及矿区，种子 176、12，分别通关 12/12、7/12。114 组唯一场景累计 1,075 次快照检查。神兽压制范围调整后重跑所有道士场景，其余职业沿用同一规则下的样本。固定策略启用自动换装和主动拾取，数据不代表真人胜率或真机帧率。
- 复测命令为 node tools/simulate-survival.mjs --strategy=dual --seek-experience --seek-chests --use-recovery --focus-evolutions --hunt-elites --maps=biche,mine,woma,zuma,mengzhong,centipede,stone,shimu,bairimen,redmoon --seeds=176,12,99 --difficulty=normal --check-save --out=.artifacts/ten/normal.json。界面回归用 node tools/test-survivor-ui.cjs、node tools/test-survivor-slots.cjs 和构建后的 node tools/test-survivor-loading.cjs。截图与模拟暂存 .artifacts/ten/ 和 .artifacts/mir/。

# v1.1.1 原素材界面本地验收 · 2026-12-25

- 130 份文件、1,349 项测试通过。素材检查和视觉检查通过，含 2,720 个人物组合、5,168 帧武器和 10,426 帧阴影。视觉检查核验原图，另对四个菜单衍生文件连续导出两次，比对摘要一致。灰盒和普通生产构建通过，仍有主脚本体积警告。
- 在 320 × 568、390 × 844、844 × 390、1280 × 800 的 Chrome 隔离会话运行 `node tools/test-survivor-ui.cjs`。验证大厅素材请求、出战、十章、移动、红蓝球资源、暂停保存、技能图鉴原图解码、缺图文字、续玩、装备、强化与重掷。截图在 .artifacts/mir。另查横屏站位、窄屏武器边界、大字、减少动态效果、低血量六技能、战败、加时和胜利跳转。
- `node tools/test-survivor-slots.cjs` 验证多页接管、旧档恢复、重开取消、写入失败回滚、放弃和结算。`node tools/test-survivor-loading.cjs` 验证生产包清单与图集失败重试、静音出战、法师矿洞续玩与经典入口。三个脚本均可用 PLAYWRIGHT_PATH 指向已有 Playwright。
- 本地生产包通过键盘和模拟触屏输入触发比奇战士升级、赤月法师自然死亡。复查角色、毒蜘蛛、地面、树冠遮挡。该轮发现疾行靴占位误读等级，修复后已增加浏览器断言。胜利、加时和满技能用构造状态触发。未做真机、完整二十分钟通关或线上加载测试。

# v1.1.0 本地界面验收 · 2026-12-25

- 130 份文件共 1,349 项测试通过，含同场景重新开局的按键重置。首次存档回归遇到出战后首个方向键丢失。将局次、地图输入重置移至状态变化时，取消绘制首帧的重复重置。修复后四种视口均检测到按键后角色坐标变化。
- `pnpm run assets:check` 和 `pnpm run assets:visual-check` 通过。后者检查导入的原版帧。独立的插画和图标另用 Chrome 截图检查。灰盒构建、TypeScript 和生产构建通过。生产样式表 gzip 约 27.4 kB，主脚本仍有分块体积警告。
- 在开发服务上运行 `node tools/test-survivor-ui.cjs`，可通过环境变量 `PLAYWRIGHT_PATH` 指向已安装的 Playwright。Chrome 视口为 320 × 568、390 × 844、844 × 390、1280 × 800。检查无存档大厅的两张新图片请求、出战位置、选章、移动、暂停保存、三职业共 33 个图标位置、继续、装备、强化和重掷位置。截图写入 `.artifacts/legend/`。另测大字、减少动态效果、低血量和六个技能。小屏长列表仍需滚动。
- `tools/test-survivor-slots.cjs` 验证双页接管、旧档恢复、取消重开、写入失败回滚、放弃和结算。`tools/test-survivor-loading.cjs` 验证生产包资源清单与图集重试、静音出战、法师矿洞续玩和经典入口。测试使用隔离会话。
- 生产构建以正常按键和触屏输入触发比奇战士升级，赤月法师自然死亡。指定的强化组合、满技能、加时及胜利跳转通过开发环境构造状态。查看地图、遮挡、角色和怪物截图，未发现新增接缝或缺帧。本轮未在手机真机验收，未完整打满二十分钟，未测公网加载耗时。

# v1.0.1 单局续玩 · 2026-12-25

- 130 份测试文件共 1,348 项通过。原版资源清单、TypeScript 和生产构建通过。Vite 仍提示主脚本超过 1,600 kB。
- 用独立 Chrome 会话和 390 × 844 触屏视口运行 `tools/test-survivor-slots.cjs`。验证移动、离开、刷新、暂停期间跨过 5 秒定时器、两个页面双向接管、延迟的存储事件和旧页离开。旧页返回大厅，不再出现冲突弹窗，进度未回退。
- 在旧版复现脚本中，另一页暂停后，空闲大厅等待 5 秒和重新加载后再次等待 5 秒均不再锁住。战斗中直接刷新连续测试三次，恢复后均为暂停，时钟未回退。此测试覆盖正常导航，未模拟系统强杀浏览器。
- 旧版单局存档可续玩，取消重开和模拟存储空间不足均保留原局。成功重开不产生第二局。已有双局的保留局在当前局结束后只恢复一次。利用开发环境的游戏接口触发死亡和通关，确认清除当前冒险并保留战绩、职业解锁和章节通关记录。
- 生产构建通过 `tools/test-survivor-loading.cjs` 的资源清单及图集重试、静音出战、法师矿洞续玩和经典大厅检查。未做安卓实机测试。

# alpha.56 本地验收 · 2026-12-25

应用提交为 7d8ac85。基线为 1701293。没有更新线上入口。浏览器测试用隔离的本机 Chrome 会话，模拟触屏与键盘输入，未使用个人存档。

## 回归结果

- 130 个测试文件共 1,347 项通过。类型检查、生产和灰盒构建、资源清单、音频检查、原始画面逐帧核对通过。逐帧检查针对原始导入图集。WebP 有损压缩由截图复核，不保证与 PNG 像素相同。
- 生产构建用 390 × 844 视口，在本机 HTTP 服务上开启文本 gzip，CDP 设置下行 10 Mbps、上行 4 Mbps、延迟 40 ms。固定选择比奇战士，自动点击，不计玩家思考时间。用导航到首次按下 D 键的时间计量，保存后核对角色横坐标与战斗计时均已增加。冷启动分别为 4815、4519、4479、4496、4477 毫秒，中位 4496 毫秒。回访从同一浏览器缓存载入刚保存的暂停局并继续，分别为 604、587、591、555、625 毫秒，中位 591 毫秒。每个冷启动用全新浏览器上下文。目标分别为 5 秒和 2 秒，仅在本机此条件下验收。
- 首次输入时已完成的同源子资源约 4.45 MB。另按已发出的请求逐文件估算，文本计 gzip，二进制计原大小，出战后首个 HUD 出现时五次均约 9.79 MB，其中原版音乐单文件 5.31 MB。两个指标采样时间和口径不同，音乐无需下载完成即可操作。游戏主脚本约 2.08 MB，gzip 后约 695 KB，Vite 仍提示大包。
- 拦截资源清单和首张图集，分别点重试恢复。在战斗音频请求全部挂起时仍能出战并推进计时。矿洞法师保存后重载，实际请求含火球和骷髅图集，不含半月及稻草人图集。另验证了经典大厅。
- 旧版单档迁移、取消替换、存储空间不足、交换保留位、旧标签页停止写入、主动放弃后恢复保留位均通过。损坏一个槽位时可保留另一个。支持 Web Locks 的浏览器串行写入，其他浏览器仅比较写入前快照，不能保证两页同一瞬间写入时完全互斥。
- 320 × 568、390 × 844、844 × 390、1280 × 800 验收整装、章节、暂停退出、存档回访及结算。小屏与横屏检查出战和调整配装按钮在首屏内。生产构建中用正常输入触发比奇战士升级和赤月法师死亡。极端怪群、危险范围、超时剩余血量和胜利跳转使用可重复的开发环境状态注入，未手动完整打通二十分钟。未测真机、真实公网、真人盲测或正式站点缓存。

## 自动战斗样本

逐局数据见 [alpha56-runs.csv](alpha56-runs.csv)。每组为十章 × 三职业 × 三种子，默认起手，双主修，自动拾取经验、追精英、找宝箱、用药、优先进化。初始两组使用 176、177、178。另三组使用 911、1219、2026，未用来调整数值。难度组间走位策略相同，战局和随机选择可能随击杀速度分化。

- 同种子对照中，通关从 37 局变为 66 局，五分钟前死亡从 9 局降到 1 局，终局超时从 9 局降到 1 局。取得进化从 50 局增到 77 局，首次进化中位时间由 12 分 24 秒提前至 8 分 41 秒，只统计发生进化的对局。战士、法师、道士分别通关 18、23、25 局。
- 独立种子结果见下表。矿洞为进阶挑战，保留自由选图。战士在原三种子的矿洞、祖玛和赤月各 0/3 通关，仍须真人验证可用输出时间。这些样本不代表实际玩家胜率。

| 难度 | 通关局数 | 五分钟前死亡 | 战士 | 法师 | 道士 | 矿洞 | 祖玛 |
|---|---|---|---|---|---|---|---|
| 轻松 | 87/90 | 0 | 28/30 | 30/30 | 29/30 | 9/9 | 9/9 |
| 标准 | 58/90 | 1 | 19/30 | 17/30 | 22/30 | 1/9 | 7/9 |
| 炼狱 | 43/90 | 4 | 16/30 | 13/30 | 14/30 | 3/9 | 3/9 |

每章每档只有九局。矿洞的炼狱样本比标准多赢两局，不能据此推断单章难度顺序。CSV 中 alpha55、alpha56 为原始种子的前后对照，check-story、check-normal、check-hard 为独立种子复核。时间字段单位是秒，留空代表未达到该事件。

## 复跑

需先按开发文档准备原始资源。安装 cwebp 和 ffmpeg 后执行 pnpm run build 会生成紧凑图集和音效，缺少编码器时回退为原格式，下载量可能上升。开发与生产分别复用 .cache 下的媒体缓存。浏览器脚本需要本地 Chrome 和 Playwright。若项目中未安装 Playwright，用 PLAYWRIGHT_PATH 指定现有模块目录。存档测试使用正在运行的本地开发入口，另两项直接使用 dist。

```sh
pnpm run test
pnpm run assets:check
pnpm run assets:audio-check
pnpm run assets:visual-check
pnpm run build
node tools/bench-survivor.cjs 5
node tools/test-survivor-loading.cjs
node tools/test-survivor-slots.cjs
node tools/simulate-survival.mjs --difficulty=normal --roles=warrior,wizard,taoist --maps=biche,mine,woma,zuma,mengzhong,centipede,stone,redmoon,bairimen,shimu --seeds=911,1219,2026 --strategy=dual --seek-experience --hunt-elites --seek-chests --use-recovery --focus-evolutions --out=.artifacts/check-normal.json
```

难度可改用 story 或 hard。复跑初始种子时改为 176,177,178。alpha.55 的模拟器不带 difficulty 选项。生成角色待机图层可在原始图集就绪后运行 node tools/extract-poses.cjs。

# alpha.55 原版场景、掉落与资源预加载

- 390 × 844 独立 Chromium 使用限速网络确认进度与出战门禁。初次仅请求战士、比奇和共用图集及音效；切换法师、石墓后补加载对应资源。验证保存退出、142 × 44 像素继续按钮及石墓存档恢复。
- 单独拦截法师火球图集，确认出战禁用、显示错误；解除拦截后，点击重试恢复。D 键输入从 x=1104 移动至 x=1129.7，经典大厅也完成渲染检查。独立本地浏览器测试空间均已关闭。
- 已逐张查看大厅、比奇战斗与石墓预览。比奇战场含完整主角、半兽勇士、骷髅精灵和原版地形。精英与首领攻击为半透明纯色，四件掉落的名称和地图图标可辨。320 × 568 触摸拖动通过。
- 装备目录 52 件全部匹配原版背包与地面帧，本轮补 8 件各两张。原版素材、音频和逐像素验证通过，含 154 帧道具。原有装备模型映射仍负责约束哪些装备可掉落。
- 三职业各两种子脚本模拟中，比奇从 5/6 降至 4/6 通关。石墓立即翻倍时最早 43 秒倒下，采用前三分钟递增后最早倒下 271 秒，通关 1/6。这是固定走位和主修策略的样本。完整记录在 `.artifacts/alpha55-ui/`。
- 本地 1,323 项游戏测试、22 项工具测试、灰盒和生产构建通过。线上手机视口核对资源范围与进度、战斗拖动、保存退出、继续上局与返回战斗。安卓真机专项待测。

# alpha.54 HUD 与弹窗

- 连续生存 HUD 实测无蓝条，原版小金创药图标从三瓶扣到两瓶，冷却期间按钮禁用。320 × 568 六技能触控区域至少 44 像素，844 × 390 横屏与 390 × 844 竖屏也通过。
- 独立 Chromium 中对悬赏、选章、分享、强化、暂停、技能与装备、结算及经典模式升级、替换、行商、暂停、装备、结算截图并点击右上角按钮。收起强化保留原候选与阶段，关闭时数字键不会选中隐藏卡片；装备滚动后关闭可用。
- 测试场景 2:15 确认悬赏说明、关闭后未接受与实际接战，拖动和 D 键的 DOM 输入事件均验证右移。人物、武器、原版怪物、树木和地面已目检，测试空间 137 关闭。
- 本地 1321 项测试、原版素材与合成帧检查、灰盒构建通过。截图和测试回执在 `.artifacts/alpha54-ui/`。未做安卓真机专项。
- 已部署到 Cloudflare 子路径，另完成线上 390 × 844 检查。生产试玩使用临时存储，关闭菜单返回、血瓶图标和蓝条移除均确认。空间 138 已关闭。

# alpha.53 旧城铜铸界面（已上线）

- 审查基准为已确认的方案 1。首轮发现弹窗边缘露出战场、强化面板偏短及部分技能图标仍沿用旧设计，修正后重拍。
- 独立 Chromium 手机视口实测 390 × 844、320 × 568、844 × 390。八个设计界面逐屏截图，另存技能标签、最窄布局、390 像素六技能和横屏。页面与菜单无横向溢出，技能点击区域至少 44 × 44 CSS 像素。
- 实测职业切换、选章确认与出战、触屏拖动及 D 键右移、结算、刷新后继续存档、升级选择及重掷、暂停恢复、两项开关写入、装备锁定及技能标签。按钮、角色、装备数据及 HUD 为真实游戏。首领预警和结算数值由开发测试场景提供。
- 已看截图确认人物、武器、怪物和地面正常绘制，HUD 下方仍有战场，未见黑底空带。页面采集的运行时错误为零。Ego 独立测试空间与本次 Vite 服务已关闭。
- 线上回读、390 × 844 实际出战／拖动／暂停／装备验收均通过。测试使用独立浏览器空间的临时存储，结束后已关闭。证据位于 `.artifacts/alpha53-bronze/`，本地详细对比见 `design-qa.md`。安卓真机专项待测。

# alpha.35 烈火优先精英（已部署／线上交互待验）

- 最小回归命令npm test -- tests/fire-target-priority.test.ts，修复前两项明确失败：烈火消耗在近处普通怪，可达精英仍满血。新增11项覆盖实际自动蓄力／固定步、Boss与精英／精英间距离排序、无烈火／单攻杀保持就近、射程／墙体、落空只消费一次、同一刀伤害／归因／CD不变及原生沃玛样例／正常模式隔离。初版墙体夹具把目标放在非法脚部位置，改为合法细墙几何后通过；不把该夹具错误称为战斗根因。
- 680项游戏／67文件、19Python、原图像素／137WAV／资源清单及生产构建通过；detector[]，增量UI审查16/20，两个既有P2见reviews/alpha35-fire-priority-ui-audit.md。不修改原版素材或普通数值／CD／射程。
- 独立Ego空间53实际UI：源沃玛近普通怪、稍远精英，精英41／普通0、烈火归因29／实际承伤0。已查看local-priority／mobile-tools／mobile-battle／bottom-edge／forest五张图；近战模型有自然遮挡，森林展陈另查完整人物／武器／阴影与树冠，源地面保持。390×844 documentWidth390／工具宽290，1920px底栏left0／width1920／bottom944，原生KeyD1080→1097.1。操作期error／unhandledrejection为空；无敌关闭，固定高血量与准确强化只作选敌验证，不算正常通关。
- 干净b77fbcc35d51e2028aa6ad1d204e84f0a57088af、sourceDirty=false，正常90局与独立18构筑全部终结0异常。同V9、相同策略源码哈希／地图夹具；普通仍6胜（法师5、道士1、战士0），构筑仍3法师胜。法师／道士普通60行、构筑12行逐字段等同alpha.34。战士普通27行逐字段相同，3例波次回退：176蜈蚣11→8、17蜈蚣8→7、991盟重9→8；不称作整体推进或通关平衡改善。
- 独立构筑15／18行逐字段相同，战士6局均第12波且0胜；176半月烈火等级24→25、17普攻攻杀23→24，其余变化保留原始报告。目标死亡时序改变后续战斗／掉落RNG与成长，不能按同装备固定DPS理解。完整职业／章节平衡未通过。
- 报告alpha35-clean90.json／clean-build18.json／freeze-summary.json，V9 SHA256仍3a8b8ddcecdfaf31c128aabe4e9acc78d2fb60d5d54572f4f91848cc17e30f39；冻结后只补文档。公网版本、Actions和交互另验。

- [v0.1.0-alpha.35](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.35)固定ff5c797d178208abe05146af3fce62f55b67d468；[Source checks41085557063](https://github.com/holynova/mafa-survivor/actions/runs/41085557063)与[Pages／Release41085768195](https://github.com/holynova/mafa-survivor/actions/runs/41085768195)全部成功。公网original／alpha.35／完整SHA匹配，32403帧／66图集、白日门与石墓解码像素、137WAV共17188914字节的哈希均通过。
- 线上交互未验收：恢复本轮独立Ego空间53返回task space not found，清单找不到同名空间。没有自行创建替代空间、操作用户页面或把本地图片改名为公开截图；按Ego运行指南申请重开，等待用户答复。现有local-priority／mobile-tools／mobile-battle／bottom-edge／forest只证明本地版本；公开原素材HTTP报告为alpha35-online-version.json。

# alpha.34 战士同帧蓄力与测试接敌（已发布并线上核验）

- 新增15项回归，669项／66文件通过；19Python、原图像素／137WAV／资源清单及生产构建通过。早期红回归为新就绪烈火未命中、健康战士面对1伤害杂兵仍后退；正式覆盖两种技能顺序、CD只推进一次、未就绪射程／retryAt／动作锁、同伤害归因、低血量／重击撤退、首领预警、无状态／RNG副作用与原生沃玛测试隔离。
- 独立Ego空间52实际UI：本帧就绪样例首领39／小怪0，攻杀9／烈火23、半月／刺杀0；杂兵样例从180接近到40px，生命185→184、实际承伤1。只有固定靶接敌验证，首领攻击／自然刷怪关闭；不计入普通通关。第一次跨图蓄力图片尚为旧森林，弃用，等待原图载入后重拍charged-final并查看。
- 已查看local-charged-final／crowd-final／mobile-tools／mobile-battle／bottom-edge／forest；原人物／武器／首领／影子、地面与树冠保持，390×844的documentWidth390、工具宽290。原生KeyD1080→1100.5；操作期error／unhandledrejection收集为空。增量UI审查16/20，两个已有P2见reviews/alpha34-test-tools-audit.md；不冒称全站无障碍／300怪性能或真机触控认证。
- 干净97142b1a840cbacb63fa2d21521beb8c1713c012、sourceDirty=false，正常90局与独立18构筑均终结、0异常。V9普通6胜（法师5、道士1、战士0）与构筑3胜（法师）不变；法师／道士正常60行与构筑12行逐字段等同alpha.33。战士正常30局波次全相同，22行逐字段相同。
- V8→V9比奇战士Boss剩血1837／1630／1722→1000／765／1251，但英雄剩血185／184／175.23→124／111／132.75；沃玛176／17剩Boss3976→4176、3569→3701，17英雄8→0回退保留。该变化来自测试走位，不称作数值平衡改善。
- 精确替换alpha.33标签Game.ts、其余模块与当前V9不变的30战士局：策略SHA256完全一致，29行逐字段相同；仅17沃玛首领3737→3701，仍HP耗尽。独立运行时探针确认旧Game没有prepareBossCharges，当前新就绪样例在旧Game只造成半月25、烈火0，控制替换确实生效。完整职业／章节平衡未通过。
- 报告alpha34-clean90.json／clean-build18.json／alpha33-game-v9-war30.json／freeze-summary.json；控制器V9 SHA256为3a8b8ddcecdfaf31c128aabe4e9acc78d2fb60d5d54572f4f91848cc17e30f39。冻结后仅更新文档，不改运行代码；公开部署与交互另验。

- [v0.1.0-alpha.34](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.34)固定90a50096e99fa7d6d178ca6da8d34debcf1328c6；[Source checks41074770459](https://github.com/holynova/mafa-survivor/actions/runs/41074770459)及[Pages／Release41074857919](https://github.com/holynova/mafa-survivor/actions/runs/41074857919)全部成功。公网original／alpha.34／完整SHA一致；32403帧／66图集、白日门与石墓解码像素、全部137WAV共17188914字节的哈希均通过。
- 公开真实UI新就绪蓄力首领39／小怪0、攻杀9／烈火23；杂兵180→40px、生命185→184／实际承伤1并确认paused=true。已查看public-charged-final／crowd-final／mobile-tools／mobile-battle／bottom-edge／forest六张图，原人物／武器／首领／影子、源地面／完整树冠及下沿脚部保持；1920px底栏left0／width1920／bottom944，390×844的documentWidth390。原生KeyD1080→1097.1，最终重置后有监听的操作期未捕获error／unhandledrejection。
- 线上自动化曾出现暂停等待超时后进入商店、精确00:02文本被操作延迟错过及后续商店状态定位失败；这些尝试不作为通过证据。重载同一空间，按累计时间≥2等待、确认暂停后才截图，失败清理通过现有HUD按钮执行，不直接改Game状态。未更换空间绕过问题；空间52验收后仅finish一次keep[]，用户原页面保持，未修改声音设置或存档。

# 怪物声音与底部黑区复测 · 2026-10-30

- 本轮核查的两项需求已包含于alpha.32，当前本地与公开版本均标示alpha.33；未为重复需求修改运行代码或另发版本。当前工作区另有尚未发布的战士调度／测试走位改动，本轮结果不作为这些改动的阶段验收。
- Ego独立空间51，实际UI触发半兽人攻击／受击／死亡，各记录AudioBufferSource播放1次；死亡开关关闭后0次，再开启恢复1次。核查的是浏览器播放触发与原WAV完整性，不冒称人工听辨全部怪物音色。137个原WAV、141映射／37类怪物检查通过，邪恶毒蛇仍明确复用同族蝎蛇原声。
- 1920×944底栏left0、width1920、bottom944；390×844底栏left0、width390、bottom844，documentWidth390，声音面板left12／right252。桌面与手机截图已查看，底栏宽度不足产生的黑区未复现。沃玛源地图边缘自身的黑色无地形区域仍保留，不与底栏布局黑区混为一谈。
- 已查看desktop.png、mobile.png、bottom-edge.png、forest.png；人物、木剑、阴影、地面与树冠保留，地图下沿人物脚部在操作栏上方。切回实战并继续后原生KeyD使x1080→1083.4；随后立即重置为暂停场景。证据位于忽略目录.artifacts/audio-bottom-recheck/，含report.json。声音设置原键为null，复测后精确恢复，仅关闭本轮空间，未操作用户原页面。
- 当前工作区npm test为668项／66文件通过，assets:check、assets:audio-check及生产构建通过；公网version.json另核对为original／v0.1.0-alpha.33／487506073f0a7e038b828f8f5ab1a82178a1d917。当前轮未重新做公网交互；此前公开交互证据见alpha.32／alpha.33记录。

# alpha.33 宝宝围攻受击（已发布并线上核验）

- 新增8项回归，修复前5项明确失败：六只怪同帧使宝宝掉90而单只15；弱击与重击累加；连续攻击延长伤害；暂停仍扣血。实际enemy windup→hurtPet的回归已通过，覆盖各宝宝独立、较重攻击补差额、较弱攻击不加伤／不延长、0.3秒边界、正常分隔首领攻击、暂停守卫和原沃玛完整样例／普通模式隔离。
- `npm test`654项／66文件通过，Python19项，资源清单、原图逐像素、137个原WAV与生产构建通过。Impeccable针对TestTools／renderer的detector为[]；狭窄范围审查见reviews/alpha33-pet-ui-audit.md，不冒称整站WCAG或性能认证。
- Ego独立空间50本地真实按钮：同帧4次来袭，逐次104／单次最高59／实际扣59；神兽受击原帧与影子、角色、教主和源沃玛地面已截图查看。围攻中的模型自然互相遮挡；另以比奇展陈检查完整模型、地面与树冠。390×844的工具／战场documentWidth与consoleWidth均390；实际KeyD1080→1097.1，下沿人物脚部和阴影在操作栏上方。操作期error／unhandledrejection为空。
- 初次样例HUD显示Infinitys，已改为实际28秒召唤CD，专项8项与构建重跑通过。全量654测试来自fe2ad2a，其后只修改该样例的冷却显示；最终冻结e40e22b含此修正。浏览器指标在每次手机检查前重新指定，弃用一次误以为保留模拟视口的1920px“mobile”记录，最终两张手机图均为390px并查看。
- 干净e40e22b36f4d1992c3bc89f600d6f759f0bf3bc2、sourceDirty=false，同V8／同策略源码哈希的90局全部终结、0异常，通关5→6，新增17比奇道士。法师／战士60局逐字段相同；道士30局波次15进／2退／13持平，回退为17祖玛12→8与991沃玛12→11。比奇道士三种子剩Boss1367→890、1633→0、1396→834，等级23／28／24→33／35／28。仍不能宣称全职业平衡通过。
- 同源独立18构筑全部终结、0异常，仍3次雷火法师胜利；非道士12局逐字段相同，道士6局最终波次不变且仍未通关。
- 只追首领、冷却时追击、扩大宠物追击范围、修改机器人躲避精度与站定探针均未作为发布实现；部分正常样本回退，未将固定靶运动成功冒充通关。当前src/simulation.ts／equipment.ts／构筑策略未改；最终报告为alpha33-clean90.json／clean-build18.json／freeze-summary.json，早期探针只在忽略目录作诊断。


- [v0.1.0-alpha.33](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.33)固定487506073f0a7e038b828f8f5ab1a82178a1d917；[Source checks 41058161038](https://github.com/holynova/mafa-survivor/actions/runs/41058161038)及[Pages／Release 41058298507](https://github.com/holynova/mafa-survivor/actions/runs/41058298507)全部成功。
- 公网original／alpha.33／完整标签SHA一致；32,403帧／66图集、白日门与石墓原生图集解码像素，以及137WAV共17,188,914字节的逐文件SHA-256与本地一致。首次音频HTTP校验遇到503后，使用限定重试和不可变资源原URL完成校验，不以失败的首轮冒作通过。
- 真实公开UI仍为四次来袭104／最高59／实际扣59；原生KeyD1080→1103.9，390×844的documentWidth与底栏宽度均390。已查看公开tools／pet-hit／mobile-tools／mobile-battle／bottom-edge／forest六张截图，原版人物、宝宝受击、首领、阴影、地面与树冠保持；围攻有自然模型遮挡，森林展陈另验完整性。操作期捕获error／unhandledrejection为空。固定攻击样例不计为正常通关或成长证据。

# alpha.32 怪物原版声音与底栏修复（已发布并线上核验）

- 游戏测试646项／65文件、Python19项通过；资源清单、原图像素、137个原WAV／141事件映射和生产构建通过。怪物音效回归验证真实攻击／非致死受击／死亡、远距不播放、致死替换受击、普通模式守卫、邪恶毒蛇显式别名、开关持久化、章节懒加载和关键人物音效优先。
- 原声来自固定mir2x_res@9e21ea6；源客户端bb6a222的原始lookID×16＋0x02000000再加攻击2／受击4／死亡5，不能套用图片的lookID减1。37类111映射；邪恶毒蛇3项明确回落到蝎蛇，别名原因和实际原文件均入台账。其余36类无替代。
- 浏览器修复前红断言：1908px窗口底栏只有1100px，left404，底部两边为黑区。width改为100%后断言consoleWidth1908、left0、bottom932；已查看alpha32-blackbar-before.png和alpha32-local-settings-and-full-footer.png。安全镜头仍排除底栏高度，未修改源地图条带／树冠透明度。
- Ego独立空间47真实UI三次事件各「实际播放1次」，关闭死亡后0次、开启恢复1次；关闭死亡后刷新并重新进入测试仍为false，其他三个开关为true。报告alpha32-local-audio.json，原本不存在的声音设置键在QA后精确恢复，不触碰其他存档。
- 已查看390×844手机声音设置／战场、1908px地图下沿和比奇森林展陈截图：手机documentWidth／consoleWidth均390，声音面板left12／right252、完整在屏内；人物、武器、原影子、地面与完整树冠保持。原生KeyD在切回「实战」后x1080→1185.9；动作检查暂停模拟时不移动属于预期。高层测试工具覆盖底栏时先收起再操作；浏览器失焦触发暂停时恢复后再测，不将其误记为键位缺陷。
- 最终拉开守卫的蓄力固定靶已重测和查看alpha32-local-charged-final.png：首领39／小怪0、攻杀9／烈火23、半月／刺杀0，185／185、无敌关闭。该样例验证调度，不作为正常成长、完整首领AI或胜率证据。
- 干净09ea045的正常90与独立构筑18全部终结、0异常，与音效／底栏修改前0cab07c逐字段相同、策略源码哈希相同，分别5和3次法师通关；战士／道士仍0胜。蓄力修改相对alpha.31有沃玛176回退（HP16→0、Boss3875→3976），保留这一限制，不宣称整体平衡改善。
- 早先空间46的旧布局截图不作最终画面依据；用户授权重开后使用空间47，不操作用户保留空间33／43。

- 已公开发布[v0.1.0-alpha.32](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.32)，标签fd8c3d4f75d5555277691089adc65b07fb896c4a；[Source checks 41037523102](https://github.com/holynova/mafa-survivor/actions/runs/41037523102)及[Pages／Release 41037581721](https://github.com/holynova/mafa-survivor/actions/runs/41037581721)全部成功。
- 公网version.json为original／alpha.32／完整标签SHA；32,403帧／66图集、白日门与石墓原生图集解码像素通过，全部137WAV共17,188,914字节逐文件SHA-256与本地一致，111怪物映射／37类及3项显式别名一致。
- 真实公开UI沃玛教主攻击／受击／死亡各实际播放1次，死亡开关关闭0次、开启1次；1908px底栏left0／width1908／bottom932，390px底栏与documentWidth均390、设置面板left12／right252。已查看公开settings／charged／mobile-settings／mobile-battle／bottom-edge／biche-gallery截图，人物、武器、首领、阴影、地面与树冠保持；原生KeyD1080→1124.4，操作期监听无捕获运行错误。恢复战斗先等实际时钟推进，再测方向键；动作定格和浏览器可见状态切换造成的暂停不记作方向键失败。公开来源的声音设置键已精确恢复原值，用户原页面保留。


# alpha.31 战士自动测试的抢攻窗口（已发布并线上核验）

- `npm test -- tests/simulation-boss-contact.test.ts`修复前两项失败：接敌input.x为0、首领HP10000未减少。V8后两项通过，并补充短蓄力必须后撤、实际沃玛源图／非无敌／普通局守卫测试；总621项通过。
- 根因限于自动测试策略：旧停步奖励压过接敌目标；首领72px开始蓄力，普攻48px，固定125px避让会错失本可挥刀后撤离的窗口。125／75px安全边界仍覆盖实际105／46px命中距离；新策略用当前动作窗口和实际移速估算剩余撤离时间。伤害、HP、CD、经济和普通手动操作未改。
- 单独增大目标权重、删除全程停步奖励或缩减避让的临时探针未部署；原始诊断放于.cache/alpha31-debug，明确区分不同策略，不合并成同策略胜率。
- 干净32e3a5cad461b1579df7d288fd4de6a868af831c冻结：V8正常90局、独立构筑18局全部终结、0异常，通关仍为法师5和3次，战士／道士0胜。非战士60局与alpha.30 V7逐字段相同；战士22局逐字段相同、30局最终波次相同。旧alpha.30引擎＋同一V8／同SHA的比奇战士3局与本版逐字段一致；不把V7→V8差异称作普通战斗数值改善。
- Ego独立空间45本地真实UI：从66px抢攻，0.75秒首领受到17伤害、角色185／185、实际承伤0、撤至130.2px，无敌关闭；原生KeyD1031.1→1051.6，可接管自动走位。已查看before／after、390px工具与战场、比奇树冠展陈截图；原人物、武器、Boss、阴影、地面与树冠完整，390px无横向溢出。每段有监听的操作期间error／unhandledrejection为空；创建旧引擎快照触发Vite重载后重新安装监听，没有宣称跨重载全程捕获。
- 本地候选图片仍显示alpha.30版本元数据，功能来自32e3a5c；发布元数据在冻结后递增，公开页另行实测。固定首领／关闭其他技能只验证近战窗口，不作为完整首领AI、普通成长、胜率或性能证据。

- 标签92912bd；Source checks 41010430318与Pages／Release 41010486645成功。公网original／alpha.31／完整SHA一致；32,403帧／66图集、白日门atlas-60与石墓atlas-64的解码像素和来源与本地一致。真实UI样例首领17伤害、角色185／185、实际承伤0，撤至132px，无敌关闭；KeyD1031.1→1068.7，390px的documentWidth=390。已查看public-window-before／after、public-mobile-tools／battle和public-biche-gallery，原版人物／武器／Boss／阴影、地面与完整树冠保持；操作期error／unhandledrejection为空。
- 修改后重跑原始普通流程trace：比奇176战士首领50秒中，56px内39帧（原0），最近19.5px、平均230.7px，首领剩1837HP；16次刺杀、1次半月，但首领普攻仍0次。说明整体首领接敌／近身攻击衔接仍待改善，未因固定样例成功而标记正常通关通过；道士trace与原版相同。

# alpha.30 战士自动近战（已发布并线上核验）

- 3项刺杀最小回归及1项半月回归修复前明确失败：角色远离目标时不会出手。新增617总测试覆盖自动／手动、1／2级、优先级、射程、墙体、动作占用、相同单次伤害、230度非全圆、实际原生沃玛位移与旋转特效，完整测试／构建／原版资源清单通过。
- 现有固定朝向半月几何测试改为显式手动施放，继续验证前扇面与背后不受伤；自动扇面另有覆盖与非360度回归，不以旧移动方向代替实际攻击方向。
- 同V7的比奇3种子战士探针均终结、0异常：Boss剩HP2169→1928、2171→1803、2071→2038，击杀649→783、635→813、591→738；仍0通关，不视为完整平衡通过。
- Impeccable审查脚本针对新增测试面板及相关源函数检测为空；审查16／20，记录31px按钮与需滚动查看结果两项P2；没有发现P0／P1。审查报告见reviews/alpha30-test-tools-audit.md，不宣称性能或WCAG认证。

- 干净5ce2fe5的90＋18局全部终结、0异常，仍只有法师5／90和3／18通关；战士最终波次16进／5退／9不变。正常法师／道士60局与alpha.29逐字段相同，控制器V7及SHA不变。
- Ego独立空间42：两个真实UI样例分别刺杀0→14／1目标／右移20.5px，半月0→46／3目标／右移17.1px。已查看桌面／390px两种攻击的原人物／武器／影子、固定靶与原沃玛地面，documentWidth390；原生KeyD1097.1→1131.3，操作期间无捕获运行错误。另检查比奇展陈的树冠遮挡、完整怪物与无格线地面。测试靶高血量和准确强化不作为正常预算／通关证据。

- 标签309124a、Source checks 40996253296和Pages／Release 40996257039成功，含617游戏／16Python／原图像素／29WAV／构建。公网original／alpha.30／完整SHA一致，32,403帧／66图集和两张原生图集像素通过；真实UI两组对照仍为0→14／1目标／20.5px和0→46／3目标／17.1px，KeyD1097.1→1131.3，390px无横溢出，操作期间未捕获运行错误。四张公开页攻击／手机截图已查看。
- 比奇176普通流程只读trace：战士最后50秒Boss被刺杀命中13次，剩1928HP，角色185／185HP；最近距离75.5px，0帧进入56px内，平均距离266.2px。后续接敌验证需单独研究控制器，不能把未贴近误记为技能数值已调平。

# alpha.29 召唤选敌（已发布并线上核验）

- 原先神兽／骷髅在当前射程与视线内存在Boss时仍打更近的小怪，3项最小测试修复前失败。现在按Boss／精英／最近目标选择，但仅在可命中池内排序；射程外或隔墙Boss不抢占攻击。
- 新增5项测试覆盖两种召唤物、精英／远处Boss、墙体与原生沃玛对照样例／普通局隔离。606项测试、原版资源清单和生产构建通过；调整测试靶位置后5项专项重跑通过。
- 同V7比奇176诊断：修改前战士最后50秒仅59帧（约0.98秒）进入56px内，Boss2169／2204HP；道士神兽命中Boss2次、普通怪209次，Boss1535HP。选敌修改后战士完全相同；道士神兽6次Boss／163次普通怪、Boss1367HP，仍超时。此单局探针不代表整体改善，也不能把战士机器人接敌不足认作伤害公式错误。

- 干净212038b冻结90＋18局，0异常，分别5与3局法师通关，战士／道士仍0胜。V7控制器SHA不变，正常局法师／战士60局与alpha.28逐字段相同；道士最终波次5进／3退／22不变。比奇3种子Boss剩HP1535→1367、1584→1633、1107→1396，保留两例回退，不宣称全局Boss输出改善。
- Ego独立空间39本地实按新按钮：近处小怪0伤害／沃玛教主12伤害，原模型和喷火完整，地面／环境及390px截图已查看。原生KeyD坐标1080→1112.2，操作期间error／unhandledrejection收集为空。首次截图过早仍为森林加载帧，未计为地形通过；后续已确认原生沃玛地面。测试样例人物位置和脚下标注经过调整，避免顶栏遮挡大模型；普通战斗逻辑与冻结相同。

- 已发布标签1d6ed32；Source checks 40987448867、Pages／Release 40987453031全部成功，含606游戏／16Python／原图像素／29WAV／构建。公网original、版本与完整SHA一致，32,403帧／66图集与两张原生地图图集像素通过；真实UI实按新按钮仍为小怪0／教主12，KeyD1080→1112.2，390px无横溢出，操作期间error／unhandledrejection为空，已查看public-scene／public-mobile。
- 额外战士接敌诊断仅替换Boss出现后的机器人输入，不修改普通HP／装备／伤害或授予无敌：比奇176由V7的Boss剩2169HP／约0.98秒近战，改为直接接敌后剩548HP／约41.17秒近战，但893.65秒HP耗尽阵亡。此单独控制器不进入正常90局、不部署，说明还须验证接敌与生存的取舍，不能据此认定数值已经平衡。

# alpha.28 移动挥刀检查（已发布并线上核验）

- 新增4项回归：战士后退时近敌自动挥刀、实际输入位移与锁定攻击朝向；法师／道士移动弱普攻仍按方向；源格墙体阻挡、蓄力保留／一次消费。修复前首项明确失败，修复后全通过。
- 游戏601项测试、生产构建、原版资源／像素／29WAV检查、16项Python测试通过。
- 修改前比奇6套预设Boss探针：法师两套／道士两套击杀，战士两套超时。修改后战士普攻攻杀击杀，半月烈火仍剩329／2204HP；挥刀33→64及35→80次。预设使用真实装备、6/6/3/2/2/1级、非无敌与真实Boss AI，隔离普通刷怪；不证明养成预算或正常局通关。
- 正常V7的90局与独立构筑18局探针全部终结、0状态异常，通关仍5／90与3／18，全部法师。正常90局战士抵达第12波7→6例，保留回退；法师／道士代码路径未改。
- 最终冻结f8026de、sourceDirty=false的90＋18局与探针逐项相同；法师／道士60局与alpha.26逐项相同；战士最终波次13回退／7前进／10持平，不能视为平衡改善。
- 先前空间32消失导致验收暂停；用户明确授权重新打开，后使用独立空间33完成本地截图，不操作用户原页面。通过实际“继续”按钮恢复战斗后，原生KeyD坐标1148.4→1254.3、input.x=1时向左挥刀，普通伤害12；记录alpha28-local-input.json和retreat截图。
- 已查看本地battle／mobile／boss-start／boss-result等截图：原版人物、井中月／战神盔甲、骷髅精灵与阴影完整，森林地面无格线，树冠保持完整且遮挡处有轮廓；390×844的documentWidth=390。
- 实际UI加载普攻攻杀构筑（非无敌、自动走位、4倍速）跑满75秒，Boss剩43HP而未击杀，结晶0。此浏览器走位调度与离线逐10帧调度不同，不以离线胜利覆盖实机超时，也不将测试装备授予当成普通培养证据。

- 公网alpha.28／28d7cbf／original一致，Source checks 40983124480、Pages／Release 40983193112成功；32,403帧／66图集清单、白日门与石墓两图集解码像素和来源与本地一致。真实UI选择战士、快速测试、半月学习与六级预设构筑，原生KeyD诊断1104→1152.5；已查看public-d、public-boss-start、public-mobile-start截图，390px无横溢出，测试操作期间未捕获error或unhandledrejection。公网此轮仅检查移动、构筑加载和呈现，未新增普通局胜利证据。

# 验证记录 · 2026-10-26

## alpha.26 本地候选验收（2026-10-30）

- 594项游戏测试、16项Python资源测试、原图像素／人物合成／29原WAV／授权资源检查和生产构建通过。新增实际等级节点、独立投射物、火墙存量／多片、单目标刺杀、毒跳伤、神兽锥体与频率、墙体、困魔视觉时长、技能书交易／取消／限购、v1备份迁移及真实宝宝恢复验证。
- Ego独立测试空间31，未操作用户原页面。1920px本地页面实按KeyD，坐标1104→1126；人物、怪物、源地图、阴影和树冠完整。浏览器测试模式固定靶阵列实测火球1／2／6级投射物1／2／3个，目标ID不重复；不是15分钟自然培养证据。
- 六级火墙实际放3片，半径73.6；神兽喷火长度161、张角倍率1.3，固定样例实际伤害19。实际升级卡选择火球1→2后count=1，即两发。已查看截图alpha26-native-d、fireball-1／2／6、firewall-6、beast-6、skill-guide、upgrade。
- 实际点击独立书位：1000→847金币，学习火墙Lv.1；满槽取消保持500金币和原六技能，再确认替换后347金币、火墙Lv.1。截图book-shop／book-bought／book-replace与browser-books.json保存。素材为已登记的原版书本package/半月弯刀（同源通用技能书图）。
- 390×844手机页面documentWidth=390，实际购买后1000→847金币；已查看mobile-book／mobile-bought，普通商品和书位可滚动访问。模态中隐藏测试工具、版本标移至边框外，避免挡住购买内容。
- 第一轮25%击杀门槛补足不足，改为完整波次且击败至少10%章节计划怪数，修炼经验只补至阶段目标且每波一次。普通比奇种子176的候选探针角色最终等级法师38／战士22／道士23，只有法师通关；不是完整冻结或平衡通过。完整矩阵与线上验收另记。


## alpha.25 白日门与石墓一层（已发布并完成公网核验）

- 512项游戏测试／16项Python测试通过。额外覆盖原生地图按列解析、独立纹理编码、完整竖条与下方物件、最大连通区出生、两章可达刷怪／展陈、首领构筑、旧解锁保留／检查点与逐源授权门禁。首次整套检查发现首领预设测试未装入两章夹具、导航夹具少tiles／objects字段，已补齐后通过；不把这次失败当作已通过。
- 固定两份原生地图和8份PNG／JSON源文件，单独保存来源与哈希。新增1369帧均与源PNG指定矩形逐像素相同；总32403帧／66图集，两个新章各使用一张懒加载页。原8章通行／地形源不变，29个原WAV与其他原图检查通过；未独立核实官方1.76原WIL。
- 真实后台生产页（alpha.25／local）已进入白日门与石墓一层；城墙、庭院、蓝瓦建筑／岩壁、石柱与交错甬道不同。白日门D实按600ms坐标1080→1215.7、KeyD/d，随后隔离场景长按D停在建筑前1281.7／752，人物木剑／身体／脚影完整，地面没有网格接缝。源地图里的树木／岩壁自然遮挡保留；测试展陈单独避开遮住模型的近景。
- 390×844真实同源iframe检查：十章选择、白日门第九章／24结晶锁定与免费快速测试均可操作；实际进入后人物、地貌、血瓶／装备／继续按钮与经典底栏完整。手机截图为真实CSS视口，并非缩小桌面图片；公网核验见下方。
- 干净`e2a6884d1fa04e6739a2c4ffc0ac444cd6e4c7bc`、sourceDirty=false，同V7 SHA `3d642014dbb4eed066d407ae5d17504981409d1a2b340a9aad7f0f5093ae9302`，3种子×10章×3职业共90局全部终结、0不变量异常。与alpha.24原72局逐字段完全相同；新增18局0通关，白日门有4次首领超时、石墓一层1次，其余HP耗尽。不能称作新章难度或全职业平衡通过。后续仅改测试展陈位置／说明，不改普通规则和V7策略。
- 本地石墓道士预设关闭无敌，完整75秒：白野猪5336→2466，实际输出2870（火符995／神兽784／骷髅588／毒503），135HP／0承伤，正常超时结算、0结晶。预设是测试授予，不能当作普通成长或通关证据。截图／诊断为`alpha25-shimu-fight.jpg/.txt`。
- [Pages／Release 40891938662](https://github.com/holynova/mafa-survivor/actions/runs/40891938662)的build／deploy／release与[Source checks 40891938574](https://github.com/holynova/mafa-survivor/actions/runs/40891938574)均成功。公网version为original／v0.1.0-alpha.25／`eb02d90b3d019cd3ce7e339c7803b9b60f370ed5`；32403帧／66页、两章源通行／原生地图哈希及来源登记与本地一致。新图集atlas-60／64的解码RGBA逐像素相同，不能因跨平台PNG压缩字节不同而误报换图。
- 公网真实后台浏览器进入两章、展陈6／5种既有敌人，建筑／岩壁与完整模型／阴影截图已查看；D实按600ms1080→1215.7、KeyD/d，控制台0错误／警告。首次等待加载超时后先完成HTTP核验，素材就绪后再继续实际操作，未死等或操作用户前台Chrome／既有页面。
- 原始报告`alpha25-clean90.json`／`alpha25-comparison.json`；本地最终展陈／手机／墙体／首领战、两张公网图片`alpha25-online-bairimen.jpg`／`alpha25-online-shimu.jpg`、公网D诊断／HTTP核验／测试和原图检查共16份附件已上传[Release](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.25)。测试不保存普通记录，不读取或发布用户存档。

## 2026-10-29 下一章节离线准备（未发布新游戏版本）

以下是接入前的历史记录；后续找到图集并发布的结果以上方alpha.25验收为准。

- 实际下载并逐个校验固定提交的白日门、石墓一层／七层与MapInfo：4个Git blob与SHA-256一致；来源、版本限制和缺失图库见[研究记录](research/alpha25-original-maps.md)。
- 原生地图预检：标题／长度／尺寸严格验证、列优先转行优先、门状态、原始图库索引／越界Area处理、四邻接连通区测试通过；全部Python测试12项。三个实际候选均通过预期SHA-256核验并生成JSON／PNG，已打开查看三张黑白通行诊断图；没有把它们作为原版游戏美术。
- 游戏502项测试、原素材检查、逐像素检查、29个原WAV检查、TypeScript／生产构建通过。`src`、运行素材manifest、普通规则和版本号未改；没有为离线工具重跑职业平衡矩阵，也不以旧矩阵或旧实机截图充当新章节验收。
- 配套Tiles／SmTiles／Objects原图尚未核实，没有接入白日门／1.76石墓、没有新增章节实机画面、没有发布alpha.25。公开游戏仍为已核验alpha.24，用户现有页面未操作。

## 初始切片检查（历史基线）

- `npm test`：37 项通过，覆盖规则、商店、数据、技能限制、存档与固定种子长局。
- `npm run assets:check`：通过，1,485 帧、259 组动画，声明的角色/怪物八方向动作均存在；来源路径与哈希齐全。
- `npm run build`：TypeScript 和 Vite 构建通过。依赖 Zod 内的 PURE 注释产生 Rollup 提示，构建未失败。
- `node tools/check-assets.mjs --release`：按预期退出失败，提示 `BLOCKED_BY_ASSET_RIGHTS`。此失败是分发门禁，不是游戏启动错误。

固定种子 `176` 的简单拾取机器人，在正常局到第 7 波、513 秒、595 次击杀后死亡，经历 6 次商店和 17 次升级。相同输入重复运行结果一致。该策略没有主动躲攻击，不能用于推导正常玩家胜率或通关平衡。

## 浏览器验证

使用 ego-browser，桌面视口 1908×876，移动布局模拟视口 390×844。

| 操作           | 证据与结果                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------ |
| 启动           | 菜单可显示，原始纹理与人物、怪物已加载，正常局和短局按钮可用                                     |
| 原生键盘移动   | D 键使 x 从 1104 移动至约 1151.67，约 0.25 秒，符合 220 px/s 的固定步长运动                      |
| 暂停           | 点击暂停后，多次工具调用间战斗时间保持在 0.3167 秒；继续按钮恢复                                 |
| 战斗→升级→商店 | 使用固定步长加速模拟并点击升级按钮；第 1 波击败 20 个怪、获得 60 金币，正常进入商店              |
| 技能解锁       | 浏览器中先后学到雷电术、火墙、魔法盾；主界面技能栏更新                                           |
| 锁定与刷新     | 锁定海魂，再花 20 金币刷新；同一 offer ID、85 金币价格与锁定标记跨波保持                         |
| 普通道具购买   | 第 2 次商店以 73 金币购买拾取强化，80→7 金币，拾取半径 48→57.6                                   |
| 装备购买/出售  | 独立商店测试状态：500→415 金币，海魂进入武器槽；出售后 457 金币，武器槽为空                      |
| 胜利与存档     | 独立最终波测试状态触发胜利，显示结算、试玩 0 结晶和“战绩已保存到本机”；刷新后 IndexedDB 记录仍在 |
| 测试数据清理   | 只删除上述受控胜利测试的 runId，没有清空浏览器存储或其他用户记录                                 |
| 移动布局       | 390px 页面与滚动宽度均为 390px；主按钮、血条、暂停和六技能栏均位于视口内                         |

浏览器流程中使用了开发句柄 `window.__MAFA__` 进行固定步长加速和可控状态布置；装备出售、胜利场景属于隔离测试，不是人工完整通关。实际短局的前两波、成长、购买与最终 Boss 出现已观察到。

数字 1/2/3 的原生自动化按键未能送达页面 DOM，不能声称已通过原生快捷键 E2E；DOM KeyboardEvent 诊断能正确触发选择，鼠标点击已验证。保留该输入路径的真实浏览器/设备回归项。WASD 的原生移动路径已验证。

## 性能短测

开发模式、桌面视口 1908×876：布置 300 个敌人，装备四种技能；采集 180 个 RAF，剔除前 15 个样本。结束时剩余 284 个敌人。

- P50：约 16.7 ms。
- P95：约 18.7 ms。
- 最长样本：约 18.7 ms。

这次测试没有达到 GDD 的 P95 ≤16.7 ms 目标，也不是恒定 300 怪 + 100 投射物 + 500 掉落的完整验收。运行设备、浏览器、开发工具与画面尺寸都会影响结果。尚需长时间、生产构建和目标设备的专项验证。

## 截图

本机 `.artifacts/` 保存以下测试截图，不纳入源代码 Git：

- `final-lobby.png`：最终菜单。
- `upgrade.png`：升级选择。
- `shop.png`：波间商店。
- `battle-300.png`：压力状态，含暂停覆盖层。
- `mobile-lobby.png`：移动菜单（早于最后一轮背景对比调整）。
- `mobile-battle.png`：最终移动战斗布局。
- `settlement.png`：受控胜利结算。

## 尚未验收

- 真实人工 15 分钟完整局和多流派通关率。
- 真实触屏设备的拖动手感、手机 GPU 与音频。
- 全职业/全技能/全装备内容，详见 STATUS.md。
- 无授权灰盒开关、全部源文件真伪核实、完整权利字段与发布许可。
- 全量 GDD 测试矩阵、存档迁移和损坏恢复。

## 本轮增量：法师 14 技能与六槽替换

- 技能池扩为完整 14 项；新增 `tests/wizard.test.ts` 检查 GDD 技能名与 CD、抗拒零伤害/Boss 免疫、直线贯通、纯单体大火球、范围攻击不减速、地狱雷光触发门槛、圣言对象限制、诱惑归属/失败 CD/硬上限/随从战斗、瞬息移动安全点和六槽替换。
- 瞬息移动验证了 10,000 次随机安全点，没有越界或进入场景碰撞物。
- 浏览器技能图鉴显示 14 项、无缺失图标；发现并修复 SVG 图集缩放时字框外露出相邻素材的问题。
- 浏览器实际点击新增技能后进入六槽替换面板；原六项技能保留在暂停状态，提供逐槽替换或放弃。
- 受控战斗布置中观察到冰咆哮、疾光电影和诱惑原始效果；成功招募一只多钩猫，使用原怪物外观并显示友方标记。
- 实际点击“施放瞬息移动”按钮后，角色从场中央传送至 (141.9,127.3)，技能进入约 24 秒 CD。
- 资源更新为 1,745 帧、291 组动画、5 张图集，各页不超过 2048×4096。界面与 Phaser 都按页加载，不再依赖单张超大图集。
- 测试仍使用开发模拟句柄布置特定场景。尚未据此证明全部构筑的正常局通关平衡，也没有重新通过完整性能验收。
- 本轮截图：`mage14-lobby.png`、`mage14-codex.png`、`mage14-effects.png`、`mage14-replace.png`；旧版截图保留作历史证据。

本轮最终检查：`npm test` 60 项通过；`npm run assets:check` 全部通过；TypeScript + Vite 构建通过。新增构建体积提示（主 JS 约 1.60 MB、gzip 约 450 KB），仍需在性能阶段拆分加载。

## 本轮增量：战士六技能与独立普攻

- `npm test`：81 项通过（34 通用、23 法师、20 战士、2 存档、2 长局）。新增对职业池、职业装备过滤、真实区间拆卸重算、普攻不占槽、两种蓄力只消费一次、前方刺杀/半月、撞墙反伤、Boss 推撞免疫、自动冲撞逃离方向、物理/魔法防御分离和幸运偏置的测试。
- 两次同种子战士机器人运行结果一致：第 3 波死亡、125 击杀、217 秒、2 次商店、6 次升级。法师探针为第 6 波死亡、390 击杀、421 秒、5 次商店、13 次升级。探针用于回归状态机和数据安全，不是玩家胜率或流派平衡验收。
- 桌面浏览器实际选择战士并开始试玩；未布置敌人的正常开局在约 13.3 秒完成首杀，HP 181/185，伤害统计包含普攻与攻杀。截图 `warrior-natural-combat.png`，能看到原始人物与攻杀效果。
- 随后用开发模拟句柄布置六技能测试场景（其余主动 CD 设 100 秒，避免干扰）。实际点击“施放野蛮冲撞”后坐标由 (1104,768) 变为 (1284,768)，进入约 12 秒冷却；重置后聚焦画布并发送原生空格，再次移动 180 px 并进入冷却。此空格路径已通过原生浏览器输入；历史数字 1/2/3 输入限制仍未重新验收。
- 属性面板显示战士 185 HP、205 px/s、DC 8–12、DEF 5–5、MDEF 1–1、准确 90；基本剑术显示“常驻”，冷却遮罩不再对 0 作除法。面板截图 `warrior-stats.png`。
- 图鉴按职业显示六项战士技能和三条分支；书本图标来自原始物品图集。截图 `warrior-codex.png`。
- 390×844 移动视口菜单和战斗布局已截图并查看，职业选择、出征按钮与六格技能栏可见。截图 `warrior-mobile-lobby.png`、`warrior-mobile-battle.png`；这不是实际触屏设备测试。
- 原始素材更新为 2,281 帧、379 组动画、6 张图集，各页不超过 2048×4096。`npm run assets:check` 无失败。武器、头发叠层、完整动作方向终验仍未完成。
- `npm run build` 通过；主 JS 约 1.614 MB、gzip 454 KB，仍有体积提示及上游 Zod 注释提示，待性能阶段处理。本轮未重跑完整性能目标。
- 测试结束回到菜单，保留战士选择，没有结算或写入受控场景的假战绩。

## 2026-10-27：用户报告的画面/输入问题与快速测试模式

本轮按用户要求先处理人物破碎、地面格线、场景过少、D 键与原版音效，暂停新增玩法功能。截图均取自用户使用的内置预览浏览器，未以模拟输入代替原生 D 键验证。

- 可重复失败信号：`.venv/bin/python tools/check-visual-assets.py` 在修复前输出 816 帧缺少原始衣服叠层、0 帧通过。修复后输出 816 帧逐像素一致、0 失败。该检查核对源文件两层与实际图集裁出像素，浏览器另确认完整人物可见。
- 地面与环境：恢复 `map/0.bin` 原区域瓦片和完整物件条带布局；此前单独显示 48 px 场景竖条，会呈现残缺树木。地面现在使用整张 Canvas 纹理；截图未再看到旧式重复黑色方格接缝。第一次截图发现树冠完全盖住人物，随后增加遮挡透明处理并复拍；没有把首次失败截图当作验收通过。
- D 键：内置浏览器原生 `pressKey("d", durationMs=600)` 后，诊断坐标从 (1104.0,768.0) 到 (1239.7,768.0)，显示 `KeyD / d`，释放后“按住：无”。用户最初失败的完整现场未能保留，因此不宣称已证明原问题唯一根因；代码已统一物理键码、焦点和键盘优先于拖动，并通过同浏览器实测。
- 原版音效：28 个原始 PCM WAV、29 个事件映射，源哈希及非静音样本检查通过。浏览器显示 AudioContext 已解锁，真实战斗播放计数增加；冻结动作后实际点击“试听原版火球音效”，计数独立增加一次。没有合成音。操作系统输出设备和主观音量仍由使用者实际听感决定。
- 快速测试工具：实际刷出 10 只僵尸，HUD 显示 10 怪；加币后 1000；装配雷电术到第 2 槽成功；4× 设置、从战斗进入商店、再进入第 2 波和退出测试均已操作。测试局存档拒绝与结晶为 0 有独立回归。
- 动作检查：法师向右行走和战士向下攻击均截屏查看，衣服和四肢完整。原始武器/头发/头盔层尚未接入，不能把它们写成完成。
- 截图：`test-mode-d-proof.jpg`（D 键、坐标与工具）、`wizard-action-inspector.jpg`（法师行走与音效试听）、`warrior-fixed-attack.jpg`（战士攻击）；`visual-fix-iab.jpg` 是遮挡修复前发现人物被树冠完全盖住的历史证据。
- 自动测试 107 项通过；`npm run assets:check`、`npm run assets:visual-check`、`npm run assets:audio-check` 通过。资源为 4,173 帧、622 动画组、8 图集页，最大边长不超过 4096。音效缺口 beastflame 有明确记录，不替代为其他音色。
- 道士已有基础自动测试，但本轮未完成其全部边界与画面验收，普通职业入口保持关闭。不得将测试模式的“开发验证中”视为正式开放。

## GitHub Pages 发布准备 · 2026-10-27

- 添加项目子路径 `/mafa-survivor/` 下的 atlas/audio URL 兼容、独立版本与提交号、版本记录与测试反馈入口。
- 原版展示模式仍受素材门禁；单独选择 `original` 不会改变授权状态。灰盒候选构建禁用 public 目录复制，并扫描产物，确认没有原版图片、音频或地图二进制；尚未获用户确认前不部署这个候选方案。
- 本地候选用 5181 端口验证，原 5178 原版开发服务保留。第一次发现预览服务器未配置相同 base，JS/CSS 请求返回 HTML，已在配置相同前缀后通过 MIME/200 检查。
- 还复现了空资源初始化快于 React 订阅时，开始按钮一直禁用的竞态；改为订阅后复查 rendererReady，实际进入快速测试模式成功。
- 内置浏览器实际按 D 400ms，坐标从 (1104,768) 到 (1192,768)；刷怪后 HUD 11 怪（包含自然生成的一只），暂停生效；候选截图 `pages-graybox-candidate.jpg` 已查看。页面明确标为灰盒测试、原版音效未包含，不能把它写成原版画面上线。
- 测试工具升级到 Vitest 5.0.5，110 项通过；完整依赖与生产依赖审计均为 0 项漏洞。构建成功，体积提示仍存在。
- GitHub Pages 设置已开启为 workflow，正式游戏部署与版本标签等待公开素材方案确认。源码、CI 与发布流程可以先上传。

## v0.1.0-alpha.1 原版公开发布预检 · 2026-10-27

项目所有人明确确认原版公开分发授权，记录于 asset-authorization.json。发布范围由图片、原地图与原版音效的固定源提交台账覆盖，标记 AUTHORIZED_BY_PROJECT_OWNER，未宣称独立法律核验。

- 自动测试 113 项通过；4,173 帧 / 622 动画 / 8 图集检查无缺项；816 人物双层合成帧逐像素检查通过；28 个 WAV / 29 事件映射哈希与非静音检查通过。
- 本地生产版 `/mafa-survivor/` 原版 profile 可载入并进入快速测试；真实按住 D 500ms，X1104.0 →1217.7，Y768.0 不变，DOM 诊断显示 KeyD/d，松开无残留。
- 刷出 10 个半兽人后暂停，原版音效解锁且累计播放9次；检查截图 `.artifacts/pages-original-preflight.jpg`：衣服双层人物可见，森林物件按原条带布局组合，无重复黑色方格接缝。武器/头发/头盔装备外观联动仍未实现。
- 本次截图与操作是发布预检；最终 Pages 线上验证在部署完成后另记录。

### alpha.2 发布流水线修复

alpha.1 的首次 Actions 发布在获取上游地图目录树时返回 HTTP 504，未进入部署。地图目录很大，改为使用已经过源哈希登记的513项子集清单 `tools/map-asset-catalog.json`，仍逐文件核验 Git blob 哈希。alpha.1 标签保持不变，修复使用递增版本 v0.1.0-alpha.2，避免重写已推送标签。本地重新导入、113项测试和原版 Pages 构建通过。

### alpha.3 首次下载缓存修复

alpha.2 已成功绕过超大地图目录，但多个技能书共用 `texture/item/00000130.PNG`，冷缓存的并发线程可能同时写同一文件，导致另一个线程读取部分内容，哈希门禁阻止了错误产物部署。新增单文件互斥与哈希验证后原子替换，并自动修复部分缓存；图片与音效共用此机制。3项 Python 回归覆盖36并发消费者只下载一次、损坏缓存修复和错误源不落盘。113项游戏测试、3项缓存测试及本地原版构建通过；采用手动工作流先验证云端完整导入，成功后再推 alpha.3 阶段标签。

### alpha.3 线上验收完成 · 2026-10-27

- 手动首部署 [40444312680](https://github.com/holynova/mafa-survivor/actions/runs/40444312680) 成功，随后相同提交的标签发布 [40444757275](https://github.com/holynova/mafa-survivor/actions/runs/40444757275) build/deploy/release 全部成功。
- 正式预发布：[v0.1.0-alpha.3](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.3)。公开 Pages：<https://holynova.github.io/mafa-survivor/>。线上 version.json 返回 v0.1.0-alpha.3 / original / `8c8bd3de518de4a4236a88a429edf489c6a184db`，与标签提交一致。
- 公网资源清单、音频清单返回200；实际下载一个原版 WAV，其 SHA-256 与清单一致，Content-Type 为 audio/wav。
- 内置浏览器的自动化连接在公网导航后超时，改用原生 Chrome UI 完成线上试玩；未把连接超时冒作游戏资源失败。Chrome 首页完整加载原版资源并显示正确版本。
- 进入快速测试模式，实际 D 键500ms：X1104.0 →1210.3，Y768.0，KeyD/d；松开后按住集合为空。原版音效已解锁，Chrome 标记正在播放音频，计数8→32。
- 生成10个半兽人、暂停后画面13怪物，工具、人物、地面、树木与火球效果可见。全屏查看截图 `.artifacts/pages-original-live-fullscreen.png`（Release 附件同名）：未见人物衣服碎层或地面黑网格；截图保留版本、坐标、音频计数和工具状态。
- 这些是短时功能/视觉验收，16.7ms 面板采样不代表目标设备P95性能达标。武器/头发/头盔、完整章节/AI、道士最终验收与平衡仍见 STATUS.md；此版本为开发测试版。


## alpha.4 本地阶段验收 · 2026-10-27

用户截图报告树边贴图错误，要求开局武器、装备外观与地面阴影。

- 红色回归：`npx vitest run tests/map-render.test.ts` 在旧路径实测2项失败：相邻树条带 alpha 得到 `[0.12,0.12,0.12,1]`，低层物件深度319错误高于同格人物304。提取的函数由实际 renderer 调用，不是单独模拟另一套透明逻辑。
- 修复：树条带不再按角色矩形范围独立降透明度；保留源 alpha。源 `OBJD_OVERGROUND0` 置于同格人物之前。树冠遮挡样本以源 PNG alpha 检测，只给人物和武器补淡色轮廓，保持树冠完整。
- 装备：木剑为真实开局装备（属性/替换/出售参与原有规则）。itemrecord.shape 映射经过 WEAPON_BEGIN=1 偏移，逐帧 weaponorder 前后层同步。27件武器19模型、7件衣服7模型；未核验的6件高级模型不投放。
- 自动验证：123项游戏测试 + 3项 Python 缓存测试通过；15,165帧 / 33图集检查通过。2,720人物双层合成帧、5,168武器帧、3,920阴影帧对照源像素0差异；28原版WAV/29事件映射检查通过。首批9图集，24个可选模型图集按需加载。生产子路径构建通过。
- 真实Chrome：开局木剑/基础布衣截图 `alpha4-starter.png`；D500ms从X1104→1213.3进入树冠，A500ms返回1104，Y768不变。树条带不再产生矩形透明缺口。树后轮廓完整图 `alpha4-tree-silhouette.png`，另有局部诊断图 `alpha4-cover-detail.png`（只用于检查，不代替完整截图证据）。
- 真实Chrome：屠龙 + 战神盔甲外观明确区别于开局，站立/右向攻击截图 `alpha4-warrior-wear.png`、`alpha4-warrior-attack.png`。动作阴影贴地。用户切换Chrome后停止前台点击，余下验收改用独立后台内置浏览器。
- 后台内置浏览器：骨玉权杖 + 恶魔长袍行走/施法，刷出10半兽人，检查原阴影、源位置与完整衣服，截图 `alpha4-mage-wear.jpg`、`alpha4-mage-monster-shadows.jpg`；道士仅测试验证角色，检查逍遥扇 + 幽灵战衣正面攻击/左上站立，截图 `alpha4-taoist-front.jpg`、`alpha4-taoist-wear.jpg`。未把外观检查冒作道士技能最终验收。
- 全部本地截图在 `.artifacts/`，已实际查看。面板16.7ms为短时采样，不代表300怪或移动设备性能达标；完整模型图集常驻显存、移动端内存与长时性能仍需专门评估。
- 正式在线版本与发布结果在完成部署后另记录，不以本地截图代替线上验收。

### alpha.4 素材缓存隔离

发布前增加提交号查询参数，统一覆盖素材清单、图集PNG/JSON、原音频清单/WAV和CSS图标。回归测试先在旧实现失败（不同提交仍得到同一个 manifest.json URL），修复后通过。发布使用隔离工作树固定在已验收源码，避免混入其他阶段正在进行的改动。

### alpha.4 正式发布与公网文件核验

- [标签发布工作流 40473943929](https://github.com/holynova/mafa-survivor/actions/runs/40473943929) build/deploy/release 全部成功；[v0.1.0-alpha.4](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.4) 已于2026-10-27发布。最终冻结发布提交 `0450ff8b34c5643bc69d81b5b32f49f050889ef9`，工作流确认139项游戏测试通过，另3项缓存测试通过；前文123项为本地早期检查时的计数。
- 在线 version.json 返回 alpha.4 / original / 0450ff8，匹配标签；在线原版清单15,165帧、33图集。33张PNG逐一HEAD返回200且Content-Type=image/png；实际下载原版WAV的SHA-256匹配清单。记录保存在 `.artifacts/alpha4-online-http.json`。
- 提交版本查询参数统一附在素材URL上，防止浏览器缓存旧图集配新坐标。对应修正已合并回远端main，保留后续阶段。
- 后台内置浏览器在导航公网时持续超时，最终公网浏览器交互/截图尚未完成；已暂停前台Chrome操作并请求用户许可。不能把本地截图冒称公网截图。本次Release附带的视觉证据明确保留本地文件名。

### 长模拟 CI 时限

发布后补文档的 Source checks 运行40475210450中，双种子长局模拟完成所有断言但耗时5068ms，超过 Vitest 默认5000ms。此为功能/可复现性回归，不是帧率验收，给两个全局长模拟单独设置20秒上限，保留全部断言与种子。正式 alpha.4 标签的139项测试已通过，游戏代码与资源不因此修改。

## alpha.5 本地内容阶段验收 · 2026-10-27

- 基线178项测试；本阶段补充正常/试玩道士选职重开、种子176真实长局、敌弹命中/横移躲避/召唤物挡弹、正常波次投放、半兽勇士预警后命中/躲避、Boss召唤300怪上限。最终191项游戏测试通过。三职业真实步进模拟均经过升级与商店后正常死亡，道士第4波125击杀/3商店/6升级；不将机器人死亡探针当成通关或平衡验收。
- 红色复现：`npx vitest run tests/forest-enemies.test.ts --reporter=verbose` 在修复前实测敌弹直射1秒后生命仍135，命中断言失败。旧弹体`targetId=-1`只能进入敌人碰撞查询，根本没有玩家/宝宝命中分支。现使用敌方阵营分支和飞行线段判定，保持玩家自身闪避/受击间隔，宝宝先接触可挡弹；同一命令命中与躲避均通过。
- 新源图导入后16,509帧/2,806动画/35图集检查通过；2,720人物合成帧、5,168武器帧、2,688怪物帧、4,592阴影帧原像素对照0差异。28原WAV/29事件、3项Python源缓存测试通过。生产Pages子路径构建通过。新增模型还校验源lookID，不以换名旧图代替新怪。
- 在独立后台内置浏览器测试`http://127.0.0.1:5181/mafa-survivor/`生产构建，未操作用户前台Chrome与现有页面。普通菜单道士可选，开局135HP/火符/木剑，正常结束保存战绩成功；装备面板红毒与优先宝宝切换生效，关闭后恢复战斗，伤害加成正确标为道术。
- 实际D键1900ms从X1104.0移动到1516.1，Y768不变；随后到1777.7，按住集合回到无。在树后和开阔地查看人物、衣服、武器、地面和阴影，无缺身体帧或地面黑网格；树冠维持完整源条带。截图`alpha5-taoist-normal.jpg`、`alpha5-taoist-controls.jpg`、`alpha5-orc-warrior.jpg`。
- 用真实测试工具分别生成半兽战士、毒蜘蛛与半兽勇士，检查源模型完整性、阴影和动画。关闭无敌并用精神力战法替换火符，观察可见绿毒弹飞行及非无敌生命135→123；截图`alpha5-spider-model.jpg`、`alpha5-spider-projectile.jpg`。弹体独占伤害与不伤敌方同伴由隔离回归测试覆盖。
- 同时装备骷髅、神兽、治愈、施毒与火符，换逍遥扇/幽灵战衣，召唤成功、跨波仍在场。可见骨骼/神兽及动作阴影，截图`alpha5-taoist-summons.jpg`、`alpha5-taoist-summons-settled.jpg`。半兽勇士金色直线/目标圈预警、随后冲锋，截图`alpha5-orc-brave-warning.jpg`同时保留人物与双召唤。
- 全部本地截图在`.artifacts/`且已经实际查看。本地开发菜单早期截图与冻结生产构建截图分开；仅生产构建截图作为本阶段发布证据。短时16.7ms不代表P95达标。原版神兽喷火音效仍无核验映射，没有替换合成音。
- 本阶段尚未交付矿洞、寺庙与局外持久化，也没有完成道士全部多构筑通关、移动端内存/性能或全GDD退出条件。在线发布与浏览器验收结果在部署后另记。
- 最终生产构建另测技能栏毒素按钮：点击「切换为红毒」后HUD显示「施毒术 · 红毒」，再切回绿毒，装备面板同为绿毒；截图`alpha5-poison-hud.jpg`。切换没有增加技能槽，暂停时HUD按钮禁用，装备面板仍可调整。

### alpha.5 正式发布与公网文件核验

- 发布提交`a4350ec7341ea5223f7fe8d6c9662b74281143fb`。手动预检[40493742042](https://github.com/holynova/mafa-survivor/actions/runs/40493742042)和标签工作流[40494059708](https://github.com/holynova/mafa-survivor/actions/runs/40494059708)均成功，后者build/deploy/release全部完成；Source checks [40493742292](https://github.com/holynova/mafa-survivor/actions/runs/40493742292)成功。[v0.1.0-alpha.5](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.5)为公开预发布。
- 在线version.json返回alpha.5 / original / a4350ec，匹配阶段标签。在线16,509帧/35图集，三个新增模型均有8方向行走动画；35张PNG逐一HEAD200、Content-Type=image/png；实际原WAV下载哈希匹配。证据`.artifacts/alpha5-online-http.json`与三张本地生产截图上传至Release。
- 独立后台内置浏览器公网导航返回后，读取AX状态30秒超时并重置工具连接。最终线上交互/截图仍未完成；没有改用前台Chrome或操作用户现有页面。本地生产构建验收和公网HTTP核验分别记录，不混称线上画面验收完成。

## alpha.6 矿洞阶段本地验收 · 2026-10-27

- 实装源`D401.bin`的(118,112)起46×48格战场，1,589通行格，安全出生点(1080,752)。地图源SHA与区域固定；导航测试夹具逐格和导入结果比较。18,544帧/3,142动画/37图集通过资源门禁，11基础图集、2矿洞图集及24换装图集按需载入。2,720人物合成帧、5,168武器帧、3,536怪物帧、5,440阴影帧对照源像素0差异；28原WAV/29映射检查通过。
- 211项游戏测试、6项Python源资源测试通过；生产Pages子路径构建通过。新增测试包含真实原矿洞通行网格上的50怪移动与出生、围墙通道追击、箭矢碰墙、击退途中碰撞、尸王预警/躲避/召唤上限/真实狂暴、章节专属Boss结算、旧库迁移与并发结算/解锁。
- 红色反馈：`npx vitest run tests/mine-combat.test.ts --reporter=verbose` 修复前2项失败，自动火球选到墙后目标1而不是可见目标2；窄道火球前进1秒后洞蛆HP仍26。修复目标视线筛选，并把弹体22px视觉高度与地面通行坐标分开，原命令全部通过。无目标时0.15秒重查，不空耗技能CD。阴影和原图不因此修改。
- 真实长模拟：矿洞种子176使用合法避敌/拾取输入、未修改生命和时钟，完成三波/两次商店，105秒时未击败尸王而失败，17击杀、Lv3；不是通关率或平衡验收。旧的只追逐掉落物的矿洞探针在第1波死亡，保留为测试策略改进的原因，不改游戏数值强行保送。比奇三职业仍执行各自固定输入回归。
- IndexedDB自动测试覆盖从v1战绩库迁移结晶、旧战绩完整保留、花掉结晶后重复结算不补发、并发解锁只扣一次、试用与测试不发结晶。格式异常的局外进度保留原数据并报告；备份/恢复UI尚未完成。矿洞解锁价3结晶，对应一次正常比奇通关；试玩与测试可直接进入。
- 独立后台内置浏览器验证生产`http://127.0.0.1:5181/mafa-survivor/`，未操作用户现有页面/前台Chrome。菜单第二章0结晶时正常远征不可进入，短局试玩可进入；最终菜单把进入按钮放在职业说明前，720px高视口可直接看到试玩入口。截图`alpha6-mine-menu.jpg`。
- 实际非无敌试玩经过Lv2三选一、选雷电术、D右移、第一波商店、进入第二波及主动结束；结算显示尸王/试玩不发结晶/战绩已保存。回营地刷新后余额仍0。截图`alpha6-mine-trial-combat.jpg`保留真实低血与战斗画面；没有把测试模式无敌当成普通试玩。
- 输入实测：矿洞D600ms从X1080到1186.3，Y752，停在源通行障碍边缘；新测试局A600ms从X1080到948，Y752，松开按住集合为无。矿洞→比奇→矿洞切换后分别恢复源地形、出生点、章节标签和对应Boss，无旧地形叠留；回比奇D500ms复测树冠完整与人物遮挡轮廓，截图`alpha6-return-to-forest.jpg`。
- 分别刷出骷髅弓箭手、骷髅战士、洞蛆与尸王，检查完整身体/武器、原动作阴影、地面和源场景物件；截图`alpha6-skeleton-archer.jpg`、`alpha6-skeleton-warrior.jpg`、`alpha6-cave-maggot.jpg`、`alpha6-corpse-king-model.jpg`。早期开发首看`alpha6-mine-first-look.jpg`不替代最终生产证据。
- 测试按钮降低Boss至49%并让真实AI技能就绪，恢复实战后实际召唤僵尸、进入震地预警，截图`alpha6-corpse-king-warning.jpg`在13秒、11怪场景记录130px固定预警圈；伤害/躲避与狂暴CD另由模拟断言验证。冻结清场发现的旧死亡帧残影已清理；后续清场/切图截图无残留。生产浏览器warn/error日志为空。
- 所有本地图片均保存并实际查看；短时16.7ms不等于300怪P95、移动内存或长时性能达标。沃玛/祖玛、完整平衡、高级外观及完整GDD退出条件未完成。正式在线版本和交互验收在部署后另记录。

- 最终窄道回归发现宝宝用16px移动半径、导航用12px，导致单格通道内无法前进；统一实际移动半径为12px，保留出生/传送的16px安全检查。修复前红色复现、修复后通道移动断言通过，最终19个文件/211项游戏测试通过。

### alpha.6 正式发布与公网文件核验

- 冻结提交`81f2fcf5cfe71a3eca2391293daa1daeaf09077a`；[标签工作流40504313748](https://github.com/holynova/mafa-survivor/actions/runs/40504313748)build/deploy/release全部成功，Source checks 40504305353成功。Release附带三张明确标为本地生产的真实截图与HTTP核验JSON。
- 公网version.json为alpha.6/original/81f2fcf；18,544帧/37图集，mine源D401.bin与SHA及出生点一致。37张PNG逐一HEAD200/image/png；28个原WAV实际下载SHA256全部匹配。证据`.artifacts/alpha6-online-http.json`。
- 独立后台IAB直接截图曾成功显示部署前alpha.5菜单；alpha.6部署后重载超过30秒、重连超过60秒，工具连接重置，因此未取得alpha.6线上交互画面。旧版公网截图不作为新版验收。未操作用户前台Chrome或既有测试页；本地alpha.6生产交互与截图已完成，线上交互验收仍待补。

## alpha.7 寺庙阶段本地验收 · 2026-10-28

- 沃玛源D024的(28,28)、祖玛源D501的(196,176)起46×48格，通行格1993／1748，源SHA与导航夹具逐格核对。8类新敌人分别使用源lookID 0x29/2A/2B/2D/54/52/53/55；完整内容库22类，寺庙两地图分别进入，未复制矿洞场景改名。
- 20个测试文件／231项游戏测试通过。覆盖预警后命中、横移躲避、三路物理箭、雕像远距静止和受击／靠近苏醒、卫士物防与魔防区分、勇士冲锋锁点和硬直、两位教主分段攻击及半血四段、圣言／诱惑Boss免疫、每20秒至多一批援军／无掉落／300怪上限、源地图40怪反复步进不进墙、寺庙事务解锁跨实例保存。
- 原资源22,709帧／3,830动画／42图集检查通过，11基础／2矿洞／5寺庙／24换装图集；人物2,720合成帧、5,168武器帧、5,376怪物帧与7,280阴影帧逐像素0差异，28原WAV／29映射通过，6项Python源资源测试通过，生产Pages子路径构建通过。19个原武器模型、7个原衣服模型与旧源路径／哈希完整保留。
- 独立后台IAB真实测试本地生产5181；不操作用户现有页面。沃玛菜单显示第三章／6结晶、0余额正常远征不可进入、短局试玩可直接进入；实际进入普通试玩、死亡后战绩保存及返回，再战可用。站立不操作的试玩20秒死亡不是平衡或通关证据；早期暂停模糊图不用于模型验收。
- 快速测试D600ms实测沃玛X1080→1212，Y752；祖玛X1080→1138.7停在原障碍边缘。回比奇需把焦点从表单交回战场再测，D1100ms从X1104→1342.3、Y768，按住集合恢复无。截图alpha7-return-forest.jpg记录完整树冠与被遮挡人物轮廓，寺庙物件无残留。表单编辑时不把D当移动属于既有输入保护。
- 每次清场后单独生成8类新怪、查看身体／武器／原阴影与地面；截图alpha7-womaWarrior/womaBrave/flameWoma/womaLord/zumaGuard/zumaArcher/zumaStatue/zumaLord.jpg。模型皆实际查看；寺庙石地的接缝为源瓦片纹理，没有额外绘制黑色调试网格。
- 最终检查发现雕像只用普通idle会掩盖潜伏状态；依据固定客户端clientzumamonster.hpp补入gfx动作8，潜伏取第0帧、苏醒取0–5帧及配套阴影，未染灰或改源像素。最终构建重新检查潜伏图alpha7-zumaStatue.jpg及靠近后的alpha7-statue-awaken.jpg，显示原版苏醒过渡与预警环。
- 使用真实测试UI触发Boss半血与CD就绪，继续实际AI，得到沃玛873/1800HP电光／第二段锁线／2援军截图alpha7-woma-warning.jpg，祖玛1225/2500HP初段警告／3援军截图alpha7-zuma-warning.jpg。连续段数及伤害／躲避另由模拟断言验证。8火焰沃玛环形混合视线场景实际出现源火焰弹，截图alpha7-flame-projectile.jpg；6祖玛弓箭手实际出现散射箭，截图alpha7-zuma-arrows.jpg。未把强制降血当正常通关。
- 生产浏览器warn/error日志为空。全部截图保存在.artifacts并实际查看。Vite报告主JS约1.68MB的体积警告，构建成功；未据短时16.7ms宣称P95、低端设备或移动内存达标。
- 未完成项：三职业多构筑的矿洞／寺庙正常通关、完整难度曲线、全部墙体／拥挤边界、旧Boss召唤频率与GDD20秒约束统一、高级外观、局外天赋、备份／恢复和局中续玩。线上发布与最终公网交互另记。

### alpha.7 正式发布与公网核验

- 固定提交`7ef5accff5c190d88ff9d242e66557a2a0179e48`；[标签工作流40543810174](https://github.com/holynova/mafa-survivor/actions/runs/40543810174)build/deploy/release全部成功，Source checks 40543751805成功。
- 公网version.json为alpha.7/original/7ef5acc；22,709帧／42图集。42张PNG逐一HEAD200/image/png、28原WAV实际下载SHA256全部匹配。沃玛／祖玛源路径和SHA、8新怪八方向行走、雕像8方向潜伏／6帧苏醒序列核对通过。记录alpha7-online-http.json。
- 独立后台IAB真实导航公开Pages的?stage=v0.1.0-alpha.7，直接截图成功：alpha7-online-menu.jpg显示版本alpha.7／7ef5acc与比奇、矿洞、沃玛、祖玛入口。随后尝试按钮操作30秒超时、连接重置，未完成线上战斗交互；不把菜单截图当成公网实战。用户前台Chrome和现有页面未操作。
- Release附六张本地生产战斗／雕像／树冠截图、一张真实公网菜单和HTTP证据；所有照片来源已明确标注。完整职业通关、平衡、性能和GDD退出条件继续开发。

## alpha.8 战斗公平性阶段本地验收 · 2026-10-28

- 23个文件／250项游戏测试、6项Python源测试、22,709帧／42图集与28原WAV检查、生产Pages构建通过。原图逐像素检查仍为2,720人物合成／5,168武器／5,376怪物／7,280阴影帧，0差异；本阶段使用相同固定源素材。
- 红色命令：npx vitest run tests/combat-fairness.test.ts --reporter=verbose。修复前六项实测失败：远程怪0.5秒时已射出弹体，Boss警告内X1264→1216，召唤CD15／8秒不符20秒，自动火球改打目标2。修复后同一命令六项通过。源码路径分别进入共享enemy-ai、明确的跳跃状态、导航召唤位置与Skill.focusTarget；不是只修改测试断言。
- 先修正控制器自身的近节点停滞：tests/simulation.test.ts修复前输入X=0，修复后正向移动；策略哈希固定后对照alpha.7引擎与新引擎。完整36局均走真实步进、合法选择和交易，0不变量失败，2局比奇法师通关；表格及源码／策略证据见SIMULATION.md。.artifacts内保留before-comparable、after-matrix、simulation-summary JSON，旧跳波用例已明确改名为状态转换烟测，不冒充完整模拟。
- 独立后台IAB测试本地生产5181，未操作用户现有页面／前台Chrome。自动走位开启、3只近敌时，坐标1104/768→1075.5/739.5；D可手动接管，松开后按住集合为无，自动走位保持开启。早期诊断冻结后残留KeyD已修复，alpha8-autowalk-manual.jpg为最终截图。
- 开阔地刷骷髅精灵，真实AI半血／技能就绪，查看0.8秒锁定落点预警、后续0.6秒飞行，原身体完整且原影留地；截图alpha8-boss-jump-warning.jpg与alpha8-boss-airborne.jpg。初次树下截图与最终开阔地截图分开，最终文件已覆盖为开阔地复测，不以树冠遮挡推断缺帧。
- 原毒蜘蛛0.7秒射击预警线及完整模型已实测截图alpha8-spider-warning.jpg。普通沃玛短局实际进入、移动后站立，25秒／2击杀／Lv1死亡并成功保存战绩；alpha8-woma-trial.jpg记录真实失败，不作为通关或成长过关证据。
- 四场景源通行图都参与夹具比对；旧版同策略比奇道士在881秒出现的墙内召唤稻草人异常，在新入口及36局中未再出现。新源码单位测试还验证勇士不进入普通群、四章首波数量和基础HP／伤害、金币面额与早期技能选择。
- 所有截图均实际查看；生产浏览器warn/error日志为空。短时16.7ms不代表300怪P95；主JS约1.68MB仍有构建体积警告。四场景多构筑正常通关、10k种子、经济预算、存档恢复／续玩、高级外观与设备性能验收仍未完成。正式发布结果在部署后另记。

- 最终生产构建重新从种子176开启道士沃玛测试，关闭无敌、开启自动走位与4倍速；59秒自然达到Lv2／4击杀／33金币，未加血或跳波。首次选择含召唤骷髅，实际选择后宝宝进入战斗。截图alpha8-taoist-growth.jpg、alpha8-taoist-skeleton.jpg均已查看；火焰遮挡的早期召唤截图不作最终证据。
- 浏览器复测发现展开的测试工具遮住第三张升级卡，现进入升级／替换／商店／终局时自动收起，仍可手动展开。重建后实测Lv2三选一全部完整可见；最终250项测试和生产构建再次通过。

### alpha.8 正式发布与公网核验

- 冻结提交`6ba8a893c905be2f89663ae14ec7dad618908d6a`；[标签工作流40556922133](https://github.com/holynova/mafa-survivor/actions/runs/40556922133)build／deploy／release全部成功，Source checks 40556899413成功。[v0.1.0-alpha.8](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.8)已公开预发布。
- 从干净的该提交重跑三种子36局，sourceDirty=false、控制器SHA不变，与冻结前36局结果逐项完全相同。0不变量失败、2通关，alpha8-frozen-matrix.json与alpha8-frozen-summary.json作为Release附件；不把重复运行当作72个独立样本。
- 公网version.json为alpha.8／original／6ba8a89；四场景源路径／SHA／完整walk夹具一致，42张PNG逐一HEAD200/image/png，28原WAV实际下载SHA256全部匹配。在线JS入口返回正确类型，22,709帧完整；证据alpha8-online-http.json。首次核验脚本假定旧mine夹具有sourcePath而KeyError，改为从已登记map-regions核对路径、夹具核对SHA与walk后重跑通过；不是产品地图故障。
- 独立后台IAB导航公开Pages的?stage=v0.1.0-alpha.8并直接截图，alpha8-online-menu.jpg实际显示alpha.8／6ba8a89和四个场景入口。随后尝试可见试玩按钮，30秒超时并重置连接；没有完成公网战斗交互，没有操作用户现有页面或前台Chrome。
- Release附五张真实本地生产截图、一张真实公网菜单、冻结模拟完整报告／汇总和公网HTTP证据，名称／标签区分本地与公网。250项测试通过不等于完整平衡；职业通关、10k种子、300怪P95、移动内存和完整存档等继续开发。


## alpha.9 近战与输入阶段本地验收 · 2026-10-28

- 最小复现命令：npx vitest run tests/melee-navigation.test.ts --reporter=verbose。修复前弓箭手追击15秒最近65.840966px、超过48px普攻；半月／刺杀穿源实墙把两只100HP目标降至78／79和74／76。修复后同命令通过，扩展至门洞可命中、墙后目标不抢同侧目标朝向、烈火蓄力不过墙／不空耗、真实矿洞样例及正常／试玩隔离。
- 单变量探针只改弓箭手ranged标记，旧控制器的普攻0／击杀0变为43.83／1；实际修复将战士近战间距优先于75px远程避让，同一真实ranged=true场景达到39.509373px／普攻43.83／击杀1。该隔离用例禁止额外波次生成，完整矩阵不使用隔离钩子。
- V4同控制器哈希54bbfa14f07727d3708325cb0cf43b6a1e5c7d0544b4628afe758132c8d581f5，两组各12局战士分别跑alpha.8标签引擎与当前引擎，全部真实终结、0不变量异常、0通关。对照含V3旧结果，逐项见SIMULATION.md；不能用控制器变化宣称游戏平衡提升。
- 258项游戏测试／24文件、6项Python资源测试通过；原图2,720人物合成／5,168武器／5,376怪物／7,280阴影帧对照0差异，22,709帧／42图集与28原WAV／29事件门禁、生产Pages子路径构建通过。主JS约1.68MB体积警告仍保留，未作300怪P95或移动内存达标声明。
- 独立后台IAB使用本地生产5181，未操作用户现有页面或前台Chrome。矿洞D600ms：X1080→1185.9、Y752，松键为无；alpha9-mine-input.jpg已查看。换真实井中月／重盔甲，自动走位绕矿壁追弓箭手，约5秒实际贴近并打出33伤害；alpha9-archer-contact.jpg显示源武器／完整身体／阴影。此换装和无敌只属画面测试，不作基础数值平衡证据。
- 最终隔墙样例在矿洞源位置1368／688，原walk阻挡区包含骨骸等源物件，不是人为增加的墙。关闭无敌、自然刷怪，半月／刺杀和两只固定速度0的骷髅战士真实步进3秒，依旧2怪、0金币／0击杀，技能就绪；alpha9-mine-wall-probe.jpg。开启自动走位绕源阻挡3.5秒后，出现27／25伤害、1击杀／7金币、刺杀2.6秒冷却，alpha9-mine-wall-detour.jpg。固定目标样例不是正常通关。
- 回比奇复测发现真实焦点缺陷：选复选框后点Canvas，DOM activeElement仍为INPUT[type=checkbox]；D600ms后X1104／Y768不变，计时推进且KeyD有记录。浏览器脚本按“实战→切自然刷怪→点击游戏战场→D600ms→冻结”稳定复现，alpha9-focus-red.jpg已保存；Phaser阻止默认指针聚焦，MovementInput正确忽略表单键盘输入，需在战场pointerdown显式恢复Canvas焦点。

- 焦点修复后的同一浏览器脚本：点击战场后activeElement=CANVAS／aria-label=游戏战场，D600ms从1104／768移动到1230.4／768，松键为空；alpha9-focus-green.jpg实际显示树后完整轮廓、完整树冠与换装。输入保护仍由MovementInput保留，只有用户实际点Canvas才恢复战场焦点。生产warn/error日志为空。最终258项测试及生产构建再次通过。

- alpha.9固定提交56525d7cb8cf794fff396231537403de603e886e，从干净工作树执行三职业×四场景×三种子36局，V4哈希不变；全部正常终结、0不变量异常、2局比奇法师通关，12局战士与冻结前完全一致、0通关。完整冻结报告与同控制器对照分别保存，重复运行不算新增样本。


### alpha.9 正式发布与公网核验

- [标签工作流40596882903](https://github.com/holynova/mafa-survivor/actions/runs/40596882903)build／deploy／release全部成功，Source checks 40596866324成功；公开预发布[v0.1.0-alpha.9](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.9)固定56525d7cb8cf794fff396231537403de603e886e。
- 公网version.json为alpha.9／original／56525d7；四地图源路径／SHA／完整walk夹具一致，22,709帧／42张PNG逐一HEAD200/image/png，28原WAV实际下载SHA256全部匹配，JS入口类型正确。alpha9-online-http.json已附Release。
- 独立后台IAB实际导航公开Pages，alpha9-online-menu.jpg显示alpha.9／56525d7。此次成功点击短局试玩，实际法师普通试玩有自然刷怪、自动火球、D800ms输入和受伤；31秒／13击杀／20金币、94→93HP，无无敌／改血／跳波。alpha9-online-trial.jpg记录真实公网战斗、完整树冠及被遮挡人物轮廓；暂停后AX显示战斗已暂停、93HP／32秒。
- 随后继续按钮／S键流程30秒超时、连接重置；查回同一独立页后绑定仍超时。升级、商店与新测试工具的公网交互尚未完成，不把31秒普通试玩冒作完整一局或正常通关。用户现有页面和前台Chrome全程未操作。
- 最终源码构建重新复测隔墙／绕障碍，截图alpha9-mine-wall-probe.jpg和alpha9-mine-wall-detour.jpg覆盖为最终本地生产证据；alpha9-focus-green.jpg同为最终生产输入回归。Release附这三张本地截图、两张真实公网图片、冻结36局完整报告／汇总、V3/V4与新旧引擎战士对照及HTTP证据。
- 完整职业平衡、10k独立种子、300怪P95、移动内存、完整存档／高级外观仍未完成，保持在STATUS／ACCEPTANCE中。


## alpha.10 成长与商店阶段本地验收 · 2026-10-28

- 最小复现命令npx vitest run tests/growth-spec.test.ts --reporter=verbose：修复前9项中8项失败，包含第2／6／12波HP偏高、拾取48≠70、升级20≠25／5≠8、可锁3件和锁2装备后无通用强化。修复后9项通过；第1波全部22怪基础数值仍正确。普通／原生精英／Boss均走真实生成入口，升级使用实际选择接口，50次保留装备刷新保持同一实例。
- 最终25文件／268项游戏测试、6项Python、22,709帧／42图集、28原WAV／29事件、人物2720／武器5168／怪物5376／阴影7280原像素0差异、生产Pages子路径构建通过。旧半兽勇士第4波期望从1.39修正为GDD1.36；Vite约1.68MB体积警告保留，不作性能达标声明。
- 同一V4控制器三职业×四场景×三种子36局，0不变量异常、1局比奇法师通关；上一版2局，不能宣称整体通关率提高。部分矿洞／祖玛推进更远，战士仍未通关；见SIMULATION.md与完整对照JSON。
- 独立后台IAB测试本地生产5181；测试工具加1000金币并跳到商店用于交易／界面隔离验证，不作正常经济或成长证据。先锁玻璃戒指／布衣，第三锁按钮isEnabled=false；刷新扣20，余额980，锁定两件依旧85报价，新增经验／轻装强化。截图alpha10-shop-locks.jpg实际查看，四商品／计数／迎战按钮在720px高视口完整可见。
- 用可见测试工具进入第2波商店，两锁定装备和85原报价保留，新通用持续／拾取强化分别按136／73正常波次报价；alpha10-shop-retained.jpg。解锁戒指后新锁按钮恢复可用；查看属性70px，实际购买拾取强化I后84px且列表×1，alpha10-pickup-radius.jpg／alpha10-pickup-passive.jpg已查看。
- 重置测试后切过复选框并点击战场，D600ms从1104／768→1227／768，松键为空，焦点修复未回退。实际井中月／重盔甲、树后完整轮廓与完整树冠见alpha10-forest-input.jpg；向左移动到开阔地，真实工具生成5半兽人，源身体／武器／地面／阴影完整，alpha10-models-shadows.jpg已查看。没有额外黑网格或独立树条带透明切片，生产warn/error日志为空。
- 测试无敌／固定动作／加金币／跳波仅用于相应界面和模型验收，完整36局使用真实正常规则。用户现有测试页和前台Chrome未操作。正式发布和公网结果另记。

- 补充封顶锁定边界：保留的拾取道具在属性封顶后已不可购，不能代替可用强化保底。新增同源库存50次刷新用例先红后绿，保留旧锁定实例并补合法强化；最终10项成长回归／268项总测试通过。

- 最终库存封顶边界修复后重建，并再次从菜单实测锁玻璃戒指／布衣及刷新，alpha10-shop-locks.jpg覆盖为最终生产截图。固定提交1bab703469a1f00f208b70c7373f27f581b21a7f在干净工作树上重跑36局，与冻结前结果逐项一致；1通关／0不变量异常，V4哈希不变。


### alpha.10 正式发布与公网核验

- 固定提交`1bab703469a1f00f208b70c7373f27f581b21a7f`；[工作流40603853104](https://github.com/holynova/mafa-survivor/actions/runs/40603853104)build／deploy／release全部成功，Source checks 40603811513成功。[v0.1.0-alpha.10](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.10)公开预发布。
- 公网version.json为alpha.10／original／1bab703；22,709帧／42图集，四源地图路径／SHA／walk夹具一致，42张PNG逐一HEAD200/image/png；28原WAV实际下载SHA256全部匹配，JS入口200且类型正确。alpha10-online-http.json已附Release。
- 独立后台IAB真实导航?stage=v0.1.0-alpha.10，截图alpha10-online-menu.jpg显示alpha.10／1bab703；随后尝试选战士15秒超时、连接重置，alpha.10公网战斗／商店交互未完成。alpha.9的31秒公网试玩不作为新版交互证据；用户现有页面和前台Chrome未操作。
- Release附四张本地生产图片（最终商店、基础拾取、购买后拾取、完整模型／阴影）、一张真实公网菜单，以及完整冻结36局、冻结汇总、同策略前后对照与公网HTTP共四份JSON；本地与公网、冻结结果与旧版对照分别标注。完整平衡／10k种子／经济总预算／速度单位和精英奖励等数值审计／性能／存档／高级外观继续开发。


## alpha.11 武器成长阶段本地验收 · 2026-10-28

- tests/weapon-growth.test.ts先红（6项中5失败），再修复第3／6／9波武器候选与非变异预览；覆盖三职业、多个种子、两件已锁衣甲＋通用强化＋最低档升级武器、最高档无升级和实际购买后属性一致。tests/simulation-shop.test.ts锁定／攒钱先红，修复后覆盖急救、预约兑现、过时预约释放与trace不改变决策。最终27文件280项游戏测试、6项Python通过。
- 原版22,709帧／42图集、28原WAV／29映射、人物2720／武器5168／怪物5376／阴影7280像素0差异、Pages生产子路径构建通过。Vite体积警告保留，不作性能验收。
- 独立后台IAB本地生产5181实际战士测试模式，关闭自然刷怪、站立冻结，再通过可见跳波／商店操作进入第3波；此步骤仅验库存／界面，不作正常经济成长证据。0金币时破魂191、短剑349、修罗349显示禁购；破魂攻击区间12–19→14–22。锁破魂／轻装强化II后第三锁isEnabled=false。alpha11-shop-restock.jpg已查看，1280×720下四卡、双锁提示、装备栏和迎战按钮完整可见。
- 用可见测试工具加1000金币后实际购买破魂，按191报价扣款及木剑25回收，余额834；属性面板攻击14–22，与卡片预览一致。alpha11-purchased-stats.jpg已查看。加金币／跳波不进入正常战绩或结晶。
- 切换真实井中月／重盔甲，表单操作后点战场D600ms，X1104→1230.4，松键为空，诊断KeyD/d，alpha11-input.jpg已查看；完整树冠遮挡时角色轮廓保留。向左移动到开阔地，用真实刷怪工具生成5半兽人再冻结；alpha11-models-shadows.jpg已查看，画面中的人物和可见半兽人身体完整、原动作影子落地、原地面无额外黑格线。warn/error日志为空。没有操作用户现有页或前台Chrome。
- 旧引擎＋V4／旧引擎＋V5／新引擎＋V5三组均36真实正常局，通关分别1／3／2，0不变量异常；V5两组哈希相同。战士最终非木剑0／3／7局，仍0通关；完整平衡未通过。冻结复测与公网结果发布后另记。

- 干净冻结提交`00fd3dd2661fb407fdcd0eac143cea3294a6e817`重新执行相同36局，sourceDirty=false、V5组合SHA不变，包含shopTrace的全部results与冻结前深比较完全一致。0不变量异常、2通关；重复复测不算新增独立种子。Source checks [40622380444](https://github.com/holynova/mafa-survivor/actions/runs/40622380444)成功。


### alpha.11 发布与公网核验

- [标签工作流40622617989](https://github.com/holynova/mafa-survivor/actions/runs/40622617989)build／deploy／release成功，固定`00fd3dd2661fb407fdcd0eac143cea3294a6e817`；[v0.1.0-alpha.11](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.11)为公开预发布。
- version.json为alpha.11／original／00fd3dd。四地图源路径／SHA／walk夹具一致，22,709帧／42张PNG逐一HEAD200且image/png，28原WAV实际下载SHA256全部相同，JS入口200且类型正确；alpha11-online-http.json附Release。
- 独立后台IAB真实打开?stage=v0.1.0-alpha.11，菜单AX显示alpha.11／00fd3dd；首次观察素材仍在加载。截图请求20秒超时导致连接失效；仅再检查同一后台页连接，15秒仍超时，停止重试。未取得alpha.11公网截图或有效交互证据，不能声称公开商店／战斗已测过。未操作用户现有页或前台Chrome。
- Release四张图片均明确为本地生产证据；附件另有冻结36局／冻结汇总／旧引擎＋V5／三组比较／公网HTTP五份JSON。完整平衡与GDD退出条件仍未完成，继续保留在STATUS／ACCEPTANCE。


## alpha.12 近战朝向与细线阶段本地验收 · 2026-10-28

- 红色命令 `npx vitest run tests/melee-facing.test.ts --reporter=verbose`：实际cast调用中，半月／刺杀命中上方可见目标、效果dir=0，但人物dir=4朝向更近墙后目标；另一个实际挥砍＋step左移场景中，Phaser共用heroPose返回dir=6而应维持2。三项均先失败，再修复公共朝向收尾与出手方向。最终5项覆盖暂停、到期、死亡、人工动作预览、下一次挥砍及正常局隔离。
- 源矿洞样例通过真实spawnEnemy和cast执行半月后暂停，关闭自然刷怪；源足点合法、两前方可见怪受伤而更近墙后怪未受伤、无金币／经验／击杀奖励。最终本地生产IAB坐标984／944，人物／原木剑／效果和诊断同为左上，可见两怪分别出现23／20伤害，墙后怪保持满血；alpha12-facing-diagnostic.jpg与alpha12-facing-world.jpg已查看。此隔离测试不作正常成长或通关证据。
- 最终森林截图另捕捉到相邻48px源物件条带细竖线。旧相机按世界整数取整，在1.5倍的奇数scroll形成半屏幕像素；camera-grid.test.ts的1.5／1.15两项先红。屏幕像素对齐及边界约束后3项通过；原图、alpha和深度不变。alpha12-ground-probe.jpg保留旧细线，alpha12-ground-green.jpg与最终alpha12-models-shadows.jpg实拍确认消失；两次取景有小幅移动，未伪称逐像素同机位比较。
- 最终D600ms实际1104→1227、松键为空、KeyD/d；切表单后点Canvas仍可右移。井中月／重盔甲、完整树冠、被遮挡轮廓及开阔地可见半兽人与原动作阴影已检查，alpha12-input-forest.jpg／alpha12-models-shadows.jpg；工具实际生成5怪，图中只宣称可见模型完整。
- 29文件288项游戏测试、6项Python、22,709帧／42图集、28原WAV／29映射、人物2720／武器5168／怪物5376／阴影7280像素0差异、生产Pages构建通过。warn/error为空；Vite体积警告保留，不作300怪P95／移动内存达标声明。冻结模拟与公网结果另记。
- 新样例和诊断仅测试模式可用，正常／试玩不能调用；测试不写战绩、不发结晶。用户现有测试页与前台Chrome未操作。

- 干净冻结提交6b28d9d659e034bf9c4db577703ebf1f066a6677复跑36局，sourceDirty=false、V5组合哈希不变；结果含shopTrace与alpha.11逐项深比较完全一致，0不变量异常／2法师通关。Source checks [40628777694](https://github.com/holynova/mafa-survivor/actions/runs/40628777694)成功。


### alpha.12 发布与公网核验

- 固定源码6b28d9d659e034bf9c4db577703ebf1f066a6677，[工作流40628990100](https://github.com/holynova/mafa-survivor/actions/runs/40628990100)build／deploy／release成功，[v0.1.0-alpha.12](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.12)为公开预发布。
- version.json为alpha.12／original／6b28d9d。四源地图路径／SHA／walk夹具一致；22,709帧／42张PNG逐一HEAD200/image/png，28原WAV实际下载SHA256匹配，JS入口200且类型正确，alpha12-online-http.json已附Release。
- 本次独立本地生产测试页在完成截图后关闭；用户现有测试页与前台Chrome没有操作。后台IAB打开?stage=v0.1.0-alpha.12在25秒超时，没有取得新版公网菜单或交互／截图。明确保留此未完成项，没有继续重试已知失败流程或借用旧公网图。
- Release附六张本地图片（最终矿洞朝向／诊断、森林输入／模型、细线修复前／后）与冻结36局、冻结汇总、公网HTTP三份JSON。细线前后图有小幅取景差异，只作视觉复核，不作同机位逐像素断言；原素材像素来源核验另行独立通过。


## alpha.13 战斗回复阶段本地验收 · 2026-10-28

- `npx vitest run tests/combat-recovery.test.ts --reporter=verbose`先运行13项，12失败／1通过；再接入道具与实际hit回复。最终该文件25项、总30文件313项通过，覆盖旧25道具编号、两项实际交易限购、三职业合法中期库存、武器合并／半月、法术／绿毒、过量／死亡／满血、滚动单秒上限／冷却／暂停／重开、圣言和骷髅／神兽的实际Game.step调用、无奖励援军隔离，以及四张真实地图×三职业的续航样例足点／击杀。
- 6项Python、22,709帧／42图集、28原WAV／29映射、人物2720／武器5168／怪物5376／阴影7280原像素0差异、生产Pages子路径构建与类型检查通过。Vite体积警告保留，没有把本阶段当成性能验收。
- 独立后台IAB本地生产5181实际运行战士续航样例。真实buy购买5份击杀回复／3份吸血，测试金币2000→575；半血92.50经实际普攻击杀后约94.10，面板显示实际击杀1.00／吸血0.60，库存×5／×3、属性1点/次／3%。alpha13-recovery-sample.jpg与alpha13-recovery-stats.jpg最终截图已查看。样例明确半血／无敌／仅普攻，测试不存普通战绩、不发结晶，不作正常经济／平衡证据。
- 用可见测试工具加金币／跳到第3波，seed176真实刷新6次，3000→2380，出现击杀回复164报价；真实购买后2216、属性0.2/次。alpha13-recovery-shop.jpg已查看，四商品／说明／购买与迎战按钮在1280×720完整可见。种子6分别允许0／1只初始自然怪的离线库存复盘都出现生命偷取；实际界面同样第3波出现245报价，买后1000→755、属性1%。最终alpha13-lifesteal-shop.jpg明确宝宝与处决不吸血，已查看。
- 最终版本重置后，D600ms从1104／768→1230.4／768、松键为空、KeyD/d；滚动测试面板到顶部截图alpha13-input-forest.jpg保留坐标与原树冠／遮挡轮廓。实际井中月／重盔甲，向左到开阔地后工具生成5半兽人；alpha13-models-shadows.jpg已查看，图中可见模型／阴影完整，没有上阶段已修的条带细线。warn/error日志为空。用户现有测试页与前台Chrome未操作。
- 新报告器注入旧引擎的36局与alpha.12冻结核心结果完全一致，两边V5组合SHA相同。新版36局全部终结、0不变量异常、2法师通关，4局法师产生回复；战士未购买新道具，不作战士收益改善声明。详见SIMULATION.md和完整JSON；冻结与公网结果另记。

- 干净提交98434ee9ae4021b4d99894a8e47381276c54ab61重新跑36局，sourceDirty=false，策略组合SHA与两边对照一致，包含combatHealing／shopTrace的全部results与冻结前深比较完全一致；0不变量异常、2比奇法师通关，4局法师有实际回复。Source checks [40653711452](https://github.com/holynova/mafa-survivor/actions/runs/40653711452)成功。本次独立本地测试页在完成截图后清理，用户现有页面保持原样。


### alpha.13 发布与公网核验

- 固定提交`98434ee9ae4021b4d99894a8e47381276c54ab61`，[工作流40653990168](https://github.com/holynova/mafa-survivor/actions/runs/40653990168)build／deploy／release成功，[v0.1.0-alpha.13](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.13)为公开预发布。
- 公网version.json为alpha.13／original／98434ee；四源地图路径／SHA／walk夹具一致，22,709帧／42张PNG逐一HEAD200/image/png，28原WAV实际下载SHA256一致，JS入口200且类型正确；alpha13-online-http.json已附Release。
- 后台IAB打开?stage=v0.1.0-alpha.13在25秒超时，未取得新版公网菜单、实操或截图，不继续重复已知失败流程。本地截图和旧公网图片均不替代新版公网验收；用户现有测试页与前台Chrome未操作。
- Release附六张本地生产图（续航样例／实际属性、两种商品卡片、森林输入／模型阴影）及五份JSON（冻结完整36局、冻结摘要、旧引擎＋新报告器、同策略对照、公网HTTP）。完整职业／经济／多构筑／性能／存档／高级外观与GDD退出条件继续开发。

## alpha.14 存档备份阶段本地验收 · 2026-10-28

- 新增25项存档备份测试，总31文件338项通过。覆盖完整导出超过界面10条、精确花费余额、正常／试玩与可选回复统计、旧记录和v1迁移；坏JSON／版本／字段／职业／地图／重复ID／非法数字／测试局／大小校验，恢复幂等与并发过期预览、章节购买后过期、实际插入失败时清空／写入／余额／恢复点一起回滚。不是模拟断电或任意IndexedDB物理损坏验收。
- 6项Python、22,709帧／42图集、28原WAV／29映射、人物2720／武器5168／怪物5376／阴影7280原像素0差异、Pages生产子路径构建及类型检查通过。首次误用系统Python缺zstandard，改用项目既有.venv后6项通过；未安装或更换依赖。Vite体积警告保留，不作性能达标声明。
- 按game-playtest流程在独立后台IAB的本地生产5181测试。原本0结晶／仅比奇／5条既有开发战绩，导出真实JSON文件；坏JSON拒绝且存档不改，预览未勾选确认按钮禁用，取消不写入。通过实际文件选择器载入明确的测试夹具（6结晶／比奇、矿洞、沃玛），预览→确认替换后沃玛正常入口可用；刷新后预览恢复前备份并确认撤回，导出的余额／章节和全部5条记录与原始内容逐项相同。JSON键顺序由校验器规范化，不作为数据差异；实际下载文件也已解析比较。alpha14-save-qa.json保存结果，测试夹具不作正常通关／赚取结晶证据。
- 预览最初确认按钮在滚动下方；修正为有效预览收起JSON并滚入确认区，最终alpha14-restore-preview.jpg已查看，表格、提示、确认勾选和确认／取消按钮完整可见。保留最近一次恢复点，异常原始数据下载仅供排查；没有把原始异常文件当成有效恢复文件。
- 最终真实表单换井中月／重盔甲后点战场，D600ms从1104／768→1230.4／768，松键为空、KeyD/d；alpha14-input-forest.jpg已查看，原树冠完整、遮挡轮廓可见，无之前的相邻条带细线。向左进入开阔地后工具生成5半兽人再冻结；alpha14-models-shadows.jpg已查看，仅宣称图中可见人物／怪物完整及原动作阴影落地。warn/error为空。测试模式不写战绩、不发结晶；用户当前页面／前台Chrome未操作。
- 此阶段没有战斗／经济／策略改动，不额外重复36局；alpha.13的2／36通关、0不变量异常仍是最近一次平衡证据，完整平衡未通过。局中续玩、天赋、高级外观及设备性能继续保留缺口。云端／公网结果另记。


### alpha.14 发布与公网核验

- 固定提交`98db73e965449e44728648928fc40ccd58479e64`，[工作流40666265185](https://github.com/holynova/mafa-survivor/actions/runs/40666265185)build／deploy／release成功，Source checks [40666010504](https://github.com/holynova/mafa-survivor/actions/runs/40666010504)成功；[v0.1.0-alpha.14](https://github.com/holynova/mafa-survivor/releases/tag/v0.1.0-alpha.14)为公开预发布。
- 公网version.json为alpha.14／original／98db73e，四源地图路径／SHA／walk夹具一致，22,709帧／42张PNG逐一HEAD200/image/png，28原WAV实际下载SHA256一致，JS入口200且类型正确；alpha14-online-http.json已附Release。
- 独立后台IAB打开?stage=v0.1.0-alpha.14在30秒超时，没有取得新版公网UI／截图，不重复已知失败流程或借用旧图。两个本地测试页已清理，用户现有页／前台Chrome没有操作。
- Release附三张本地生产图（最终恢复预览、D键与树冠、完整人物怪物／原动作阴影）及两份摘要JSON（本地存档QA、公网HTTP）；实际导出存档／夹具不公开上传。局中续玩、天赋、完整平衡／性能／高级外观与GDD退出条件继续开发。

## alpha.15 承伤归因、墙面拦截与玛法天赋 · 2026-10-28

- 新增11项天赋测试，总34文件365项通过；`tsc --noEmit`与生产构建通过。覆盖1/2/3/4/5价格、满级与余额不足拒绝、1%/级映射、越界／未知ID清洗、旧存档缺省迁移、`applyProgress`重算生命与移速、开局面板生命、清零回退、真实IndexedDB扣费持久化及备份往返。
- 新增承伤归因测试与源矿洞墙后／可见震地样例：墙后Boss近战、冲锋、跃击、震地、弹体与寺庙冲击不造成伤害，无视线时不会误记承伤。
- 生产构建（vite preview 5191）真实浏览器：主菜单出现5个页签，天赋页渲染8项、等级／说明／下一级价格；12结晶点击体魄后即时变为9、等级2→3、下一价4，`.inline-error`为空；重载后IndexedDB progress仍为9结晶、`{vitality:3,haste:1}`，天赋页显示体魄Lv.3/5。控制台仅Phaser版本信息，无warn/error。
- 桌面内置截图受窗口可见性限制，改用ego-browser在1330×675生产画布截图并逐张查看：alpha15-talents.png显示8项天赋、体魄Lv.3/5与升级价4、灵巧Lv.1/5、12结晶与完整森林背景；alpha15-resume.png显示12结晶、继续卡片（法师·比奇荒野·第1波·本波开头、继续／放弃）与完整树冠遮挡。天赋列表350px内滚动，页面宽度1000无横向溢出。
- 本阶段未改动敌人HP／伤害、掉落或AI决策。干净36局已重跑：提交502e56c、sourceDirty=false，36局全部终结、0不变量异常、2局通关（17／991比奇法师）；与alpha.13冻结结果仅2局击杀／时长微差，通关数与波次不变。见SIMULATION.md。测试页已关闭、预览服务已停止，用户页面未操作。
- 续玩（alpha.15第二阶段）：真实生产页开局后读取IndexedDB得到第1波battle检查点（法师／normal／100HP）；战斗3秒后刷新，主菜单出现「继续上次战斗 · 法师 · 比奇荒野 · 第 1 波 · 本波开头」，点击继续回到第1波开头与01:15，再刷新点放弃后卡片消失、`run-checkpoint`为null。控制台仅Phaser版本信息。商店／升级／替换的恢复由12项离线测试覆盖，未做对应浏览器实操。
- 续玩测试覆盖：战场中途不写检查点；商店检查点逐字段往返并复跑120帧同一RNG结果；升级选项与待替换技能恢复；宠物／装备／被动／天赋属性恢复；版本、波次、技能id与非法商店项拒绝；锁章节拒绝；写入／读取／清理／损坏删除；结算与恢复备份清除检查点。

## alpha.15 公网发布与公网实操 · 2026-10-28

- 发布固定提交`06f5fd2190fc5ccbbaa97a2836b9d5a5a2882c0b`；Actions 40687523329 build／deploy／release成功，Source checks 40687444088成功。公网version.json为v0.1.0-alpha.15／original／06f5fd2。
- 公网HTTP核验：四源地图sourcePath／sourceSha256／walk／spawn与本地夹具一致，42图集逐张HEAD 200且image/png，28个原WAV实际下载SHA256一致，入口JS 200且类型正确；摘要alpha15-online-http.json已附Release。
- 公网实机（ego-browser独立任务空间）：页脚显示`v0.1.0-alpha.15 · 06f5fd2`；「玛法天赋」页渲染8项、等级／说明／价格，0结晶时按钮全部禁用；点击「踏入荒野」进入比奇第1波（100/100，01:14），1.5秒后刷新，主菜单出现「继续上次战斗 · 法师 · 比奇荒野 · 第 1 波 · 本波开头」，点继续回到第1波开头（01:15），无控制台报错。
- 已查看公网截图alpha15-online-talents.jpg与alpha15-online-resume.jpg：原版森林与完整树冠遮挡、页脚版本号、天赋列表和续玩卡片均正常，无横向溢出。
- 公网未实操商店／升级／替换续玩、天赋真实扣费（公网余额0）与完整通关；这些由本地生产页与12项离线测试覆盖，不能当作公网全流程验收。测试页已关闭，用户现有页面／前台Chrome未操作。

## alpha.16 技能与装备统计面板 · 2026-10-28

- 390项游戏测试（38个文件）与生产构建通过；新增run-stats 7项（排序／DPS／占比、零伤害、购买计数、属性单位）、旧检查点兼容2项与战绩字段边界用例。
- 本地生产页（`vite preview`，5194）以试玩模式跑到第3波结算：伤害构成为雷电术763（8.2/秒·39%）、火球术671（7.2/秒·34%）、火墙388（4.2/秒·20%）、普通攻击144（1.6/秒·7%）；本局购买显示海魂×1；承伤列表与种子信息完整。已查看alpha16-result-stats.png。
- 征战记录点开「本局详情」后回看同一局的四行伤害与「购买：海魂×1」，无横向溢出；已查看alpha16-records-detail.png。商店页购买后截图alpha16-shop-bought.png显示金币扣减与已购状态。
- 结算购买区块最初复用伤害进度条，导致装备词条被拉进结算页；改为独立列表后复测只显示名称与件数。
- 本阶段只增加统计与展示，不改伤害、HP、经济、AI或掉落。干净36局已复测：提交5f415fb、sourceDirty=false，36局全部终结、0不变量异常、2局通关，且与alpha.15逐局深比较完全一致；详见SIMULATION.md。测试页已关闭、预览服务已停止，用户现有页面／前台Chrome未操作。

### alpha.16 独立兼容性与画面复核补充

- `tests/run-stats-regression.test.ts`两项先红：旧检查点缺少新purchases字段被判无效；攻击／准确／敏捷／幸运被显示为百分比。修正为旧字段默认空计数、绝对值单位与加成前缀分开、击杀回复使用点/次。另通过真实IndexedDB写入旧结构→readCheckpoint→resumeCheckpoint，确认旧检查点不会误删。最终38文件390项测试、6项Python、原图像素／WAV／原版Pages构建通过。
- 独立审核快照（5182，页脚alpha.16-review）实际测试模式：击杀5稻草人后真实购买轻装强化／战神盔甲各1件、刷新1次、继续战斗至死亡；复盘127.4秒，显示普攻591／4.6每秒／71%、攻杀245／1.9每秒／29%，累计承伤物理158＋法术27＝185。绝对攻击12–20／准确90无百分号，移速为+5%；滚动后再战／返回营地按钮可见。测试金币与手动刷怪不作经济／平衡证据，测试结算不写普通战绩。alpha16-review-result.jpg／result-bottom.jpg已查看；该快照购买区仍为早期条形版，最终独立列表以本节上方正式截图为准。
- 同一审核页换井中月／重盔甲、点击战场后D600ms：1104／768→1227／768、KeyD/d、松键为空；alpha16-review-input.jpg已查看。向左后刷5半兽人并冻结，alpha16-review-models.jpg已查看：图中可见角色／怪物完整，原动作阴影落地，树冠完整／遮挡轮廓正常，无旧条带细线；warn/error为空。用户现有页面和前台Chrome未操作。

## alpha.16 公网发布与公网实操 · 2026-10-28

- 发布固定提交`adb2d99972b4d3d6c145902ef59237a39f82f9bb`；Actions 40693078796 build／deploy／release成功，Source checks 40693072814成功。公网version.json为v0.1.0-alpha.16／original／adb2d99。
- 公网HTTP核验：四源地图sourcePath／sourceSha256／walk／spawn与本地夹具一致，42图集与22,709帧清单、28个原WAV实际下载SHA256一致，入口JS 200且类型正确；摘要alpha16-online-http.json已附Release。
- 公网实机（ego-browser独立任务空间）：页脚`v0.1.0-alpha.16 · adb2d99`；试玩模式打到第3波结算，伤害构成为雷电术763（8.2/秒·39%）、火球术671（7.2/秒·34%）、火墙388（4.2/秒·20%）、普通攻击144（1.6/秒·7%），本局购买海魂×1，属性标签显示攻击6–11／魔法3–8／准确90，承伤列表完整。已查看alpha16-online-result.jpg。
- 返回营地进入征战记录，展开「本局详情」看到同一局四行伤害与「购买：海魂×1」，页脚版本号一致；已查看alpha16-online-records.jpg。原版森林、树冠遮挡与阴影正常，无横向溢出。
- 公网未验证：装备使用率／跨局汇总（本阶段未实现）、商店锁与刷新次数的公网实操、完整通关。测试页已关闭，用户现有页面／前台Chrome未操作。


## alpha.17 技能节奏与特效

403项游戏测试／42文件、6项Python通过，原图像素（2720人物合成／5168武器／5376怪物／7280阴影）0差异；资源校验与生产构建通过。回归用例先复现神兽方向键、地狱火铺展与中毒染色失败，再通过；侦测400px不施法／280px施法、实际购买与升级／上限／检查点往返、雷电伤害16/CD1.08与旧20/1.35比值、护盾CD下限、测试样例真实模拟均已覆盖。

Ego独立空间13保存并查看alpha17-hellfire.png、alpha17-beast.png、alpha17-poison.png：完整原模型、火焰、全身红／蓝、人物与敌人阴影可见。Ego后台键盘未推进模拟，未将该次操作记为通过；转到独立后台IAB23实测D600ms，1104→1236，KeyD/d诊断正确。alpha17-input.jpg已查看：侦测圈、完整树冠／透明遮挡轮廓、无方格细线；未操作用户现有页面或前台Chrome。

固定V5初次36局无异常，4法师通关（比奇176/17/991、矿洞991）；尚未以此宣称整体平衡通过。最终干净提交矩阵与公网核验待发布时补录。

alpha.17干净冻结36局：提交`628383736905a864c1e625419f047388dfad547d`、sourceDirty=false、V5策略SHA`f49f1e08039bc1c25d096410461eb68c0907d3f69a5bc207e90755a88d83d694`；全部结果与初次逐项相同，0异常、4法师通关，仍未通过整体平衡。


## alpha.18 原版UI与章节扩充

418项游戏测试／43文件、7项Python、资源检查、生产构建通过。30964帧、4894+动画、64图集；2720人物合成、5168武器、8522怪物、10426阴影、9UI、3097地貌、954魔法帧像素逐一与固定源核对，0差异。UI聊天框取源矩形0/0/357/131，不包含原窗口侧栏；独立PNG另验证源矩形像素，不冒作整文件字节一致。

后台IAB23在生产预览5184实测八章展陈并逐一保存查看alpha18-{biche,mine,woma,zuma,mengzhong,centipede,stone,redmoon}.jpg。可见八个不同首领和各章原版地貌、身体／阴影与条带接缝；森林少数敌人被原树冠正常遮挡，另查看alpha18-original-models.jpg源帧对照。没有以离线拼图冒作运行截图。测试展陈只是静态外观检查，AI由独立战斗回归与模拟覆盖。

390×844真实iframe视口验证菜单、六槽底栏、装备面板和暂停／继续；初次波次信息被版本条遮挡，修正旧移动样式的absolute定位后重新截图alpha18-mobile-hud-final.jpg，已查看。不是裁切桌面截图冒作移动视口；测试HTML只在忽略的dist中，不属于发布源。桌面D键600ms：1104→1239.7，KeyD/d正确，人物穿过树冠保留完整条带；alpha18-input.jpg与AX记录。

新增四章、三职业、三种子共36局真实模拟全部终结、0异常、0通关；最终干净提交八章72局待冻结。绝不以资源扩充宣称平衡完成。

alpha.17已发布：标签0b21870、Actions 40701022514与Source checks 40701022378成功；公网version.json为original／alpha.17／0b21870，Ego独立p2实际操作喷火与红蓝毒样例并查看alpha17-online-beast.png、alpha17-online-poison.png。截图与干净36局已附Release。原Ego空间13在跨日后已不存在，未重建空间或操作用户前台Chrome；后续使用已存在的独立IAB23。

alpha.18最终干净72局：`f08897690e283269d150a067470927ec8e99e307`、sourceDirty=false、V5策略SHA`f49f1e08039bc1c25d096410461eb68c0907d3f69a5bc207e90755a88d83d694`；八章×三职业×三种子全部终结、0异常、4法师通关。原四章36局与alpha.17逐项完全相同；新增四章0通关。最终生产D600ms 1104→1239.7、390px底栏／暂停／装备可用，最终移动截图已复核；完整平衡仍未通过。


## alpha.19 血瓶与原版地面物品、伤亡反馈

429项游戏测试／45文件、7项Python、资源／音频／生产构建通过。新增实际击杀掉血瓶、召唤怪无掉落、满血保留／暂停不拾取／实际回复7、波末全部XP／半额地面金币与装备售出收入不重复、300件保留装备、hurt优先于挥砍、最终death取代hurt、满技能声队列与8声道仍可播放受伤／死亡且遵守静音。原V5控制器文件未更改，不会追逐无经验／金币的满血血瓶；本次72局仍使用同一策略SHA，不能把测试控制器当作真人寻药。

原版itemrecord使用pkgGfxID作落地图、pkgGfxID|0x01000000作包裹图；导入65张独立包裹图、五种金币与两种血瓶。31034帧、64图集；138物品、2720人物合成、5168武器、8522怪物、10426阴影、9UI、3097地貌、954魔法帧与固定源像素核对0差异。29个原版WAV／30映射；男角色受击0x0103008A、死亡0x01030090，来源及sha256记录在audio-manifest。没有冒用未核实的神兽喷火音效。

后台独立IAB23生产预览5184操作掉落／血瓶／真实伤亡样例。alpha19-original-loot.jpg为已查看的离线源图对照，不冒作游戏截图。alpha19-healing.jpg与AX确认100/100、实际回复7，场上余药；alpha19-death-action.jpg在真实死亡动作开始、结算出现前截取。原版音效诊断从受伤1／死亡0到受伤1／死亡1，结算0结晶。最终alpha19-loot.jpg和alpha19-hurt.jpg已保存查看：名称分行避让，受击红色乘法染色保留源纹理、身体和武器完整。alpha19-monsters.jpg复核沃玛敌人／首领身体、原动作阴影、地面无细线；alpha19-input.jpg与AX记录森林D600ms 1104→1232.3、KeyD/d，树冠条带保持一致，未操作用户现有页面或前台Chrome。控制台仅保留上一阶段17:56／18:02／18:07的MutationObserver旧记录，本阶段操作未新增错误。公网核验待部署。

alpha.19最终干净72局：`13ae123a4fc978930b8ee0d634c17d4427c6f181`，sourceDirty=false，固定V5策略SHA `f49f1e08039bc1c25d096410461eb68c0907d3f69a5bc207e90755a88d83d694`，八章×三职业×三种子全部终结／0异常，4局法师通关（比奇176／17／991，矿洞176）。alpha.18也是4局，但矿洞通关种子不同；新增血瓶随机判定与实战回复改变了战斗轨迹，不声称逐项相同或整体平衡已通过。

390×844真实iframe视口中实际点击「验证血瓶拾取」，HP100/100、实际回血7；面板可滚动到新增四个测试按钮与音效／血瓶统计。alpha19-mobile.jpg和alpha19-mobile-diagnostics.jpg已保存查看，按钮与诊断未超出窄屏横向边界。测试HTML仅在忽略的dist，不属于发布产物。

alpha.19已公开发布：标签`c25475c906978d016c2099c622a11c076fa6b0e3`，Stage release and Pages **40749747882**的build／deploy／release全部成功，Source checks **40749741925**成功。公网version.json核对为original／v0.1.0-alpha.19／c25475c，后台独立IAB24实际进入测试并点击原版掉落展陈、真实回血、受伤与死亡：已保存查看alpha19-online-loot.jpg、alpha19-online-healing.jpg、alpha19-online-death-action.jpg、alpha19-online-sound-result.jpg；分别可见五档金币／装备落地图、实际回血7与余药、结算前的死亡动作起帧、受击1／阵亡1与0结晶。公共页面warn／error日志为空。截图、诊断文本、在线版本与干净72局JSON附在Release。用户现有5182页面与前台Chrome未操作。


## alpha.20 召唤物隔墙与真实自动寻药

最小反馈循环：`npx vitest run tests/summon-navigation.test.ts tests/simulation-health.test.ts`，先实测2文件／5用例失败（alpha20-repro-red.txt，179ms）：神兽确实将墙后敌人HP10000打到9984／9985，包括扇形次目标；控制器忽略纯血瓶。修复后最初5用例通过，继续补失散召唤物回到合法连通地面、原矿洞真实喷火、低血战士先拾药及源沃玛实际移动拾药，最终9用例／438全量测试／47文件通过。7项Python、资源／138物品等像素0差异、原版29WAV和生产构建通过。

修复根因：召唤物候选只看主人600px距离、攻击只看射程，未校验连通和视线；喷火扇形的次目标也无墙体校验。现在优先范围内可见者，近战与逐个扇形命中校验源阻挡，墙后连通目标走门口；落在断开区域的宝宝返回主人附近合法连通位置。不增加伤害／HP／掉率／冷却，不通过隔墙伤害补偿输出。控制器此前只收经验、金币和装备，新增可拾血瓶与低血优先；满血忽略纯血瓶。

后台独立IAB25，原版生产预览5184真实点击新样例：alpha20-summon-wall.jpg已保存查看，源D401矿洞中同一神兽喷火可见目标实际伤害16、墙后0；完整原兽身／阴影／怪物与火焰可见。alpha20-health-before.jpg和after.jpg已保存查看：道士75/135，点击继续后由Scene实际自动走位拾药到135/135，实际回复60，随后收4金币；没有浏览器注入状态或跳时钟。浏览器warn/error为空。森林D600ms 1104→1233，KeyD/d，alpha20-input-forest.jpg查看树冠条带、完整轮廓和无细线。

对照控制器V6 SHA `94c6a445161e0cb43682d9fbff5902a8b99e8de3061e419fa885246318d07e4e`，旧alpha.19引擎从c25475c归档并替换完全相同的simulation.ts／报告器（不替换战斗规则），72局0异常、3法师比奇通关，实际血瓶回复合计3718.41，21局为Boss超时。归档来源与控制器SHA分开登记。旧V5的4通关不能与新V6混作规则收益；新版规则同V6干净72局与公网验收待冻结部署。

alpha.20最终干净72局：引擎`22afd57ed9c1c5b952e6a598e582b4769054d5f9`、sourceDirty=false，V6 SHA与旧引擎完全相同。72局全部终结／0异常、旧新均3局比奇法师通关；法师／战士48局逐项相同，道士24局有10局变化。道士176盟重10→12波、17矿洞9→10波、991矿洞10→7波，回退如实保留；不能把索敌修复等同于胜率改善。新报告中道士HP耗尽15→13局、Boss超时9→11局。alpha20-before72.json／clean72.json／comparison.json保留完整终态。

390×844真实iframe视口实际进入原矿洞新对照按钮，墙后0／可见16的输出和按钮完整可读；alpha20-mobile.jpg已保存查看。测试HTML仅在忽略的dist，不属于发布产物。基础HP／伤害／掉率／冷却未改，1.76石墓／白日门资源缺口与整体平衡仍未完成。

alpha.20已公开发布：标签`1e76796b5c5964e5dfef9e15c74cd81ddc8b84ef`，Stage release and Pages **40761322771**的build／deploy／release全部成功，Source checks **40761318154**成功。公网version.json核对original／v0.1.0-alpha.20／1e76796。独立后台IAB26实际进入原矿洞对照，墙后0／可见16；再进入自动寻药样例，点击继续，由真实Scene输入拾药75→135，实际回复60、随后收4金币。alpha20-online-summon-wall.jpg与alpha20-online-health.jpg已保存查看，线上诊断文本和浏览器空warn/error已核验。截图、原始失败／通过日志、旧新同策略72局和比较JSON附Release；未操作用户现有5182页面或前台Chrome。


## alpha.21 自动接敌与预警撤离

最小循环：`npx vitest run tests/simulation-engagement.test.ts`，6项先失败（alpha21-repro-red.txt，169ms）：450px外固定Boss前，法师／道士8秒0伤害；战士面对40px外已锁定近战不走；锁点圈／毒线中所有一步仍处危险区域便原地不动；普通移动怪前提前退避。随后同6项变绿，补真实赤月网格三职业绕墙接敌、两个真实测试样例与普通模式不可加载，最终451项／48文件通过。7项Python、资源像素／音频／生产构建通过。

根因与修正：远程目标规划未包含Boss；战士站定奖励忽略敌人正在挥击；危险区内原来的固定扣分不能区分朝出口移动；全候选速度受近路径点限制。V7增加真实可站立／可视射击位置，预警风险按距离连续计分，安全期才站定攻击，短路径点与全速避险候选并存；Boss近战按105px实际命中距离留安全余量。输入仍每10固定步更新，不写HP、掉落、时钟或胜负。

控制器V7 SHA `3d642014dbb4eed066d407ae5d17504981409d1a2b340a9aad7f0f5093ae9302`。与alpha.20相比，战斗规则未变；simulation.ts／测试工具和map-render.ts轮廓呈现变化，普通战斗规则完全相同。因此直接以alpha.20干净V6的72局作策略对照，不重复归档同一战斗引擎；不能把V6→V7差异算作游戏数值收益。最终干净72局与浏览器／公网检查待补录。

实机首次赤月东侧场景：432→225px，41秒934输出／0承伤；随后将样例移到西侧，24秒输出532／0承伤。沃玛隔离近战关闭无敌，43秒实际输出476／0承伤、生命185，alpha21-melee-after.jpg与诊断文本已查看。发现前景仅遮脚时coversActor只取头胸采样，导致下半身轮廓提示缺失；最小足部掩码用例先失败（alpha21-feet-red.txt），现补三个脚部采样，不改地图条带／透明度，新增固定源D1001可站立格14,27的可视样例。alpha21-feet-after.jpg已保存查看，固定可站立点696/880的完整下半身轮廓可见；alpha21-feet-before.jpg保留实际发现问题时的游戏截图（动作帧不同，不作像素A/B）。地图条带与源像素未改。

alpha.21最终冻结72局：源码`32bbb57ef28d18a981f8f43831f633031c0cbe88`、sourceDirty=false，V7 SHA如上；全部终结，0异常。对照alpha.20干净V6：法师通关3→4（比奇176／17／991、矿洞176），战士通关仍0、推进波次中位数7→8.5、总击杀2018→3949；道士通关仍0、HP耗尽13→18、总击杀4331→3799。控制器差异不冒作数值平衡收益；道士回退如实保留。alpha21-comparison.json记录变动的四个src文件，普通战斗规则未改。完整职业／章节平衡未达标。

自动走位开启时D600ms：1104→1217.7，KeyD/d；松开后自动输入恢复向左，暂停时1177.3。alpha21-input-diagnostics.txt与forest.jpg已查看，原树冠条带、完整遮挡轮廓与无细线通过，未操作用户现有页面。390×844真实iframe加载新赤月样例，三个新入口和距离／输出／承伤可滚动查看，alpha21-mobile.jpg及mobile-diagnostics.jpg已保存查看；测试HTML仅在忽略的dist。浏览器warn/error为空。

alpha.21已公开发布：标签`115fa12458b7e1a97a3d733571d2d942661b0a04`，Stage release and Pages **40793782936**的build／deploy／release成功，Source checks **40793778301**成功。公网version.json为original／v0.1.0-alpha.21／115fa12。独立后台IAB28实操固定足部前景样例，完整下半身／武器轮廓可见；原赤月关闭无敌从432px进入300px侦测，26秒581输出／0承伤；沃玛隔离近战关闭无敌，46秒483输出／0承伤、HP185。alpha21-online-feet.jpg、online-boss.jpg与online-melee.jpg逐张保存查看，两个实战诊断文本已记录。赤月首领靠近画面上缘时部分模型在相机外，这是取景边界，不冒作全模型展陈截图。浏览器warn/error为空。所有截图、红灯日志、V6／V7矩阵及比较JSON附Release；用户现有5182页面与前台Chrome未操作。


## alpha.22 战士群攻／火符节奏与施毒覆盖

最小复现：`npx vitest run tests/role-cadence.test.ts tests/poison-targeting.test.ts`，7项中5项先失败（alpha22-repro-red.txt）：三种技能仍为旧单次伤害；下一次自动施毒刷新尚健康的精英，普通目标无毒；全部已覆盖仍消耗4秒冷却。修复后同用例通过，连同实际源沃玛场景、普通模式隔离等共460项／50文件通过。7项Python使用项目.venv通过（系统Python首次缺zstandard，已改用现有依赖环境，不冒作首次通过），资源原图像素0差异、29原WAV及生产构建通过。神兽喷火音频仍无已核验映射，未伪造补齐。

实际规则：半月有效基础CD2.40→1.76秒、伤害基础项8→6；刺杀2.16→1.68、12→10；火符1.12→0.88、10→8。仍使用原DC／SC、命中／减伤、目标上限与施法几何。无装备确定性DC10／SC5用例实际单次伤害分别15→13、18→16、12→10；名义伤害／CD提高约18%、14%、6%，并非实战DPS保证。施毒过滤已中所选毒且剩余超过1秒的敌人，再按原首领／精英优先排序；无目标只退避0.15秒，不消费技能CD／RNG；补绿毒保留跳伤时点，红蓝分别追踪、每次上限3、红毒上限35%保持。原始设计草案保留，本次为用户已要求的节奏调数。

新增「技能节奏与施毒（沃玛）」沿用当前战士／道士，真实源D024地面可站立且可见的三个固定靶怪，10000HP、关闭普攻和刷怪、无敌，只验证实际施法，不作生存平衡。后台生产页道士13.57秒火符155／毒96、绿毒2／3；切红后32.72秒火符347／毒126、红毒2／3且绿毒已过期，整怪变色已截图查看。战士28.38秒半月450／刺杀514，两技能真实循环。完整人物／武器／怪物／源动作影子与地面截图alpha22-taoist-playfield.jpg、red-poison.jpg、warrior.jpg已查看。390×844真实iframe入口／冷却诊断／文本换行可见（alpha22-mobile.jpg），仅忽略dist中QA壳，不进入公开发布。

D键600ms在自动走位开启时接管1104→1192.8，记录KeyD/d；森林人物完整遮挡轮廓、树冠条带与无接缝细线通过，alpha22-forest-input.jpg及诊断已保存查看。原版掉落展陈五档金币／装备／血瓶回归；满血前实际缺7，拾药仅回复7，受击物理实际17、生命168／185、受击音效计数1和红闪／原动作通过，截图与alpha22-loot-feedback-diagnostics.txt已保存查看。浏览器warn/error为空；用户现有5182页与前台Chrome未操作。

冻结普通72局：源码`c675ab493f0d9e18d82aaa090713078e21c42ead`，sourceDirty=false；同alpha.21的V7策略SHA`3d642014dbb4eed066d407ae5d17504981409d1a2b340a9aad7f0f5093ae9302`，三种子×八章×三职业，全局终结且0异常。法师24局结果逐字段完全一致（4通关）。战士中位波次8.5→9、总击杀3949→4664，但HP耗尽18→20／Boss超时6→4，仍0通关；道士中位10.5→11、击杀3799→4203、HP耗尽18→15／超时6→9，仍0通关。保留全部48个变化样本，不把自动策略样本当作真人胜率；完整职业／章节平衡仍未通过。原始前后矩阵与alpha22-comparison.json可复核，未调整V7、生命／防御／装备、怪物／掉率／投放。

alpha.22已公开发布：标签`648bc43d06ac16a3a9c823b76f59017d91620c3c`，Stage release and Pages **40800324013** build／deploy／release成功，Source checks **40800324153**成功；公网version为original／alpha.22／648bc43。独立后台IAB31实际道士25.28秒火符276／毒192、绿毒2／3；战士25.43秒半月422／刺杀476，原版模型／动作影子截图已保存查看。五档金币与真实落地武器／衣服／血瓶公网截图；拾药实际回复7，受击实际17且受伤音效计数1，阵亡音效计数1、原死亡动作与0结晶结算已核对。alpha22-online-*.jpg与三个诊断文本附Release；浏览器warn/error为空，测试页结束后关闭，未操作用户现有页面。

完整对照另有7局推进波次回退：战士176沃玛11→9、17沃玛8→7／盟重12→9、991沃玛9→8；道士176蜈蚣6→5、17矿洞12→9／石阁12→8。此阶段只是有限数值迭代，不宣称已平衡。


## alpha.23 首领构筑挑战与操作栏安全区

继续检查战士／道士首领瓶颈，先比较三个可证伪假设：近战起手距离／恢复空档、首领波普通怪分流、召唤目标分流。alpha23-melee-probe.txt以真实战士／三种首领隔离普攻40秒，仅临时增加0／0.65／1秒恢复期，输出约568–607，没有改善，不据此修改首领恢复。alpha23-final-wave-probe.json先完整重放比奇两职业×三种子，逐字段确认与alpha.22一致，再仅在首领登场后停止普通投放；六局仍全部超时，首领剩余HP略降（战士176为2160→2075，道士176为1788→1329），不足以认定主要根因。两份脚本是忽略目录里的诊断实验，不改公开规则，不作为普通新基线。

新增明确测试授予的两套预设：战士井中月／战神盔甲，基本／攻杀／刺杀／半月／野蛮／烈火；道士龙纹剑／灵魂战衣，火符／毒／骷髅／神兽／治疗／战甲。六技能均Lv3，每项两次合法分支，Lv18对应5次学习＋12次分支；只有两个装备槽，不冒称完整末期八槽配装。固定种子176，当前八章实际源地面、可连通且可见的150–230px点；实际第12波首领HP／攻击与全部AI、召唤援军，75秒，关闭普通刷怪／无敌并开启可接管自动输入。保留首领实体引用，死亡和结算后仍显示它实际被扣HP，区别于包括援军的总输出；展开列表可核对分支。普通／未知预设／已结算场景不能载入，新普通局清除授予，不写普通战绩、不发结晶。

18项初始构筑测试覆盖两预设×八源地图、实际步进到终态、通行／宝宝≤3、无普通投放、0结晶及正常模式隔离；最终加镜头边缘隔离，共19项。alpha23-build-matrix.json采于干净394e47c，独立记录预设SHA与测试授予范围；16场只有道士比奇在49.283秒击杀，战士矿洞HP耗尽，其余14场超时。该结果只说明这两套预设，不是人类胜率或完整成长平衡。实机战士34秒692首领伤害／0承伤；道士4×真实步进到75秒结算，首领实际伤害2204、HP135／135、0承伤与0结晶，召唤物／原版喷火与人物装备已截图查看。

实机比奇战士位置607.3／1457.8时，底部经典操作栏遮住下沿角色，保留alpha23-warrior-progress.jpg作为真实发现截图。原先镜头按整个窗口取边界，未扣操作栏；先提取相同全窗口行为为battleViewport接入实际镜头，四个桌面／手机／极小窗口用例先失败（alpha23-camera-red.txt），再用React ResizeObserver测量真实操作栏高度，镜头使用其上方区域并继续原像素网格对齐；大厅卸载后恢复完整窗口。固定源沃玛1080／1488检查样例显示完整身体／脚部／阴影在操作栏上方，未修改源地图、条带透明度、通行或玩法；操作栏两侧使用暗底。alpha23-edge-after.jpg、mobile-edge.jpg已保存查看（发现截图与固定回归样例不作像素A/B）。手机真实390×844 iframe下，构筑下拉／诊断／说明与分支入口可滚动且正确换行，mobile-build.jpg已查看。

最终483项／51文件测试、7项Python、原图像素0差异／29原WAV／生产构建通过。D600ms在自动走位开启时接管1104→1190，记录KeyD/d；森林完整人物、源树冠遮挡及地面无细缝、退出大厅镜头恢复截图均保存查看，浏览器warn/error为空。神兽喷火音频仍无已核验映射，未补伪造声音。

最终冻结普通72局：源码`65e843aba9a778488ab3f855cb40e7d583a162b1`，sourceDirty=false，V7 SHA`3d642014dbb4eed066d407ae5d17504981409d1a2b340a9aad7f0f5093ae9302`。与alpha.22全部结果逐字段完全相同：0异常／4法师通关，战士道士仍0通关；本轮正常战斗／经济／掉落／策略没有调整。alpha23-comparison.json与前后完整JSON可复核，整体平衡仍未达标。

alpha.23已公开发布：标签`33e7ef2721a8aadc65f170f1213973c8032bb4bc`，Stage release and Pages **40823934397**的build／deploy／release与Source checks **40823934569**成功。公网version.json为original／alpha.23／33e7ef2；后台IAB34先等章节素材完成，再在真实沃玛1080／1488截图确认身体／脚部／阴影完整位于底栏上方。原版沃玛场景截图alpha23-online-edge.jpg已保存查看，未把载入中的旧森林地面当作验收。公网道士比奇预设以4×真实步进至75秒结算，首领0／2204、对首领实际伤害2204、HP135／135、承伤0、获得0结晶；alpha23-online-build-result.jpg与诊断文本已保存查看。浏览器warn/error为空。原始普通对照、16场预设、隔离假设实验、修复前发现／移动端／公网截图及红绿用例日志附Release；用户现有5182页及前台Chrome未操作，独立测试页和自己的5184预览已清理。完整普通职业／章节平衡仍未通过。


## alpha.24 储备血瓶与紧急用药

新增有限储药规则，原掉率／20与35基础回复、角色／怪物／技能／装备／V7策略不变。满血可存3瓶，受伤仍先实际治疗，超量地面堆保留；同一瓶只会被使用或入库一次。生命≤50%自动用库存，Q或按钮可提前用；选择能满足缺血的较小瓶，否则用较大瓶，共享2秒战斗冷却，不在暂停／商店／结算使用，不复活。采用原版小金创药包裹图和已核验治疗音效04000020.WAV；治疗动画／实际回复统计沿用原规则。详细边界见POTIONS.md。

最小循环`npx vitest run tests/potions.test.ts`：旧逻辑满血5瓶全部留地、缺7后剩4瓶，两项先失败（alpha24-potions-red.txt）；新逻辑分别存3留2、使用1存3留1，实扣／入库守恒。补手动／自动／间隔、暂停死亡与0HP不可复活、实际治疗与治疗加成上限、混合金币药堆只结算一次、波末回收、正常新局清空、旧检查点默认空／异常库存拒绝、储备冷却恢复与数组无别名等测试；Q真实事件适配器验证D仍按住且Q不加入移动集合、repeat／输入框／浏览器快捷键／非战斗不触发。补隔离fake-indexeddb中的真实save模块写入／读取／Game恢复与冷却执行，不操作真实用户存档。最终502项／52文件、7项Python、资源原像素0差异／29原WAV／生产构建通过，神兽喷火音频仍无已核验映射，未伪造补齐。

真实后台生产页：四瓶实际拾取→储备3／地面1，再实际受伤75／100。聚焦刷怪数量输入框按Q仍75／储备3／回复0；点战场后Q150ms变95／储备2／实际回复20，用药冷却1.63秒、原治疗音效计数1（alpha24-q-diagnostics.txt与q-heal.jpg已保存查看）。自动样例从实际受伤30恢复50，储备2、冷却2.00、实际治疗20，auto.jpg中完整人物、原治疗动画、绿色回复及源阴影已查看。

390×844真实iframe触屏点血瓶同样75→95，储备3→2；初次截图发现冷却按钮随文案变窄且过暗，现固定70px、冷却时保留“2瓶 1.7s”与可读对比，alpha24-mobile-final.jpg已查看。D600ms在自动走位开启时接管1104→1206.7，KeyD/d；forest-input.jpg完整人物／树冠遮挡和地面无细线已查看。寺庙展陈原北侧高大模型被取景上缘裁掉，调整仅测试展陈位置到中下方，monsters-final.jpg四种源普通／精英／教主完整模型与阴影已查看；不改正常刷怪位置。浏览器warn/error为空。

冻结同V7的普通72局：源码`17129a38797e94b9aec87561f54a6229c79c96f5`，sourceDirty=false，SHA`3d642014dbb4eed066d407ae5d17504981409d1a2b340a9aad7f0f5093ae9302`；0异常，43局结果有变化。法师通关4→5（新增17矿洞、原通关无丢失）、HP耗尽4→2；战士0通关、中位9波不变、HP耗尽20→18但总击杀4664→4476；道士0通关、中位11→12、HP耗尽15→13。实际血瓶回复总量：法师2052.18→2562.83，战士2219.16→2793，道士1054.24→1834.24。保留6局战士推进回退：176矿洞10→8；17矿洞9→8／祖玛8→7；991矿洞10→7／盟重12→11／蜈蚣9→8。无新增掉药或免费库存，不把小样本当真人胜率；整体职业平衡仍未通过。冻结后仅补手机按钮显示、测试展陈位置和IndexedDB测试，正常Game储药规则未变。完整前后JSON和alpha24-comparison.json可复核。

alpha.24已公开发布：标签`4a167cf88a0be015767441869c62dbdd89c8d01c`，Stage release and Pages **40830912476**与Source checks **40830912568**成功。公网version.json为original／alpha.24／4a167cf；后台IAB37等待源沃玛素材完成后实际拾药储备3／地面1、实际受伤75／100。聚焦数量输入框Q100ms仍75／库存3／治疗0；点战场Q150ms后95／库存2／实际治疗20／CD1.80／治疗音效1。随后点原版血瓶按钮只补剩余5点，100HP／库存1／累计实际治疗25／音效2；新载半血样例30→50、库存2、CD2.00、实际治疗20、音效累计3。alpha24-online-q.jpg、online-auto.jpg与两份诊断逐张保存查看，浏览器warn/error为空。完整矩阵、比较、红灯／完整502测试、像素／音频与手机／模型／公网截图附Release。独立验收页与自己的5184已清理，用户现有5182页和前台Chrome未操作；整体平衡仍未通过。


### alpha.26 冻结与CI复核

核心a3bc6bf的90局同V7、18局独立构筑全部终结且0状态异常，分别5／90、3／18通关，均只有法师；不能宣称完整平衡通过。源代码CI首跑40914930223为593／594通过，唯一失败是两次完整流程测试超过20秒（21.5秒），无断言不符。长流程测试改为逐帧直接检查同样五项边界，保留非有限数检查和失败时状态信息，减少每帧构造匹配器的开销；不改游戏或机器人路径，冻结报告仍对应同一运行代码。发布前复跑结果与工作流另记。


## alpha.27 交付边界修正（2026-10-30）

- 最终复核补上两处遗漏：技能书购买记录是交易次数，允许技能被替换后重购同一本；两次交易仍占满两本上限，重购只学1级。新增通过真实升级替换／购买确认／检查点恢复的回归验证，拒绝外职业书ID与重复技能实例。
- 快速测试的下一波按钮从暂停也可用，普通局／已结束测试仍拒绝。597项完整游戏测试与25项针对性检查、原资源／29原WAV／构建通过。本地实际暂停后点击进入首店，购买雷电术书1000→860，截图alpha27-paused-shop.png已查看。
- alpha.26已成功部署至1b2452d；Source checks 40916228249与Pages／Release 40916989193成功，在线版本original／alpha.26／1b2452d及两个原生章节图集逐像素相符。公共页面已确认六级实际CD与数量；当时从暂停点下一波的无响应已在alpha.27修复，不把旧版未完成的购买截图当新版证据。
- alpha.27仅改检查点合法重购校验和测试快捷操作，普通战斗与alpha.26冻结核心a3bc6bf一致。108局既有冻结报告不重复记作新样本，职业Boss平衡仍未过。线上修正版验收另记。


### alpha.27 线上最终验收

Source checks 40920798531、Pages／Release 40920806165全部成功；公开version.json为original／v0.1.0-alpha.27／b2dd319e15e8c72acd7bf145c3960223c4b0da78，32,403帧／66图集／两个原生章节图集的解码像素与本地一致。

独立Ego空间31实际公网操作：火球设为6级显示0.75秒、+24%威力、3个不同目标；实按KeyD，1104.0→1118.7；生成怪物后检查人物、怪物、树冠、阴影、地面与底栏完整。暂停状态直接点击下一波／商店成功，购买魔法盾书1000→920，显示Lv.1／已购1／2；390px页面宽度与文档宽度均390，书位购买结果可见。已查看alpha27-online-world／shop／bought／mobile截图，在线交互JSON及版本／像素报告保存并附Release。

597项游戏测试、16Python、原版资源／29WAV／构建及桌面／手机交互通过；继承的90＋18冻结流程无状态异常，仍只有法师通关。测试空间完成后关闭，不操作用户已有页面；本地5178保留供用户测试。


## 2026-11-16 连续生存改版分支（未发布）

- 分支 codex/survivor-ui-redesign；用户已批准全面开发；默认原版入口未更换。
- 696项测试通过，assets:check无失败，生产构建通过（现有大包警告保留）。
- Ego Lite独立空间59，真实390×844布局截图：战斗、升级、进化、结算。无底部预留黑条；人物原版整帧，树冠沿用完整遮挡；升级/进化/结算使用开发状态布置，不是自然通关证据。
- 原生KeyD输入：x从1104到1217.67；ArrowRight输入也有效。摇杆实际改变x/y，松开/暂停清零。
- 3职业比奇固定种子完整20分钟模拟，结果见 `.artifacts/survival-simulation.json`，方法和限制见 docs/redesign/IMPLEMENTATION.md。
- 尚未完成全部地图视觉回归、移动真机长局性能、续局存档；不得将此阶段称最终完整版。


## 2026-11-16 连续生存：续局与地图数值

- 703项回归通过；素材检查、生产构建通过。续局测试覆盖8级进化、毒状态、召唤物、持续火场、飞行弹、掉落、随机序列、原候选卡／重掷次数、损坏数据和原版隔离。
- Ego Lite空间61，390×844真实刷新续局：02秒／2只怪物保留，恢复为paused且输入清零。待选升级刷新后保留相同三张候选和upgrade阶段。
- 截图 `.artifacts/survival-resume-{lobby,paused,upgrade}.png` 与 `survival-zuma-visual.png` 已检查；祖玛测试怪物手动摆放以检查完整原版帧，不冒充自然通关。
- 两种子十地图三职业60局、45局生还；502次战斗快照验证成功。详见 docs/redesign/IMPLEMENTATION.md；机器人成绩不代表玩家胜率。
- 仍缺移动真机长局性能、跨局解锁、更多进化及战士狭窄图平衡；没有覆盖线上原版。


## 2026-11-16 连续生存：章节目标与战士起手

- 710项测试通过：新增解锁阈值、最好成绩不倒退、测试／旧版隔离、历史迁移、超过20局仍保留永久进度、通关与进化去重、损坏数据，以及新旧战士起手／续局隔离。
- 60局对照模拟50局生还、1102次快照校验通过；战士由10/20变为15/20。其余职业策略与结果不变；不当作真人平衡结论。
- Ego Lite空间63，390×844截图验收章节说明、锁定选项、战士半月起手及进化配件卡片；测试状态不记永久奖励。原版源码起手、线上alpha.36和旧存档未更换。


## 2026-11-16 连续生存：进化扩展

- 718项测试、生产构建、原版素材检查通过。独立存档向后兼容缺少evoReadyAt的旧数据；新进化冷却、传播毒归因和待选进化可持久化。
- 9局定向新配方模拟8局生还、166次快照检查；3条新进化都有实际伤害统计，策略不同不与前轮普通自动构筑胜率直接比较。
- Ego Lite空间64，390×844：图鉴缺失条件、多配方选择、不可重掷、选择后结果、火墙爆裂／攻杀冲击／怪物中毒变色截图均已查看。火墙新增层改为50%不透明度，人物与装备仍可辨识。截图 `.artifacts/survival-evolution-{book,choice,unlocked}.png` 和 `survival-{firewall,powerstrike,poison}-evolution-fx.png`。
- 战斗场景为测试模式布置，不记普通战绩／章节目标；原版默认入口与线上发布未替换。

### 连续生存改版：视口裁剪与新被动（2026-11-16）
- 测试证据：`.artifacts/density-before.json`、`density-after.json`及同名PNG，`survival-passive-stats.png`；已逐张查看。390×844下人物、怪物、树冠与地面无新增碎片或接缝，完整底部战场可见。
- 220怪／1000掉落固定冻结场景用于比较渲染维护成本，不用于宣称实机FPS。完整帧边界保留跨屏高大贴图，旋转特效保守不裁剪；战斗模拟不按视口裁剪。
- 新增边缘贴图、居中掉落、相机缩放、八选六被动、五级侦测与实际火球目标范围回归。测试与构建日志在`.artifacts/*-density.log`；原版资产检查通过。
- 六局模拟结果在`.artifacts/survival-density-simulation.json`，120次正常局快照校验通过。

### 连续生存改版：逐技能高等级成长（2026-11-16）
- 738项／74文件测试、assets:check、生产构建通过；保留已有大包警告。
- 新增真实4弹／4目标、火墙同存5片、12秒毒、3骷髅＋1神兽、召唤生命升级、旧存档成长规范化、全部33个满级技能存档往返验证。初次全图模拟发现心灵启示duration=150超出旧校验120，修复后重新跑完30局，560快照通过。
- `.artifacts/survival-growth-book.png`、`survival-four-fireballs.png`、`survival-four-summons.png`、`original-loader-regression.png`均已查看；手机视口390×844，测试布置的技能场景不是自然整局实录。
- 新测试页首次出现mir-6／mir-7图片XHR status=0失败；本地PNG CRC、解压、浏览器fetch/createImageBitmap/原生Image均正常。Phaser loader改为HTMLImageElement后新旧入口都正常加载；不是素材源更换。
- 十地图三职业固定种子176模拟26/30生还，祖玛／赤月战士与祖玛／盟重道士失败待平衡；结果`.artifacts/survival-growth-simulation.json`。未测真机，不报告真机FPS。

### 连续生存 UI 精简（2026-11-16）
- 开局页保留职业、初始技能、章节目标及主操作；玩法／图鉴、章节／战绩折叠。移除常驻开发说明条和原型链接。
- 战斗HUD只保留等级、时间、经验、生命与暂停；390px宽实测高度92.5px。技能／被动／击杀改在暂停查看，移除空槽与地图重复文字；无血瓶时使用按钮禁用。
- 暂停页用双列技能摘要，属性、成长进化和音效折叠；保存退出为次要按钮，放弃先展开明确后果再确认。升级卡保留名称、等级与真实增量，配方长文移到图鉴。结算伤害表折叠。
- 390×844手机开局／战斗／暂停、320×640升级卡、1280×800桌面已截图查看：`.artifacts/ui-simple-*.png`。没有新增横向溢出；主要操作在首屏。浏览器完成职业选择→开局→暂停→保存退出→续局，图鉴切换半月、声音设置4个开关可访问，7→8级选择成功并回到战斗。
- 738项测试、素材检查、构建通过。仅改变新版UI；原版入口与战斗规则不变。新增版仍未部署到线上。

### 简洁 UI 收尾与摇杆反馈（2026-11-16）
- 摇杆圆形限位、5px中心死区，拖动立即响应且摇杆头同步偏移；只接受当前手指，抬手／取消／失去捕获、切后台、窗口失焦或战斗控件卸载时清零。沿用原有键盘与战场拖动。
- 结算突出时间、等级、击败、进化；详细伤害按需展开。844×390横屏升级卡并排，结算双列；返场和退出按钮无需滚动，结算面板clientHeight=scrollHeight=327。
- 实际鼠标指针拖动摇杆：角色x=1104→1181，头部偏移30px；松手归零，拖动中暂停后输入归零且摇杆卸载。选择火球1→2后回战斗，结算展开伤害与返回开局均已验证。
- 已检查`.artifacts/ui-finish-joystick.png`、`ui-finish-upgrade-landscape.png`、`ui-finish-result-mobile.png`、`ui-finish-result-landscape.png`；结算使用测试数据，不向普通战绩或章节进度发奖励。横屏第一版退出按钮超出首屏，改双列后重拍通过。
- 全量740项中739项通过，一项旧save-backup测试超出5000ms（实际6637ms）；随即单独重跑该文件28项全部通过，未放宽超时或跳过断言。新增2项摇杆向量测试通过。素材检查、构建通过，仍有既存大包提示。真机多点触控尚未验收。

### 移动端中断与满槽排版（2026-11-16）
- 原渲染器已支持失焦／切后台暂停。本次补统一新版pagehide与orientationchange处理：清除键盘／战场拖动／摇杆输入后暂停并保存；重复事件不会切回战斗，待选卡不关闭、不重抽。恢复仍由用户继续。
- 320×640满槽道士构筑（6技能、3进化、6被动）长名称无横向溢出，截图`.artifacts/lifecycle-full-build-320.png`已查看。错误条限定高度和宽度，避免长错误占满整屏。
- 实际指针拖摇杆中派发orientationchange，phase=paused且input/touchInput全零；这是浏览器事件注入验证，未声称真机旋屏。
- 待选阶段派发orientationchange和pagehide后，存档及实际刷新续局均保持s:fireball／s:ice／s:repulse，phase=upgrade。截图`.artifacts/lifecycle-resumed-choice.png`已查看；结束后通过界面放弃本次验证局返回开局。
- 743项／76文件测试通过（maxWorkers=4，减少上轮并发超时影响），素材检查和构建通过，已有大包警告保留。真机后台回收、旋屏与多点触摸仍待实机验收。

### 连续生存远程怪预算与首领召唤物（2026-11-16）
- 两组祖玛战士基线分别230秒／979秒倒下；种子176实际受伤205点中201点来自弓箭手弹体，120秒时场上39只远程，种子177为42只。来源为真实damageTaken记录，工具新增每分钟快照与职业筛选。
- 普通出生池使用完整本地图普通怪，前5分钟近战权重4、远程1，其后2:1。普通远程出生预算6＋每分钟1，最大24；达到预算改出原生近战。数量统计包含仍存活的召唤远程，但精英／Boss定时出生和Boss召唤不受该普通出生门禁阻断。
- 新模式首领新召小怪与普通出生使用相同章节数值缩放，修复此前召唤物保留旧版高生命／伤害。旧版数值和波次精英规则不变，旧存档中已存在敌人不重写。
- 两组祖玛战士复测都1200秒生还，120秒远程数7／8。构筑选择会随随机序列变化，不将两个样本当作人类胜率。报告`.artifacts/zuma-warrior-before.json`／`zuma-warrior-after.json`。
- 浏览器390×844查看`.artifacts/director-zuma-start.png`与`director-zuma-roster.png`，原地面、柱体、卫士／雕像／弓手完整；混合怪群为测试模式布置位置，出生类型由实际director选择。D键1080→1131.25复测成功。最初两次被视口旋转后的自动暂停中断，稳定视口再继续后通过。
- 749项／77文件测试、素材检查、构建通过；新增预算、补位、怪物多样性、独立精英触发、召唤数值测试。修正测试夹具访问私有spawned的写法后，6项目标回归重跑通过；未修改运行时私有字段可见性。
- 扩展十地图×三职业×两种子共60局，59局生还，1187次快照校验通过；法师20/20、战士20/20、道士19/20。失败样本：mengzhong taoist 种子176 695秒。固定策略机器人，不能作为最终玩家难度结论。完整报告在`.artifacts/survival-director-simulation.json`。

### 2026-11-16：全地图测试入口与原版技能 HUD
- 新生存模式 10 张地图暂时全部开放，不修改历史章节解锁记录；浏览器确认 10 个选项可选，并实际进入赤月山谷。
- 顶部使用已登记原版 board/chat/hp 素材；32 个技能按钮从固定源逐字节导入，心灵启示缺源保留“启”字并登记，不冒用其他图标。HUD 显示实际冷却遮罩/倒计时，升级卡显示对应技能图标。
- 390×844、320×640 截图已查看，六技能布局无横向溢出；冷却从正数归零，点击技能打开暂停构筑。截图：.artifacts/classic-hud-mobile.png、classic-hud-six.png、classic-hud-320.png、classic-choice-mobile.png。
- npm test -- --maxWorkers=4：77 文件、749 测试通过；assets:check 通过；uv run --with pillow python tools/check-visual-assets.py：0 failures；生产构建通过（保留现有大包提示）。
- 仅改造分支与本地开发版；未更新生产原版。

### 2026-11-16：底部全宽 HUD、全屏拖动与最终首领
- 原版 HUD 移到底部，自动铺满宽度，血球与技能框共享底部区域；320×640、390×844、1280×800 实测宽度等于屏宽、底边贴合、无横向溢出，血瓶位于其上方。截图 bottom-hud-{small,mobile,desktop}.png。
- 战场任意触点生成淡化浮动摇杆，松手/取消/失焦清零；真实浏览器输入验证 x=1→0，暂停按钮仍响应。Ego 原生鼠标转交会触发页面隐藏自动暂停，改用同一页面 CDP 输入完成验证，未关闭游戏生命周期保护。
- 移除怪物远程射击的瞄准指示线，保留实际弹道和独立的 Boss 范围攻击预警。
- 每关 2 分钟起每 2 分钟精英，5/10/15 分钟阶段 Boss，18 分钟唯一最终 Boss；达到 20 分钟且击杀最终 Boss 才胜利。最终 Boss 不受普通怪物数量上限阻塞；加时战斗可保存、恢复和记录。10 地图逐项单测覆盖，实际最终 Boss 截图 final-boss-mobile.png。
- 金币/金币外观经验拾取触发固定源 s_money（0102006A.WAV），同批合并且播放间隔至少 160ms，遵守全局静音。浏览器确认 coinPlayed=1；原版 WAV 来源与哈希已登记。
- 78 文件 / 762 测试通过，assets:check、check-audio.py、生产构建通过；构建仍有已有的大包警告。本阶段仅更新改造分支，本地测试入口 5186/?survivor。

### 2026-11-16：战士刀光、透明 HUD 和项目分享卡
- 新生存模式一级半月现在可对单个近敌施放，仍优先覆盖敌群；原版的群体触发门槛保留。新模式成长表与说明同步更新。刺杀原有等级触发规则不变。
- 半月、攻杀、刺杀、烈火的原版六帧刀光按效果生命周期完整播放，不再因默认 10fps 在 0.35 秒内截断后半帧；高坐标地图的刀光层级抬到角色上方。真实攻击的身体/武器动画从本次挥击进度选帧，不再随全局时钟跳起点。已有六种战士技能测试及新增八方向刀光覆盖通过。
- 左下角复用透明 board/hp/mp PNG，移除 HUD 底色遮挡，左红生命、右蓝技能就绪度；新增红蓝细条。蓝条为非被动技能实际冷却的平均就绪度，不引入法力消耗。截图 warrior-cleave-mobile.png、transparent-hud-320.png 已查看。
- 弹框改为 80% 不透明底色配轻模糊；章节改为直接点选十张地图，技能成长改为对应原版按钮图标列表，移除两个原生 select。被动强化不再冒用背包图标，使用文字属性标记；心灵启示仍如实保留缺图占位。320/390 手机与桌面检查，无横向溢出。
- 首页与暂停页提供分享游戏。使用 hn-share-card 技能，qrcode 延迟加载、本地生成；固定截图来自本次真实浏览器确定性刀光测试场景，来源见 public/share/README.md。1080×1380 PNG 下载、复制链接、手机/桌面预览、Esc 关闭已验证；Esc 不会误恢复暂停战斗。系统分享能力已探测，未实际发送给第三方。
- .artifacts/mafa-share-card.png 用 zxing-cpp 成功解码为 https://xiaosang.cc/mafa-survivor/；浏览器实际打开目标为当前公开 alpha.37。卡片明确区分新版测试截图与线上版本，此阶段未部署。
- npm test -- --maxWorkers=4：79 文件 / 765 测试通过；assets:check 通过；check-visual-assets.py 0 failures；生产构建通过（已有大包提示保留）。

### 2026-11-16：成长节奏第一轮
- 新模式独立经验需求与 HUD 同步，普通/精英经验加成降低；两只精英一个宝箱、首领必掉，进化箱出生门槛改为 8 分钟。精英计数随存档保存，旧存档接受缺省计数；原版经验规则不变。
- 2 分钟后加入刷怪恢复/压力窗口；阶段首领出现后的 30 秒降低普通补怪速率。固定最终首领有合格空地时优先生成在近处可达且视线清晰的位置，无候选时仍有原机制兜底。
- 比奇三职业×两种子同策略前后对照：5 分钟 21–22→13 级，10 分钟 33–34→19–20 级，结束 62–66→29–35 级，首进化约 6.2–6.5→8.4–11.1 分钟。结束等级含死亡样本，非真人胜率。
- 全地图合并 33 样本，26 won、5 dead、2 步数预算耗尽时仍 battle，609 次有效存档采样。固定首领附近生成并未消除走位机器人回避远处首领的限制；不把两例超时报告为通过。详细数据与人工验证重点：docs/SURVIVOR-PACING-REVIEW.md。
- 浏览器查看 pacing-hud-mobile.png 与 pacing-upgrade-mobile.png：10 级经验需求与 HUD 均为 174，经验过线后的扣减与三选一正常、结余 7。人物/地面/遮挡画面未见新增破损。此次持续 D 位移自动化未获得有效通过结果（页面能收到 KeyD，但等待位移超时）；按工作区规则停止重复等待，未以此改动输入逻辑。已有移动单元测试通过，需实玩复查。
- npm test -- --maxWorkers=4：80 文件、772 测试通过；assets:check、生产构建通过。保留现有构建大包警告；未部署生产版，建议新开一局测试新节奏，旧存档不回退等级。


### 2026-11-16：alpha.38 正式域名发布验收
- 应用源码 6b0ef5a；线上版本 alpha.38，保留原版入口，新版 ?survivor。详见 CLOUDFLARE.md 发布记录。
- 390×844 战士实机截图 `.artifacts/alpha38-online-mobile.png` 已查看，人物、技能图标、透明红蓝 HUD 正常；暂停和保存退出可用。线上分享卡 `.artifacts/alpha38-online-share.png` 已下载并查看，二维码独立解码到 ?survivor。
- 上轮 D 位移自动化问题定位为测试在开局第一帧清空输入前按下按键：等待两个动画帧后，浏览器 KeyboardEvent KeyD 验证 x 增加14.67，phase=battle。此项是事件注入验证，未冒称原生物理键端到端结果；无需修改输入逻辑。
- 本次生产页拖动及暂停操作已执行，但未读取生产玩家坐标，不将此冒称精确位移断言。
- 发布前 80 文件 / 772 测试、资源和音效检查、生产构建通过；生产无调试对象。页面宽度390/viewport390。

### 2026-11-16：全技能触发与效果排查
- 详见 SKILL-AUDIT.md：33技能1—8级、31主动自动触发、隐身/群疗/传送回归和原版动画资源检查。
- 修复新版隐身行动即失效、透明反馈遗漏、单人群疗过低门槛、传送无自动入口；治疗/防御/隐身施法光效跟随角色并完整播放10帧。
- 浏览器测试空间32中逐项实机截取33技能，查看三张汇总与隐身/单人群疗手机截图、祖玛治疗截图；原版图像保持完整，地面未见新增接缝。场景是定格施法检验，不代表正常游戏全程通关。
- 现有裁剪地图高度1536；高坐标特效层级调整仅由单测模拟5000坐标核验，未报告为当前地图复现。
- 最终315项新增审计通过；全量1087项中的3项并行模拟超时，单worker复跑所属3文件82项通过。生产构建与资源检查通过，Source checks CI成功。
- alpha.39 已部署；正式域名手机图鉴截图确认群体治疗70%/5级80%门槛、无横向溢出。Worker发布凭据见 CLOUDFLARE.md。


### 2026-11-17：alpha.40 精英首领与构筑管理
- 83文件 / 1099项测试通过；assets:check无失败、TypeScript与生产构建通过（保留已有大包提示）。测试覆盖真实换装外观、出售金额、不兼容装备、双戒指、原模式兼容、技能移除/替换/召唤清理/存档、预警与伤害几何及时间压力曲线。
- Ego独立测试空间33：390×844精英体型、金色血条、尸王红圈、固定Boss条和告警已查看；技能替换确认后实际烈火1级/CD5.2，320×740移除后仅剩半月且无横溢出。装备拾取由dress-1/weapon-8变为dress-6/weapon-3，真实屠龙与战神盔甲外观已截图。
- 1280×800桌面沃玛教主3000/6000固定条、精英与红色冲击走廊截图已查看。截图为测试模式构造真实攻击状态，不代表正常局全程通关。人物/地面/树冠未见新增破损。
- 原生D键自动化等待位移超时，按工作区约定停止重复等待；输入单测通过，原生按键本轮未验收。测试中曾清空全部技能导致正常局存档校验错误，修正为不清空技能且使用测试模式，不将无效测试夹具计为存档缺陷。
- 连续装备提示最多保留3条，并确保不删除无关伤害浮字；新增回归通过。
- 同种子176、同控制器三职业×比奇/祖玛/白日门前后各9局均5胜4负；比奇三职业均完成，祖玛近战更吃力，白日门有胜负变化。自动换装加强战士，不能宣称总体胜率下降或职业平衡完成。原始结果 .artifacts/alpha40-baseline.json / alpha40-after.json。
- 截图：.artifacts/alpha40-encounter-mobile.png、alpha40-skill-confirm.png、alpha40-auto-equip.png、alpha40-delete-320.png、alpha40-lane-desktop.png。

- alpha.40线上390px技能管理截图已查看；保留既有存档，最后技能移除禁用，替换入口与图标正常、无横溢出。独立Ego空间33已关闭。发布凭据见CLOUDFLARE.md。

### 2026-11-17：alpha.41 第一阶段资源回收与存档开销
- 85文件 / 1104项测试、资源检查、类型检查与生产构建通过；新增图集保留/淘汰、回到旧章节、像素空间估算、暂停编辑存档往返和存储失败回归。
- 不再在schema校验前JSON序列化再解析，schema仍生成独立深快照。220怪物、56,443字节样本，100次本机基准：旧快照中位0.576ms/p95 0.866ms，新0.403ms/p95 0.581ms。只代表此本机样本；运行基准时Vite辅助WebSocket被沙盒拒绝，但SSR加载和100次对照正常完成，临时实例已关闭。
- 真实浏览器按当前章节/活跃显示对象保留lazy图集，回收前解除隐藏对象池对旧Frame的引用，删除已排队标记以允许重载。沃玛18张→白日门14张→比奇11张，累计回收10张；像素空间估算538,591,232→374,063,104→336,273,408字节，不称作实测显存。核心11张未拆包。
- 桌面比奇/沃玛/白日门人物、地形、树冠和HUD截图已查看；390px暂停页无横溢出。原生键盘自动化时页面自动暂停，仍未获得原生D位移通过结果；未通过关闭后台暂停或改变输入规则掩盖测试问题。
- 测试记录 .artifacts/alpha41-tests.log、alpha41-save-benchmark.json、alpha41-map-residency.json；截图alpha41-*.png。

- 十章轮换后回比奇恢复11张，累计释放42张，重返沃玛正常加载至18张；装备炼狱加载12张→切回11张→再次穿戴12张，截图已查看。
- 390px浏览器KeyboardEvent注入KeyD后x1104→1162.08，phase=battle；这不是原生物理键验收。手机战场树冠遮挡轮廓、底部HUD和人物原图已截图查看。

- 线上alpha.41旧17秒战士存档恢复与保存退出通过，390px截图已查看。测试空间52与本次5186服务已关闭。开发HMR曾监听.artifacts中的共享站点暂存HTML，已增加忽略目录；通过Vite实际resolveConfig检查，该开发设置不改变生产包。

### 2026-11-17：资源拆包本地验收（未发布）
- 32,403帧重排为100图集；原版像素检查0失败；assets:check通过，并新增runtime.json与完整manifest一致性门禁。
- npm test：85文件/1104项通过；npm run build通过，仍有主JS包体积警告。
- Ego空间55：十章实际MAPS遍历，等待两帧后再等待素材加载结束，全部loading=false/error为空。初次脚本存在时序问题，已纠正重跑。
- 已查看390×844人物/地面截图、地狱火与群体治疗夹具截图、石墓截图；仅证明特效渲染，不作为全部技能实战触发验收。截图在.artifacts/alpha42-{biche,effects,last-map}.png。
- 固定核心纹理约31.5MiB；场景会额外加载装备、怪物与特效，非实际GPU内存或真机峰值。
- 本次空间55和5186服务已关闭。尚未发布，音频预算和真机压力测试待继续。

### alpha.42 音频缓存补验
- 全量85文件/1107测试通过；构建与素材门禁通过。新增跨章回收、返回旧章重载、正在播放保护与关键声音超额报告回归。
- Ego空间56使用真实Web Audio，依次预载十章，解码缓存14,621,232—16,727,996字节，均低于16MiB；累计回收107个buffer。音频状态running，未宣称耳机/扬声器人工听感验收。

- alpha.42已发布并通过390px生产存档恢复/保存退出，具体部署回执见CLOUDFLARE。测试空间56和5186服务均关闭。原生键盘测试未观测到keydown，不能宣称通过。

### 第二阶段：决战与重修规则（开发中，未发布）
- 新增6项规则回归覆盖曝光记录/重掷、2次限制、测试模式无限、删除免费、存档往返、20分钟停止普通刷新、22分钟到期、首领提前击败和截止时胜利、旧存档宽限不重复增加。
- 全量86文件/1113测试通过；assets:check和类型/生产构建通过。原版素材未改。
- Ego空间57在390×844查看alpha43-overtime.png与alpha43-respec.png：最终首领血条及底部“决战1:59”正常；真实点击候选→确认替换，神兽1级/CD28秒，次数2→1。测试场景22:00结算显示决战时间用尽。
- 浏览器场景为显式开发夹具，不作正常实玩胜率或平衡证明。首轮文字定位重复后使用快照按钮ref完成操作；未改自动化等待限制。
- 空间57及本次5186服务已关闭；源码仍未部署，线上保持alpha.42。第二阶段其余构筑/经济/遭遇需求继续实施。

### 第二阶段：双主修与进化追踪（开发中，未发布）
- 六项新增回归：主修编辑边界、多个种子连续缺席上限、满级/满槽不造非法候选、存档保留保底、换技跟随主修、关联被动标记。全量87文件/1119项通过，素材与类型/生产构建通过。
- Ego空间58、390×844：初始主修列表过长，调整为进度优先、完整候选折叠。alpha43-focus-summary.png与alpha43-focus-choice.png已查看。实际点击取消雷电、改选火墙，主修变成火球/火墙，重修次数仍2；三选一出现两项对应主修标记。
- HMR重置场景后重新生成夹具截图；未将旧截图或大厅误作新功能验收。27局机制对照详见SURVIVOR-FOCUS-REVIEW。
- 空间58已关闭，本次5186服务已停止；两个模拟进程终止状态exit0，内部Vite server已关闭。线上仍alpha.42，第二阶段未发布。

### 第二阶段：金币补给（开发中，未发布）
- 阶段首领每个一次采购机会，最多三次；重复死亡回调、最终首领、召唤首领不重复发放。采购检查暂停状态、机会、金币及血瓶/重掷容量，先验证再扣款，存档保留机会与已购买次数。
- 全量88文件/1122测试通过；素材检查、类型及生产构建通过。新增3项补给回归覆盖发放、消费边界、存档恢复及防重复消费。
- Ego空间59、390×844，alpha43-supplies.png已查看。真实点击血瓶购买：金币500→420，reserve=[35]，机会1→0，仍暂停，采购按钮禁用。此为开发夹具，不证明正常掉落收入或购买频率平衡。
- 本次测试空间59和5186服务已关闭，第二阶段尚未发布；价格与成长、三章压力一起校准。

### 第二阶段：装备偏好与锁定（开发中，未发布）
- 同阶按输出/生存/召唤权重比较；高阶优先保持。仅暂停可修改，空部位不可锁定；锁定只排除该部位，不阻止另一个戒指/手镯槽换装。未穿戴掉落仍出售，界面明确说明无法找回已售装备。
- 新增4项回归覆盖评分取舍、旧模式评分、高阶优先、暂停/空槽边界、锁定后的售出与解锁、双槽隔离、存档恢复。全量89文件/1126测试通过；素材/类型/生产构建通过。
- Ego空间60、390×844：实际选择生存并锁定武器，state为survival/weapon，页面宽390；alpha43-equipment.png已查看。CDP改变视口使旧ref失效后改用已知文本重新定位，没有改游戏逻辑绕过测试。
- 测试空间60与本次5186服务已关闭。线上保持alpha.42；曲线与章节压力仍待校准，第二阶段尚未发布。

### 第二阶段：遭遇、攻击预算与曲线候选（未发布）
- 全量91文件/1134测试通过。新增覆盖2个大招并发、已锁定动作不取消、死亡释放/旧模式不变、三章构成合法性、远程上限、经验首三级保持/单调增长、章节价格与实际扣费一致。素材通过；类型检查发现map回调第二参数与新增MapId参数冲突，恢复单参数公共函数、在调用处应用章节预算后构建通过。
- Ego空间61：首次夹具在Phaser ready前切到石墓导致空画面，不记通过；普通UI原已禁止ready前开始。重新加载，等待isReady和lazy资源后重跑。三个首领均lineClear=true，pending=[true,true,false]，alpha43-budget.png已查看，显示原版人物/地面与两个震地预警。
- 石墓补给界面价格1000/2000与规则一致。54局双核/9局单核模拟均到终局；结果未证明整体平衡，详见SURVIVOR-DIRECTOR-REVIEW。候选不发布。
- 空间61与本次5186服务已关闭；模拟进程exit0，保留输出文件供后续比较。

### alpha.43 候选：首领预警时间（2026-11-17）
- 92文件/1139测试通过，素材检查及生产构建通过。新增三职业在空地延迟250ms后离开赤月锁定圈、静止目标仍受伤、攻击后停顿及旧模式时间回归。250ms是测试设定，不是实测人类延迟。
- Ego空间62，390×844：原版赤月恶魔、白野猪完整模型及半程预警截图已查看；`alpha43-redmoon-warning.png`、`alpha43-whiteboar-warning.png` 位于 `.artifacts`。预警半径130，进度0.5。测试夹具不等于完整实玩/手机硬件验收。
- 测试空间62与临时5186服务已关闭；保留用户页面。阶段2尚未发布，后两章平衡仍未通过。

### alpha.43 候选：宝箱策略与阶段首领预算（2026-11-17）
- 93文件/1144项测试、素材检查、生产构建通过。新增真实移动拾取进化箱、配方未齐保留箱、优先回血；阶段首领跳过/不补刷/最终首领独立及存档往返测试。
- 9局宝箱策略、9局阶段预算对照均终结，进程正常退出；详见SURVIVOR-DIRECTOR-REVIEW。此次为规则/诊断变更，未进行新的浏览器截图，不将其称为完整实玩验收。未创建浏览器或临时监听服务。
- 阶段2仍未发布：单种子不能证明整体平衡，后两章战士早期承伤和道士最终输出仍需继续分析。

### alpha.43 候选：技能状态说明（2026-11-17）
- 94文件/1149项测试、素材检查与生产构建通过。测试覆盖真实治疗触发、召唤上限、隐身生效/冷却同时存在、状态查询无RNG/目标/冷却/实体副作用。
- Ego空间63，390×844：群体治疗详情与六技能列表无横向溢出；真实施放隐身后HUD显示“效”与20秒CD，截图已查看：`.artifacts/alpha43-skill-status-detail.png`、`alpha43-skill-active-hud.png`。不冒称33技能全部动态复测。
- 空间63及本次5186服务已关闭。候选尚未发布，独立技能管理页、低效果设置等第三阶段项目仍待实施。

### alpha.43 候选：画面反馈与危险层级（2026-11-17）
- 96文件/1154测试、素材检查、生产构建通过。降低法术亮度、减少受击染色/危险区脉冲、对敌浮字全量/合并/隐藏；原版帧不改，受伤/治疗/装备文字保留。精简模式最多12组对敌浮字，按显示位置/颜色合并，原始战斗记录不变。并非减少全部绘制调用，不宣称已解决硬件性能。
- 危险区低层填充与高层边缘分开，增加固定刻度，不依赖红色；边缘不再被法术覆盖。测试验证减少闪光前后几何一致，显示计算不改输入实体。
- Ego空间64：390px同一四火墙/白野猪预警夹具，31条浮字→5条；生命/技能/伤害/敌人/效果的切换前后序列化一致。截图 `alpha43-effects-full.png`、`alpha43-effects-reduced.png` 已查看。尚不等于动态高负载硬件测试或色觉模拟验收。
- 320px设置真实点击保存隐藏浮字，本机存储值核对；截图 `alpha43-visual-settings-320.png` 已查看，无横向溢出。发现并修复新版声音/画面设置继承旧版绝对定位导致内容跑出暂停框，声音fieldset现为static/258px。
- 热更新后直接导入不带时间戳的renderer产生第二份未启动模块，导致验收等待超时；读取页面实际资源URL后ready为true，同一空间恢复。未将超时记为通过，也未改游戏就绪条件绕过检查。
- 测试画面设置恢复默认，空间64和5186服务均关闭。素材像素未变。本批尚未发布。

### alpha.43 候选：独立技能管理面板（2026-11-17）
- 暂停页改为管理入口，独立面板集中技能替换/主修/成长图鉴；固定返回暂停与继续战斗。HUD事件传入技能ID并定位详情，查询状态/规则不变。320px列表单列，替换控件至少44px；不冒称HUD小图标已达到44px。
- 96文件/1154测试、素材检查、生产构建通过；最终文案微调后再次构建通过。没有为纯布局增加镜像单元测试。
- Ego空间65：320px滚动到第六技能详情后header仍在屏幕内(top17/bottom124.25)，无横向溢出；390px真实点击群疗→施毒术→确认替换，验证1级/4秒完整CD，返回暂停→继续战斗通过。截图 `alpha43-skill-panel-320.png`、`alpha43-skill-panel-390.png` 已查看。320截图先于移除重复冷却文案的最后微调；390为最终文案。
- HUD原生点击测试被自动失焦暂停打断，保留缺口；同一浏览器执行周期DOM点击HUD已验证到群疗详情、phase paused和touchInput归零，不能替代触屏输入验收。未绕过应用暂停规则。
- 空间65及本次5186服务已关闭。本批尚未发布。

### alpha.43 候选：移动偏好与触控（2026-11-17）
- 全屏浮动默认不变，新增左下固定、大小/死区/灵敏度，本机校验保存。固定仅接受圆盘附近起拖，输出始终不超过单位向量；设置切换/暂停卸载/失焦/触控取消清空输入。
- 97文件/1157测试、素材检查、生产构建通过；最终CSS修改后再次构建通过。首次追加测试时误建缺import的测试文件，已并回原joystick测试，以上为修正后的全量结果。
- Ego空间66，390px：真实点击固定模式保存；CDP浏览器触控事件向右25px输入0.8333，取消归零；圆盘外拖输入0；持指暂停前0.8333、暂停后0；恢复默认全屏后任意位置拖30px输入1。HUD浏览器触控点击正确进入半月弯刀详情并清空touchInput，补充了上一轮DOM-click以外的事件证据，仍非真机触屏。
- 设置截图 `alpha43-controls-settings.png`、固定圆盘最终截图 `alpha43-fixed-joystick-final.png` 已查看。中间版本整体opacity的圆盘在截图中未清楚显示，经高对比临时样式诊断后改用颜色alpha，最终原版地面可透出且圆盘可见；诊断临时样式已移除。
- D键CDP测试等待右移超过8px超时，不记为通过；已释放按键。最后清理对已结束触控再发cancel返回“Must send a TouchStart first”，无活跃触控，不重发。设置已恢复默认，空间66及5186服务已关闭。阶段尚未发布。

### alpha.43 候选：局后承伤与构筑复盘（2026-11-17）
- 致命伤害通过hurt→finish(source)记录，累计主要承伤另行排序；胜利/决战超时不伪造致命怪物。原版便携备份schema兼容可选deathSource并完成往返测试，旧记录仍可读取。
- 98文件/1160测试、素材检查、生产构建通过。首轮失败来自undefined可选字段的备份匹配，已改为仅在实际死亡来源存在时写入，并扩展schema。
- 结果页折叠复盘包含前三承伤来源/占比、恢复来源、最终技能等级/进化、一条构筑建议。治疗技能标注含友方，恢复记录明确不含自然回血；不把这些数值称完整净回血。
- Ego空间67，320px截图 `alpha43-recap-320.png`、`alpha43-recap-build-320.png` 已查看，无横向溢出。夹具通过真实hurt结束：主要承伤黑猪250，最后毒蛇弹体扣除1，原因与排行不同；夹具累计数值不冒称完整实玩。
- 空间67及5186服务已关闭。新手引导与其他阶段4内容仍未完成；本批尚未发布。

### alpha.43 候选：首次操作引导（2026-11-17）
- 正常模式显示移动/自动攻击、金币经验、集中升级与自动存档提示；按观察到的操作推进，不强制顺序、不暂停战斗、不改奖励。测试模式不记录引导。支持知道了跳过、暂停中重看，本机存储故障不阻断游戏；精英/首领在场隐藏战场提示。
- 99文件/1164测试、素材检查、生产构建通过。额外覆盖短拖动结束落在UI采样间隔的情况：记住已观察移动输入后再检测真实位移，避免漏判。
- Ego空间68/5187源：发现已有旧存档，先备份run/progress/records/guide四键，结束前逐键精确恢复并核对true；未清理整个源或浏览器配置。
- 真实开始按钮与自然升级提示已观察；原生触控送达不稳定，激活后曾实际向下33px，其后重新验收受到窗口焦点和夹具未解锁白日门影响，未记为完整原生触控通过。最终用明确夹具执行真实game.step移动至y825.33、放置可拾取经验后真实拾取到Lv2、点击选择强化，观察guide从move到pickup到choice全部完成。没有直接写引导完成字段替代验收。
- 320px移动提示、390px拾取/选择提示截图已查看：`alpha43-guide-move-320.png`、`alpha43-guide-pickup.png`、`alpha43-guide-choice.png`。重看入口与无横向溢出验证；原生跳过点击结果未落盘，随后DOM按钮点击验证全部true并恢复原存储，不冒称原生点击通过。
- 空间68及临时5187服务已关闭。本批尚未发布，真机操作验收仍保留缺口。


## alpha.43 候选：重要遭遇音效优先级

- 登场事件独立于普通怪物距离过滤，满24项事件队列时优先入队；音频端复用同种怪物原版攻击WAV，独立预留最多一个登场声部，新登场替换旧登场，不打断玩家受击/死亡声部。
- 普通怪物死亡替换逻辑不会抢占登场声部。怪物攻击开关和总静音继续有效；关闭攻击立即停止已播放的登场声音。未增加资源或改变攻击/渲染规则。
- 99文件/1166测试通过，assets:check通过，生产构建通过（保留现有chunk大小告警）。证据：.artifacts/alpha43-encounter-audio-{tests,assets,build}.log。
- 本步仅离线声音调度验证，没有真实浏览器播放或手机/耳机试听，不称听感已验收；未开启测试空间或服务。候选尚未发布。


## alpha.43 候选：原版背景音乐与独立音量

- 原文件3首、16,520,475字节；固定源blob/SHA256、源地图BGM ID关联验证，构建导入与素材检查覆盖音乐。详情及适配边界：SURVIVOR-MUSIC-REVIEW.md。
- 100文件/1171测试通过，assets:check与生产构建通过；日志 .artifacts/alpha43-music-{tests,assets,build}.log。构建保留已有大chunk警告，无图像素材变化。
- 独立Ego空间69，5186临时服务。野外/洞窟/神殿各取得真实播放、非零音频输出与有效时长，跨类型后deck回到1，退出回到0；暂停保留播放位置，总静音主Gain=0。浏览器数据 .artifacts/alpha43-music-browser.json。
- 发现全局Phaser方向捕获阻止range键盘控制，移除冗余捕获后实际ArrowLeft将背景音乐45→40，总量35/战斗100不变；MovementInput继续仅在战斗处理方向。
- 已查看 .artifacts/alpha43-music-settings-390.png、alpha43-music-settings-320.png、alpha43-music-battle-390.png。设置无横向溢出；战场人物/树冠完整。第一份320截图声音设置折叠，已重新展开覆盖为最终截图；最初滑杆按键失败有对应修复，不掩盖结果。
- D键CDP试验再次因页面失焦转暂停而未取得位移证据，仍为验收缺口。没有声称手机硬件性能、扬声器/耳机听感或全局音频峰值合格。
- 仅测试局，不保存普通战绩；声音设置原值精确恢复。空间69和临时5186服务均已关闭。当前仍未发布。


## alpha.43候选：本地对局记录、导出与恢复观测

- 实现细节与限制见SURVIVOR-DIAGNOSTICS.md。102文件/1179测试、assets:check和生产build通过，日志 .artifacts/alpha43-telemetry-{tests,assets,build}.log。最终追加了拒绝满级选项不记作有效选择的回归。
- 浏览器空间72、390/320视口，真实规则步进65秒得到真实账本分钟增量；原生下载成功，随后从磁盘读取4494字节JSON验证mode/区间/事件。普通局诊断未被测试局覆盖。
- 已查看 alpha43-diagnostics-390.png、alpha43-diagnostics-320.png、alpha43-diagnostics-result-390.png；下载按钮44px，无横向溢出。
- 真实渲染采样及WEBGL_lose_context丢失/恢复各一次，恢复截图alpha43-webgl-restored-390.png人物/地面/树冠完整，战斗继续；不据此声称全部设备恢复或手机性能合格。受控测试的419ms长任务/704ms恢复间隔保留，不滤掉冒充好性能。
- 同种子离线对照确认记录无RNG/战斗改变；日志schema、绑定同局恢复、上限、存储失败、测试隔离通过。日志不包含完整输入轨迹，不称可确定性重放。
- 空间72已关闭，自建5186服务已停止；未改用户普通存档，无待清理浏览器资源。


## alpha.43候选：精英飞行弹幕预算与反击窗口

- 新版精英飞行弹体按同一source计一个大招名额；施法者死亡但弹体仍有效时保留预算，命中/过期释放。存档来源字段往返/旧版兼容/未来ID拒绝通过。普通弹道及旧模式保持原有规则。
- 毒蛇锁定0.9s、喷射后停顿1.1s、之后冷却3.2s；保持扇形三发与伤害，效果进度复用时间定义。离线测试覆盖锁定目标、施放时间、原地停顿与并发条件。
- 103文件/1183测试、assets:check、生产构建通过；日志alpha43-elite-window-{tests,assets,build}.log。
- 石墓前后18局及比奇/白日门6局回归结果见SURVIVOR-DIRECTOR-REVIEW，不称整体平衡。战士仍全部失败，明确保留缺口。
- Ego空间73的测试局、390px：10.95秒预定发射后实际3发；11.90秒仍保持喷射位置；两来源在途弹体阻止第三大招。截图alpha43-snake-{windup,volley}-390.png已查看；第一组模型尾端超视口，另以合法地图点补拍alpha43-snake-warning-full-390.png确认完整模型。
- 原版绿色喷射可见，无新增远程指示线。蓄力光效辨识度仍偏弱，属于后续战斗清晰度优化项。
- 空间73、自建5186服务均已关闭；只用测试局，没有写普通存档或奖励。


## alpha.43候选：精英蓄力与反击状态提示

- 远程精英真实锁定时间驱动“喷毒/齐射/喷火蓄力”与进度条，邪恶毒蛇喷射后显示“反击时机”；窗口结束恢复名称。未添加远程指示线，不改攻击目标、伤害或几何，旧模式不显示新提示。
- 状态文字采用深底与浅色字，进度有固定端点；低效果/减闪设置保留提示。仅样式发生变化才更新文字底色及padding，避免新增逐帧文字纹理重绘。
- 104文件/1185测试、assets:check、生产build通过；构建仍有既存大chunk警告。日志 .artifacts/alpha43-action-cue-{tests,assets,build}.log。新增测试覆盖真实施法和停顿时钟、只读查询、旧模式/普通怪/死亡/无目标排除。
- Ego空间74，390×844和320×740截图已查看：alpha43-action-windup-390.png、alpha43-action-gray-320.png、alpha43-action-recovery-320.png、alpha43-action-restored-320.png，均在.artifacts。模型完整，场景地面连续；该场景没有树冠，不能替代树林遮挡复测。
- 实际测试局clock20.35蓄力、fireAt20.95；20.96进入停顿至22.06，22.07提示消失。大步进中部分弹体已命中，截图时剩2发，不以此判断原始扇形发射数量。低效果+减闪+浏览器灰度下提示可辨认；不是物理手机、色盲人群或低亮度设备验收。
- 内存画面选项已恢复，未写普通存档。独立空间74关闭，自建5186服务停止。未做本轮原生键盘/触控回归，仍保留此前输入验收缺口；当前候选未发布。


## alpha.43候选：平衡模拟失败门禁与末段诊断

- 移除空升级选项补满血兜底；异常阶段、空选项、步数截断均记失败，进程非零。新增输入校验及源提交/策略hash；报告补充末段真实遥测、装备和存活遭遇。
- 实际CLI校验：无效role、seed、未知参数分别非零拒绝；max-steps=1输出step-limit且battle未被伪造为胜负，JSON保留失败记录。该检查未通过注入强制触发空选项分支。
- 石墓战士3种子与原报告比较时间/终局/输出/承伤/击杀/技能完全一致；完整发现见SURVIVOR-DIRECTOR-REVIEW。104文件/1185测试、assets:check、build通过，日志alpha43-pressure-{tests,assets,build}.log；保留既存大chunk告警。
- 本次只修改离线模拟工具，无运行时视觉/交互改动，未开启浏览器或dev服务。一次SSR库存查询出现受限WebSocket绑定错误，但完成输出并关闭Vite；无保留服务。未发布。


## alpha.43候选：精英挑战测试路线与装备复盘建议

- 可选模拟策略只产生输入；新增覆盖默认路线不变、快照/RNG/奖励不变、低血退出、实物装备优先、旧模式忽略新选项。初版快照比较误包含savedAt墙钟，改为仅统一保存时间，仍比较其余全部字段。严格构建又发现快照可空类型，已修正测试断言。
- 105文件/1189测试通过，assets:check和生产build通过（已有chunk告警）；日志 .artifacts/alpha43-elite-hunt-{tests,assets,build}.log。石墓3种子对照及默认复跑见DIRECTOR-REVIEW，不以两次胜利声称平衡完成。
- 独立Ego空间75，320×740测试局结果；展开复盘、截图alpha43-weapon-recap-320.png已查看，页面宽320无横溢，建议完整换行；实际状态切换weapon锁后显示解锁建议。该测试为合成结算fixture，未冒充真实375秒实玩，不保存普通战绩。
- 本轮仅结算建议显示变化，未重新跑战场动作/树林遮挡/原生键盘验收，既有缺口继续保留。空间75及5186临时服务已关闭，尚未发布。


## alpha.43候选：HUD实际触摸区域与横竖屏布局

- CSS调整技能/暂停按钮至44×44真实边界，没有叠加透明扩展层。小于440px时血球/读数上排、六技能全宽底排；一般布局124px高；700px以上且500px以下短横屏合为单行，80px高。保留原版像素、红蓝透明图和CD效果。
- HUD高度变量同步血瓶区与固定摇杆，避免旧126px定位压住新布局；未修改输入/战斗规则。
- Ego空间76，320/360/390/439/440竖屏，700/844横屏及1280桌面共8组真实DOM测量：7个按钮均44×44，无两两重叠、无横向溢出，左上角内4px的elementFromPoint均命中对应按钮。记录.artifacts/alpha43-touch-hud-geometry.json。
- 已查看320、390、440和最终landscape-844截图（.artifacts/alpha43-touch-hud-*.png）；最终横屏HUD80/390高。早期844截图HUD124px过高，检查后收紧并另存最终版本；不将旧图作最终验收。原版人物/树冠完整，无所见地面黑缝；未覆盖所有遮挡地点。
- 原生page.click受失焦暂停影响，首次按钮不存在、第二次只进入暂停，未虚报成功。随后Page.bringToFront、恢复测试battle状态，CDP touchStart/touchEnd点第六技能左上内4px，真实打开技能面板并选中“基本剑术”。未禁用自动暂停；这是浏览器触摸事件验证，不是实体手机手指或原生D键验收。
- 105文件/1189测试、assets:check、最终生产build通过；日志alpha43-touch-hud-{tests,assets,build}.log。保留原有chunk警告。
- 测试局未写普通战绩；固定摇杆只改内存并恢复。空间76关闭，临时5186服务停止。当前候选未发布。


## alpha.43候选：混音输出软削峰

- 新增主输出软曲线，原版素材未改；离线测试覆盖静音、符号对称、单调性、低电平线性和幅度上限。106文件/1190测试、assets:check、build通过，日志alpha43-audio-output-{tests,assets,build}.log；既存chunk警告保留。
- Ego空间77真实原版音频解码/OfflineAudioContext双声道6组前后对照；100%总量处理前峰值1.60/1.94，处理后<0.98，样本超限为零，35%原线性区基本保持；不是物理设备听感认证。详情见SURVIVOR-MUSIC-REVIEW。
- 真实页面解锁成功、fireball实际调度一次、无错误；390px场景截图alpha43-audio-output-scene-390.png已查看，人物/树冠完整。未在本轮补齐原生D键、树下穿行或实机听感验收。
- 测试局不写普通战绩；没有更改持久化声音设置。空间77、音频上下文及临时5186服务已关闭。未发布。


## alpha.43 阶段测试版发布（2026-11-17）

- 游戏main构建源码：58002165e12348a9b4ea0d8fc856ec1bce17b7e8；作品集master最终来源：ee20ab73ae8a202741f3afcec1217572c3793134。复用子路径https://xiaosang.cc/mafa-survivor/?survivor，无Pages标签或新工作流。
- 共享Worker xiaosang-portfolio，首轮成功version ID 2cdfaf07-f3c6-4f97-b9ad-53fa18f5158a；补齐作品集实际使用的WebP后最终ID c643b44f-eedf-445a-9d7f-7a50d791295b。游戏产物及版本未因缩略图再变化。
- 保留并合并作品集并行更新（首次push因远端前进被拒，未强推）。完整共享站点19969源文件/20365扫描文件；画廊1.0.2/ee4df095、wujun1.0.2/1897dda线上版本保持。用户未跟踪.impeccable/未动。
- Node26下上传报TypeError this._handleRejection is not a function且未退出；中断/TERM无效后仅结束已确认本任务父子PID，确认exit137，线上仍alpha.42。系统Node22缺动态库，未改系统；使用既有ChatGPT内置Node24.22.1运行同一锁定Wrangler4.128.0成功部署。没有升级Wrangler。
- 1190测试、assets:check/release build、README/版本校验及Source checks 44060417781通过。线上version.json与alpha.43/SHA/original一致；GitHub Homepage正确复用，二维码目标未变，README截图/作品集PNG及WebP同步。
- 390px生产旧17秒战士存档恢复成功；实际半月1→2→3、保存退出成功，HUD按钮44×44、无横向溢出、无存档错误、无生产__MAFA__调试对象。alpha43-online-resume-390.png已查看，原版人物/半月刀光/树林/HUD完整。
- 首次等待HUD超时因恢复后停在暂停；后续等图阶段推进到了下一次升级。最终对当前HUD图片调用decode并等两帧后截图成功，不将最初缺图截图算作通过。未据此宣称原生D键或全部手机硬件通过。
- 线上测试前备份run/progress/guide/diagnostics四个键，退出游戏到同源作品集后逐键精确恢复并验证。作品集实际WebP 390×844、Demo链接及卡片截图通过；空间80已关闭，本轮未启动临时dev服务。
- 本版公开供阶段测试，整体最佳实践目标尚未完成。平衡/实机性能/触控/听感、章节事件、横向解锁及独立环境声继续见OPTIMIZATION-ROADMAP。

## alpha.44候选：三章可选悬赏

- 规则与边界详见SURVIVOR-CHAPTER-EVENTS.md。107文件/1198测试、assets:check和生产build通过；日志.artifacts/alpha44-challenge-{tests,assets,build}.log，保留既有chunk告警。未更改素材像素。
- 覆盖三章×三职业原地形、可接近出生、合法武器奖励；明确暂停接取、超时、截止瞬间击杀、无合法位置、旧存档兼容/目标ID校验、只掉地不直接穿戴与拾取换装。
- 石墓未接取三种子复跑与alpha.43默认路线的终局、时间、输出、承伤、击杀、技能、装备全部相同，结果alpha44-challenge-ignore.json。未据此声称接战收益或真人难度平衡。
- 独立Ego空间81，320px说明与实际“接战”按钮通过。clock130接取，deadline190；黑野猪217.5HP，合法出生x1560/y784，距玩家192px；真实2秒规则步进接近至x1389.87，显示“悬赏”血条与58秒剩余。
- 测试击杀后额外乌木剑落地（equip-0、二阶），原普通精英同时掉木剑；击杀当时仍持开局木剑，下一步实际拾取后装备乌木剑、低阶木剑按原规则回收。不能把测试高伤害注入当作自然挑战通关。
- 已查看alpha44-challenge-offer-320、target-390、reward-390、equipped-390截图；说明换行正常、目标模型/阴影完整、奖励原版图像可见。active-320截图目标初始在屏外，未将它计为完整模型验收，后续接近截图覆盖。未补做原生D键/所有树下遮挡/实机性能。
- 测试局不写普通进度；空间81、临时5186服务已关闭。候选未发布，线上仍为alpha.43；自然接战策略、收益/压力对照和扩展事件继续开发。


### alpha.44候选：悬赏自然成长对照

- 测试工具新增显式`--accept-challenge`，正常成长120秒后仅尝试一次真实接取，并用真实输入追击目标。接战前路线保持一致，拒绝不反复刷出生位置；没有伤害注入或免费装备。默认模拟策略保持原样。
- 三章×三职业、种子176，共18局完整跑完；接战前两次分钟检查点逐项一致。8次接取、7次限时完成、1次超时、1次接取被保护条件拒绝（未记录细分拒绝原因）。详表见SURVIVOR-CHAPTER-EVENTS.md，不把该样本比例称为真人完成率。
- 对照存在回退：白日门战士551→383秒死亡、法师1320→396秒死亡，比奇道士1320→714秒死亡；石墓战士375→520秒死亡。未按机器人结果直接削弱游戏。成功事件只确认额外奖励落地，不证明已拾取装备。
- 107文件/1199测试全量通过，新增接取前装备拾取策略不变测试后定向5测试通过；assets:check、类型检查及生产build通过（既有大chunk告警）。日志alpha44-{tests,assets,build}.log，完整对照JSON为alpha44-challenge-natural及control。
- 本轮只改测试策略及记录，没有改变玩家画面或规则；未新开浏览器/本地服务，无待清理测试空间。候选继续未发布，线上alpha.43保持不变。


### alpha.44候选：日志写盘开销与失败路径核查

- 新增journalStorage导出指标；最近120次正常日志实际写入尝试，观察/序列化与UTF-8校验/写入/总耗时、字节数、分位数及失败累计；指标只驻内存，不递归序列化到自身。没有改变游戏数值或玩家画面。
- 107文件/1202测试、assets:check、类型检查/生产build通过；日志alpha44-journal-{tests,assets,build}.log，保留既有chunk告警。
- Ego空间82实际localStorage唯一临时键30次写入416095字节：全部成功，p95 1.1ms、最大1.5ms；导出字段接通、指标未进入持久化schema、普通局日志未变。该构造桌面微基准不能充当手机性能验收。结果alpha44-journal-browser.json，空间/键/5186临时服务均已清理。
- 比奇战士悬赏13次采样视线均畅通且目标实际掉血；白日门早死路线240秒时仍满血，后续赤月范围攻击是主要压力。详见章节事件文档；未将其误判为技能坏掉或直接削弱怪物。调试探针已移除，保留截断报告及明确step-limit标记。
- 线上仍alpha.43；alpha.44尚待多种子与完整阶段验收，不声称整体优化目标已完成。


### alpha.44候选：悬赏职业奖励

- 复现法师seed7奖励青铜剑无魔法收益，先红后绿回归；奖励池限定本职业主攻属性超过开局木剑，仍二阶/原版外观/实际掉落。三职业32种子及锁定/高阶装备拾取边界通过。
- 107文件/1204测试、素材检查、类型检查及build通过；日志alpha44-reward-{tests,assets,build}.log，既有chunk警告仍在。
- 三组各27局自然对照已完成，无模拟失败；修正前后21完成/5超时/1拒绝，接战前检查点一致。完整成绩及回退情况见章节事件文档，不把该策略成绩当真人胜率。白日门仍未证明可接受的整体难度。
- Ego空间83：初次夹具漏设survivorMode导致接取被拒、目标undefined；观察定位后在同空间重建正确幸存者测试局，没有修改游戏规则绕过拒绝。
- 正确测试：法师seed7明确测试模式、clock130接战，测试高伤害击杀后魔杖equip-3实际落地，移动掉落到拾取范围、真实step拾取后MC上限9。截图alpha44-wizard-reward-390.png已查看，魔杖/人物/地面/HUD完整。该高伤害与位置夹具只验奖励和外观，不算自然胜率（自然对照独立完成）。
- 普通run/progress/guide/diagnostics四键前后完全一致；空间83及临时5186服务已清理。没有素材像素变化。候选尚未发布，线上alpha.43不变。


### alpha.44候选：转角寻路与最终首领测试目标

- 最小回归先红后绿：测试控制器优先最终活首领；真实WorldNavigation偏心转角先走安全格中心，保持半径12px墙体碰撞。影响共享怪物/召唤物/测试路线，没有提高玩家属性。
- 109文件/1206测试、类型检查/生产build通过；本轮assets:check已通过，未更改素材。日志alpha44-final-target-assets、alpha44-corner-tests/build。
- 白日门最终目标策略9局、转角修正9局均终结无异常；结果0/9→1/9胜，也有道士更早死亡，详见SURVIVOR-DIRECTOR-REVIEW。尚需其他章自然回归，不宣称平衡完成。
- Ego空间84真实白日门源地形测试局，半兽人60次真实AI步进绕角，所有位置碰撞合法、终点距玩家21.2px。alpha44-corner-before/after-390.png已查看；角色/敌人与原版房屋遮挡保持。
- 最初before截图仍是切图中的旧树林，已待原地图稳定重拍，不将旧图计为通过。测试不是正常通关，无全地图寻路/原生D键/手机性能结论。空间84和5186临时服务已关闭。


### alpha.44阶段发布准备

- 十章原图偏心起点/相邻格路段抽样10项通过；109文件/1216测试、assets:check、类型检查及生产build通过。比奇/石墓新增18局完整自然对照无模拟失败，改善与回退详见DIRECTOR-REVIEW。
- package/lock及CHANGELOG递增alpha.44；README、二维码、Repo/Demo和作品集截图沿用有效alpha.43布局材料，地址不变。README校验通过。
- 普通npm build产物的版本由运行时模板拼出，通用静态版本标记校验未找到完整字符串；发布使用现有build:cloudflare脚本注入版本与完整SHA后再校验，不手工补假标记。
- 仍未上线；必须完成干净main发布构建、共享Worker完整站点打包、手动部署及线上验收后再更新部署状态。


### alpha.44已发布线上核验

- main3ad1122、portfolio665d238、Worker395653b5-9fdd-40af-aadb-ad943317c5e8；线上版本/SHA/original及图库/学习站未变核验通过。详见CLOUDFLARE发布收据。
- Source checks44068183563首次单项超时，原作业第二次测试和构建成功；本地1216测试及单worker长模拟复测通过，不放宽门槛。作品集链接全站检查存在上游明确恢复旧Pages地址的不相关失败，已保留并登记。
- Ego85真实旧存档恢复、半月1→2、正常局诊断原生下载、保存退出通过；390px战斗截图已查看，后续菜单操作为1920px。下载含日志写盘指标，不宣称手机压力测试。测试触及的四键保存退出后精确还原。
- 作品集搜索后游戏Demo与实际WebP390×844加载正常；在线JSON与master完全一致。空间85已关闭，无临时服务。整体路线图尚未完成。


### alpha.45候选：职业起手横向解锁

- 三职业各加一个替换起手，普通幸存者本职业300秒解锁；旧进度默认/最近战绩迁移，永久保留职业最佳。无额外属性/装备/技能槽，继续旧存档按原技能恢复。
- 110文件/1222测试、assets:check、类型/生产build通过；首次施法测试的单敌刺杀没有伤害，确认原1级双目标条件后修正夹具为双敌并补界面说明，全量复跑通过。
- Ego空间86备份run/progress/records/guide/diagnostics五键，使用明确锁定与已解锁进度夹具检验UI，不把夹具当自然5分钟成就验证。320px锁定按钮disabled、说明完整、无横溢出；取消整个禁用卡片的过度透明，保持图标/标题弱化和虚线边框。
- 390px真实按钮选择雷电术并另开普通局，唯一lightning/1级、HP100、level1；原版人物/地面/HUD图标完整。选择态DOM和computed border确认雷电选中；第一张选择截图赶上样式过渡，不能仅凭边框瞬时颜色判错。
- 已查看alpha45-starts-locked-320.png、alpha45-starts-unlocked-390.png、alpha45-lightning-start-390.png。当前UI显示alpha.44是未发版开发候选，没有伪装成线上alpha.45。
- 离开测试页后五键逐值还原通过，空间86和临时5186服务已关闭。尚需替换起手的自然成长/多种子平衡，不宣称整个横向成长完成。

## alpha.45候选：起手自然成长回归

默认/替换三章三职业三种子54局，骷髅＋施毒术探索9局；63局均正常终结、无模拟器failure。默认与alpha.44的324项结果完全一致。详见SURVIVOR-START-BALANCE.md；召唤起手平衡仍未通过，不采纳施毒配套，不发布为完成。110文件/1222测试、assets:check、类型检查与生产构建通过（保留现有大包警告）。本批仅修改离线模拟工具与文档，无画面变更，未创建浏览器测试空间或dev服务；前批截图证据仍适用但不冒称本次新截图。

### 召唤起手经验拾取诊断

比奇/石墓种子42各两次追加观察（共4局），两局加经验观测后与已有基线六项战斗结果一致。无产品画面修改，不新增浏览器空间；详见SURVIVOR-START-BALANCE.md。模拟工具新增地面经验checkpoint，node语法检查与git diff检查通过。本次没有重复宣称全套测试新运行。

### 主动拾取对照策略

增加可选seekExperience，只作用模拟输入。111文件/1225测试、素材校验、构建通过；等价距离复用后相关5测试通过。18局完整对照及2局召唤辅助路线试验正常终结，原策略单局11项回归一致。结果与限制见SURVIVOR-START-BALANCE.md。未改玩家画面或技能数值，无新增浏览器资源。

### alpha.45起手推荐同步及手机截图

- 111文件/1226测试、assets:check、类型与生产构建通过；已有大包警告保留。
- Ego独立空间87、独立dev5186。备份五个普通游戏键；只注入roleBest.taoist=300作为解锁界面夹具，不冒称自然解锁。通过实际按钮选骷髅、展开指导并另开普通局。实际只有skeleton:1，mainSkills为talisman/beast，12秒存在1个召唤物，正常进入2级升级；实际按钮选骷髅升级后继续战斗。
- 已查看alpha45-support-guide-390.png（推荐全文）、alpha45-support-guide-320.png（实际截图是选中起手列表，非下方推荐全文）、alpha45-support-battle-390.png（实际为升级弹框）、alpha45-support-live-390.png（实际战斗）。320px无横向溢出；原版角色/召唤物/地面在截图中正常，无新增资源或环境改动。此场景不覆盖所有树木遮挡/全部地图。
- 原生D键第一次遇升级暂停不算验收；第二次battle状态x仍1104，未证明右移成功，保留原生输入缺口，不修改产品去适应自动化。
- 导航旧模式终止幸存者持久化后恢复全部五键，逐项相等true；空间87已finish关闭，dev21703已Ctrl-C退出。用户页面保留。

### 原生D键验收边界定位（alpha.45候选）

独立Ego空间88、dev5186、survivor测试模式；未另开普通局，不改普通存档。页面临时捕获keydown/keyup，同时读取实际inputDiagnostics、game.input、坐标、phase与右侧canStand。

1. battle、(1104,768)、右侧10px合法时，keyboard.down('d')等待2秒：页面事件0、held为空、输入(0,0)、坐标不变。
2. canvas明确focus后，包装器仍事件0；底层Input.dispatchKeyEvent KeyD及page.press('canvas','d')仍事件0。中间一次等待期间进入upgrade，故该次不能作为移动判断；随后重新清空敌人与掉落并把三个survival生成时钟置远、phase=battle，再做定向press，事件仍0。test.spawning=false本身未阻止survivor时间线，不把该参数称为冻结所有生成。
3. 对照合成window KeyboardEvent：捕获trusted=false的KeyD，held=KeyD、输入(1,0)，角色x移动至1125.5；keyup后输入(0,0)。已查看alpha45-keyboard-probe.png桌面截图。

结论：当前观察到的失败发生在浏览器投递/页面事件观测边界，不能据此宣称游戏D键逻辑有错，也不能证明真人物理键盘通过。没有修改游戏去绕过工具限制。具体阻断来自浏览器、自动化或扩展尚无证据区分，保留实体键盘验收项。临时探针已移除，导航退出测试；空间88已关闭，dev94416已停止。

## alpha.45 阶段测试版发布（2026-11-17）

- 构建源码main `41fd6411b03913a7cb7cbf7daa309a2c37aa1163`，v0.1.0-alpha.45/original；作品集master `4c21a5fe77a7340f899b0e84af04ee53b824d84e`。
- 共享Worker xiaosang-portfolio，version ID `7425bbf4-d40f-4be8-b8bf-530cc2c5afa3`。现有Node24/Wrangler4.128.0，完整共享站点dry-run与deploy通过；上传6文件，19931复用。保持既有main/master手动子路径发布。
- 本地111文件/1226测试、素材与构建、README与版本校验通过。首个CI44074182558道士长局超20秒（其余1225通过）；改既有Source checks为maxWorkers=1，保留全部断言和20秒限制，CI44074633842全部成功。该CI四项长局合计12.671秒，本地串行完整23.77秒；不将测试执行时间当游戏性能预算。
- 作品集check-demo-links仍报告上游web-motion-showcase既有Pages例外，保持2ed9181决定，没有改链接或放宽检查；verify-data-source通过。未改其他项目或.impeccable。README、QR、作品卡片截图/链接和Homepage已满足并复用；Profile不在本次范围。
- 线上HTTPS版本与完整SHA一致，页面可见alpha.45，production __MAFA__为undefined。390px实际选择道士/骷髅，开局唯一1级技能、16秒召唤已满，管理面板显示火符与神兽两项主修且均0/8，说明没有免费赠送；保存退出通过。解锁是roleBest=300界面夹具，不冒称自然5分钟测试。
- 已查看alpha45-online-guide-390.png、alpha45-online-battle-390.png。线上repos.json与master完整结构相等，作品卡片currentSrc为390×844 WebP且Demo正确；图库ee4df095/1.0.2和wujun1897dda/1.0.2发布前后完整receipt相同。
- 五项线上存储在导航退出游戏后精确恢复true，独立Ego89关闭；无遗留测试服务。
- 仍未完成：后两章/多构筑/真人平衡、物理键盘/实体手机性能与操作、独立环境声与其他章节事件等；完整范围保留在OPTIMIZATION-ROADMAP，不把本次发布当全目标完成。

### alpha.46候选：原版章节配乐扩展

盟重/沃玛/赤月三条独立原轨已固定哈希及客户端映射校验；1227测试、素材、构建和真实浏览器播放/切图/暂停恢复/退出释放通过。390px截图已查看，独立空间90与dev已清理。仅音频状态和数值验证，不冒称主观试听完成。详细结果见SURVIVOR-MUSIC-REVIEW.md。

## alpha.46候选：音乐重试异步状态修复

同曲播放请求在重试、暂停后仍可能异步完成；旧逻辑只检查deck身份，同一deck的旧失败会覆盖较新成功，旧成功也可能隐藏最新失败。新增播放代次，只接受当前代次回调，暂停挂起使旧请求失效，退出和切曲清除旧错误。音量、源文件、交叉淡化与播放器数量规则不变。

两个回归测试在修改前明确失败（alpha46-music-race-red.log），修改后通过，并增加“旧成功不能覆盖新失败”的反向测试。111文件/1230测试、素材与类型/生产构建通过。Ego91实际沃玛原曲播放、同曲retry（播放位置1.01秒、单deck、error空）、实际暂停/继续按钮、lobby退出零deck通过。已查看390px原版场景截图alpha46-music-retry-woma.png。异步错误先后顺序由可控Promise单测覆盖，不冒称真实网络恰好发生同样时序。

测试只用test/idle夹具，音量仅内存设置，无普通记录写入；Ego91与dev65706已关闭。线上仍alpha.45，音频候选待阶段发布。主观听感与环境声仍是未完成项。

## alpha.46 阶段测试版发布（2026-11-17）

- 构建源码main `06f9bb4e0287043b43ab08158978819dfaaed599`，v0.1.0-alpha.46/original；作品集master `24e5771ee627379da2dbd87cdc7f48817d4db631`。共享Worker xiaosang-portfolio version ID `b8bb5d09-1883-400d-9b69-b129e09c589c`。
- 1230测试、素材校验、生产构建与README/版本校验通过；Source checks 44077301005成功。沿用现有Node24/Wrangler4.128.0，完整共享站点dry-run与deploy通过；9文件上传、19931复用，组装文件数19972。新增三MP3来自同一授权固定源，无其他项目改动。
- 作品集数据源检查通过；check-demo-links保留上游web-motion-showcase Pages例外，没有弱化检查或修改无关链接。.impeccable未动；README/QR/Homepage/作品卡片截图与链接已满足并复用，Profile不在范围。
- 真实线上版本与SHA匹配。Ego92逐章实际按钮开普通新局：盟重B300时间0.844626秒/时长149.021406，沃玛BD02时间0.823527/190.901875，赤月BD99时间0.838821/146.255469；三者paused=false、readyState=4、URL带本次SHA。以透传原play函数的临时观察器记录真实media，不调用开发game对象或更改播放行为。
- 三章实际暂停后media全部paused，保存退出后全部src移除；已查看alpha46-online-{mengzhong,woma,redmoon}-390.png。此检查证明部署文件/实际播放链路，不声称耳机/手机/单声道主观听感通过。
- 六项线上存储（普通局、进度、战绩、引导、诊断、声音）已在退出并导航作品集后精确恢复true；临时play观察器已还原，Ego92已关闭，无临时dev服务。
- 线上repos.json与发布master完整结构一致；卡片Demo正确、currentSrc为390×844原WebP。图库ee4df095/1.0.2和wujun1897dda/1.0.2前后完整receipt相同。
- 完整优化目标仍未完成：其他章节事件/平衡、独立环境声、Boss专曲与压力编排、实体设备操作/性能及听感等继续按路线图推进。


### 决战诊断与测试控制器边界修复（alpha.46后）
- 6局观测前后66项终局指标相等；修复后6局正常终结，所有failure为空。结果与局限见SURVIVOR-DIRECTOR-REVIEW最后一节。
- 白日门左边界最小回归先失败后通过；Ego93实际步进、390px原图截图已查看，合法通行与真实伤害通过。仅测试自动走位，不声称实体D键或完整难度通过。
- 未改普通玩法/资源/生产部署；本次创建的Ego93与5186服务已关闭。
- 最终111文件/1231测试通过；assets:check无失败，TypeScript与生产构建通过（保留现有大包提示）。


### 最终首领方位候选（alpha.46后，待发布）
- 112文件/1242测试、assets:check及build通过；保留现有大包构建提示。
- Ego94：320/390px隔墙提示、390px远处与近点隐藏；截图alpha47-bearing-{blocked-320,blocked-390,far-390,near-390}.png均已查看，无横向溢出。只定位最终首领，不添加射线、不承诺攻击可施放。
- 白日门测试fixture验证，不是自然通关。测试模式未写普通存档/战绩；Ego94及5186临时服务已关闭。


## alpha.47 阶段测试版发布（2026-11-17）

- 构建源码main `a08127694052e3637cd15dd89bddf08c9b4dc69e`，v0.1.0-alpha.47/original；作品集master `1701c3fe593fdc64e8338232e7720d72145acf81`。共享Worker xiaosang-portfolio version ID `4ef5f62f-11f9-42f8-ad33-e48fbbb02554`。
- 1242本地测试、素材/类型/生产构建与README/版本校验通过；Source checks44081158258成功。完整共享站点dry-run/deploy成功，6文件上传、19934复用，组装19972文件。沿用Node24/Wrangler4.128.0及main/master手动子路径流程。
- 线上version.json完整SHA匹配，production __MAFA__不存在。Ego95通过实际继续上局/继续战斗按钮恢复白日门最终首领存档夹具，390px显示“北 · 视线受阻”，无横向溢出，暂停与保存退出通过。夹具明确是离线真实Game生成的合法恢复状态，不是自然20分钟通关或平衡证据。首次截图HUD图片尚未解码，等待实际img.decode与两帧后重拍alpha47-online-bearing-390.png并查看，原版人物/首领/地貌/HUD完整。
- 退出并导航同源作品集后，五项run/progress/records/guide/diagnostics原始存储精确恢复true。Ego95已关闭，无临时开发服务。
- 线上repos.json与master完整结构相等；作品卡片Demo正确、390×844 WebP解码成功；图库ee4df095/1.0.2与wujun1897dda/1.0.2回执前后完整相等。Homepage、README、QR与卡片材料已满足并复用，Profile不在范围。.impeccable保留未动。
- 作品集数据源检查通过；check-demo-links继续报告上游web-motion-showcase的既有Pages例外，未改其他项目或放宽检查。
- 此次提供首领方位和观测可靠性改进，没有调低敌人生命或宣称章节平衡完成；完整优化清单继续执行。


### alpha.48候选：按住移动时的状态切换

- 发现：Game.pause清空向量，但MovementInput仍保存held集合；渲染器非战斗分支仅清drag。快速暂停/继续和升级后可能重用旧方向。clearOnPhaseChange订阅实际Game事件，在任何phase变化时同步清理键盘/拖动/触控向量，销毁渲染器时注销；普通battle emit不清输入。MovementInput拒绝已清理键的重复keydown，需重新按下才接收；已按住的正常连发不受影响。摇杆move在非战斗阶段直接reset，防止React卸载前的事件回填。
- 113文件/1245测试、assets:check与build通过（现有大包提示保留）。新增实际Game暂停/升级测试覆盖held清零、旧repeat拒绝、新按键恢复、选择/RNG保留、注销与普通emit不清理。
- Ego96，390×844：CDP实际touchStart/Move使touchInput=(1,0)；测试fixture授予当前所需经验并调用beginUpgrade，立即得到touchInput=(0,0)，三选一保持。touchEnd后实际点击火球术1→2，battle状态touch/input均(0,0)，无data-dragging。不是自然升级速度试验。
- 再次CDP持指右拖=(1,0)，以Emulation屏幕方向切到844×390/90度，实际orientation事件使phase=paused、input/touch均零；取消触摸后暂停界面可操作。
- 真实渲染运行后，明确注入的KeyboardEvent D：held=(1,0)→pause=(0,0)→恢复+repeat=(0,0)→fresh=(1,0)→keyup=(0,0)。这是适配器/渲染器链路，不是物理键盘原生投递通过；此前Ego原生键盘事件未投递的缺口仍保留。
- 已查看alpha48-input-upgrade-390.png、alpha48-input-rotate-844.png、alpha48-input-resume-844.png：升级内容/原版技能图标完整，横屏暂停可滚动，恢复底部HUD对齐。恢复场景人物在树冠遮挡处，不把该截图当人物全动作或遮挡效果重新验收。
- 本轮使用测试局，不写普通存档/战绩；未修改持久设置。Ego96与自建5186服务已关闭。候选尚未发布，线上保持alpha.47；实体手机、后台返回与混合原生输入仍待补验。


## alpha.48 阶段测试版发布（2026-11-17）

- 构建源码main `b0d4318ecd267b7fd5ff6ef350c38f05fc66d24c`，v0.1.0-alpha.48/original；作品集master `bcccfc3c3c03f21c1900e44017309faa900d37c4`；共享Worker xiaosang-portfolio version ID `78bc3af9-05d1-440b-8cf6-73f96768a795`。
- 1245测试、素材校验/类型/构建与README/版本校验通过；Source checks44083970887成功。完整共享站点dry-run/deploy通过，5文件上传、19935复用，19972组装文件。继续使用既有main/master手动子路径发布，无新部署分支或Action。
- Ego97线上version与完整SHA匹配，production __MAFA__不存在。实际恢复原17.7667秒旧战士存档；CDP触摸使dragging=true/摇杆30px，切横屏触发暂停并清理拖动。恢复后时钟到18.1秒，存档角色仍(1104,768)、moving=false。后续新触摸实际推进至18.6833秒，角色右移到(1138.1667,768)，touchCancel后暂停/保存退出成功。读的是实际保存状态，没有开发对象注入或免费属性。
- 两次工具调用之间默认视口重置导致再次暂停；第一次找暂停按钮未找到后重新读取确认paused，没有绕过暂停。此为浏览器协议触摸/方向切换证据，不等于实体手机及物理D键验收。
- 已查看alpha48-online-rotation-844.png、alpha48-online-restored-390.png。暂停界面及恢复HUD/原版地形正常，人物位于树冠遮挡区，未将此截图称为人物完整动作/遮挡对比验收。手机画面清晰度矩阵仍按路线图推进。
- 原五项run/progress/records/guide/diagnostics在导航退出游戏后精确恢复true；Ego97已关闭，本轮无临时dev服务。
- 线上repos.json与发布master完整结构相等；卡片Demo正确、390×844 WebP正常解码，Homepage正确。图库ee4df095/1.0.2、wujun1897dda/1.0.2完整回执前后一致。README、二维码、卡片材料沿用，Profile不在范围，.impeccable保留。
- 作品集数据源检查通过；check-demo-links保留上游web-motion-showcase旧Pages例外，不改无关项目或弱化检查。此次不改变战斗数值，整体优化目标尚未完成。


### alpha.49候选：树冠遮挡下人物辨识

- 先核验渲染层：比奇开局(1104,768)的英雄/武器/阴影完整，coversActor为空，之前快照不足以证明此处遮挡故障。初次截图/检查读到大厅旧图层；等待battle英雄实际depth>700后才确认。没有据旧画面改树贴图。
- 原图合法位置(1080,784)有前景条带，(1080,880)深入树冠；后者原来的hero-cover与weapon-cover均实际绘制，但浅填充alpha=.32与背景混杂。原遮挡条带(1056,1280)、绘制深度1248，原图透明采样触发正常。
- 新表现只复用当前衣服和武器的原动画帧：四个1世界像素偏移暗边，浅金填充alpha=.62；均继续乘角色alpha，保留隐身透明差异。轮廓位于原有4100附近，危险边缘层5200仍更高；原树条带像素、透明度、前后顺序完全不改。每个被遮挡主角最多新增8个边缘绘制对象，不是新增贴图，离开遮挡由现有池回收。
- Ego98，390×844同位置截图alpha49-deep-cover-{before,after}-390.png已查看；轮廓更清楚，原树冠保持完整。320×740将canvas临时CSS设为grayscale(1) brightness(.55)，截图alpha49-cover-gray-dim-320.png已查看，随后撤回filter；这是显示模拟，不是实体低亮度设备测量。测试使用idle6方向原帧，idle动画仍运行，非逐像素相同帧比较。
- 回到(1104,768)，covering为空，bodies仅hero/weapon/shadow，附加轮廓退出；图层观测使用临时inspectHeroForQA导出，已从最终源码删除。热更新后第一次误导入了无query的第二个模块实例而超时，随后用performance中实际renderer URL检查，没有创建新空间。
- 最终1245项测试、assets:check、类型/生产构建及assets:visual-check全部通过；原图校验failures=0。未增加只重复渲染常量的单测，沿用透明条带/前景采样机制测试与真实截图。Ego98及自建5186服务已关闭，普通存储/持久设置未修改。
- 本次只通过上述原图位置和静态灰度样本。满屏法术、所有职业/装备/动作、完整色觉与设备性能验收仍未完成，不称整项战斗清晰度通过。待阶段发布，线上仍alpha.48。

### alpha.49候选补验：密集效果与三职业遮挡

- Ego99，原比奇树冠(1080,880)，390×844；使用测试局与冻结时钟10秒的明确压力fixture，不计普通存档/战绩，不作为自然成长或动态性能样本。
- 法师：19个敌人、11个真实法术效果、4个投射物，同时设置最终首领范围与精英近战蓄力。分别查看alpha49-dense-full-390.png、alpha49-dense-reduced-390.png、alpha49-dense-gray-320.png；主角浅金轮廓及危险边缘仍可辨认。低效果/减闪与320×740灰度brightness(.55)前后，enemies/effects/projectiles/player/skills序列化状态完全相等；这是显示模拟，不替代真实屏幕和完整色觉验收。
- 道士：13敌人，施毒、群疗、隐身及两只召唤物同时存在。首次updatePets(.05)仍处于出生CD，没有喷火；将测试宠物CD清零再走真实updatePets后生成beastflame，两个宠物attackUntil=10.4，首领实际失血。查看alpha49-dense-tao-390.png及alpha49-dense-tao-flame-390.png，喷火和危险边缘可见。隐身主角仍可定位，但树冠与密集效果中的召唤物本体不够突出，列为后续改进项。
- 战士：12个近身敌人，真实cast只触发cleave，查看alpha49-dense-warrior-390.png确认半月白色刀光及主角轮廓；未把未触发的刺杀/烈火/攻杀记为通过。
- 以上均为选定动画阶段的静态压力截图；尚不覆盖所有装备/动作、动态追踪或真机帧预算。视觉偏好只改内存，临时canvas filter已撤回；没有更改普通持久设置。测试空间99与自建5186服务已关闭。此次只补证据，没有修改生产代码，alpha.49仍待发布。

### alpha.49候选补充：召唤物遮挡轮廓

- 修复上一轮发现的友方召唤物树冠下不易定位：仅pet模型通过原图alpha遮挡采样后，复用当前动作、方向和帧绘制淡绿色轮廓；保持源树条带、怪物遮挡、原阴影与战斗规则。轮廓4090低于主角4100与危险边缘5200。通用轮廓函数保留scale，召唤物强度为主角的70%，仍乘隐身alpha，不强制显形。
- 每只被遮住的召唤物最多增加5个可复用Image（4暗边+1填充），不增新纹理；原seen/pool流程回收。此为代码级对象预算，不作为移动GPU测试结果。
- Ego100：先检查390px密集场景，发现神兽轮廓抢眼，将强度降低后重新截图。最终alpha49-pets-dense-final-390.png包含13敌人、两只召唤物、真实神兽喷火、施毒/群疗/隐身与首领危险圈，已查看；召唤物与危险边缘可辨认，英雄使用原隐身透明度。该最终场景宠物为1级，未冒称与上轮8级伤害样本数值相同。
- alpha49-pets-normal-320.png与alpha49-pets-invisible-gray-320.png已查看：正常与显式测试隐身状态透明度不同；后者CSS灰度brightness(.55)中轮廓较弱，保留隐身差异，不冒称真实屏幕可见性全部通过。临时filter随后撤回。
- 测试移除pets/effects/enemies后，alpha49-pets-removed-390.png确认原树冠及主角保留、召唤物轮廓无残影；未加入临时渲染器导出。所有场景为冻结时钟的测试fixture，不写普通战绩或修改持久选项。
- 最终113文件/1245测试和类型/生产构建通过；本轮assets:check与assets:visual-check通过（failures=0，随后仅下调轮廓alpha，未改素材）。Ego100和自建5186服务已关闭。仍待阶段发布与真机/动态密度验证。

## alpha.49阶段测试版发布（2026-11-17）

- 源码main d6184b62ad94c14bc10e068740317099e9a7e4f8，作品集master b52d08e92be627e34f8f18cd61dadc88bffa98ab；共享Worker xiaosang-portfolio版本6ed3dac0-b0fa-4b91-8974-5a7fde68e36c。线上v0.1.0-alpha.49/original，builtAt=2026-11-17T13:02:51.886Z，完整SHA匹配。
- 1245测试、素材与原图校验、类型/构建已通过；README/版本校验通过，Source checks44088827056成功。dry-run及部署成功，19972组装文件，5文件上传、19935复用。沿用main/master手动子路径发布，不新增Action/分支/Pages标签。
- Ego101线上恢复实际战士比奇17.7667秒旧存档；继续后自然触发升级，实际选择半月1→2、2→3，随后暂停并保存退出。保存状态25.75秒/等级3/半月3级、角色(1104,768)、HP161。没有生产开发对象注入或人工授予经验；production __MAFA__为undefined。
- alpha49-online-battle-390.png及alpha49-online-upgraded-390.png已查看：原版人物、树木、地面及半月刀光可见，无横向溢出。首次尝试按可见文本寻找“暂停”未命中，重读发现已进入升级；之后使用真实aria-label“暂停游戏”并顺序完成升级/暂停/退出，不将未命中记作游戏故障。截图不覆盖线上召唤物或全套遮挡动作，后者已有明确本地fixture证据。
- 本次触及的run/progress/records/guide/diagnostics五项在导航退出游戏后精确恢复true，Ego101已关闭，无本轮临时dev服务。独立空间最初大厅出现20:01文案，正式导航新版本后为备份中的00:17；兼容验证以实际存档state与新版本读取为准。
- 线上作品集游戏卡片Demo正确，WebP390×844正常解码；完整repos.json与master结构相等，图库ee4df095/1.0.2及wujun1897dda/1.0.2回执前后相等。Homepage正确；README/二维码/截图材料复用，Profile不在范围，.impeccable保留。
- 作品集数据源检查通过；check-demo-links仍报告既有web-motion-showcase旧Pages例外，未改无关项目或弱化检查。本次不改变战斗数值，整体优化目标继续。

### alpha.50候选：条件技能适用目标说明

- 圣言术此前在仅有普通非不死系敌人时显示泛化“等待触发”；现在显示“等待不死系目标”，有合格目标时解释概率消灭及精英/首领有限伤害。诱惑之光区分不可招募目标、共享名额已满与等待尝试，明确失败也播放效果/进入冷却。
- 将Game既有isUndead/canTame只读谓词开放给skillStatus复用；没有改目标名单、技能概率、名额或战斗数值。目标仍来自targetList(s,false)，保留真实侦测范围/视线过滤且不改变锁定目标。
- 新增真实Game测试验证目标类型切换后的圣言效果和CD、超侦测距离拒绝、精英不可诱惑、失败尝试进入CD、已有召唤物占名额与查询无状态/RNG变化。最初测试误写只读obstacles属性导致失败，已删除无关写入；距离测试只声称距离，不把伪造targetList作为真实墙体证据。
- 最终113文件/1249测试、assets:check、TypeScript/生产构建通过；没有改图像素材。Ego102使用测试局，320px圣言详情与390px诱惑详情截图alpha50-holy-status-320.png、alpha50-charm-status-390.png已查看，原版图标和文字正常。点击实际管理面板；精英改为普通半兽人后界面从等待可诱惑目标同步变为等待诱惑尝试。
- 本轮仅开发测试场景，不改普通存储或持久设置。Ego102与自建5186服务已关闭。候选未发布，线上仍alpha.49；安卓Chrome真机、完整章节平衡和全部条件技能验收仍继续。

### alpha.50候选补充：战士蓄力反馈

- skillStatus在真实charges存在时显示“已蓄力”及active，不再被技能自身CD遮盖；保留HUD冷却数字，详情说明下次近身普攻释放、普攻未命中也消耗，不改变实际伤害、冷却和射程。
- 两项真实Game测试覆盖烈火/攻杀施法生成蓄力、目标远离时不释放、近身未命中消耗及active清除；最终113文件/1251测试、素材检查、类型/生产构建通过。
- Ego104测试局实际cast产生firesword/powerstrike两项charge，CD5.2/1.6；目标移出近身范围。390px HUD出现效标记，accessible name为已蓄力。实际点击烈火HUD打开详情，文字与原版图标正常。alpha50-charged-hud-390.png及alpha50-charged-detail-390.png均已查看。
- 使用冻结测试场景，不修改普通记录或持久选项。Ego104及自建5186服务已关闭。模拟器新增只读攻击窗口字段并以一局完整结果相等验证，详见DIRECTOR-REVIEW。候选未发布，线上alpha.49，未宣称真机或全面平衡通过。

## 合并开发批次（2026-11-17，未发布）

- 1253测试/113文件、assets:check、类型检查、生产构建通过。构建仍提示既有大bundle，不把它写成性能验收。
- 十章×三职业：真实地图可达点、合法敌人及职业武器奖励；旧存档和不接取不耗RNG回归通过。七个新章节在Ego105通过真实接战按钮产生正确精英/60秒期限。
- 已逐张查看 `.artifacts/batch-{mine,woma,zuma,mengzhong,centipede,stone,redmoon}-bounty-390.png`：原始地貌/人物/不同精英/血条/悬赏HUD显示。测试局冻结时钟，不是自然战斗完成或动态性能证明。
- 大字菜单：实际radio设置与localStorage保存通过；查看batch-large-settings-320.png、batch-large-skills-320.png。390×844、844×390、320×568面板scrollWidth==clientWidth，固定返回/继续按钮48.4px高。旧设置默认标准、大字存取/损坏数据降级单测通过。
- 只改过本机显示设置，已从备份精确恢复true；测试局未写普通战绩。Ego105已关闭，自建5178服务已终止。
- 安卓拖动不动/无摇杆仍未解决，按用户要求最后处理。本批次未发布，不将静态截图或CDP当真机验收。

## alpha.51 合并阶段验收（2026-11-17）

- 1256项测试及素材、原WAV校验和生产构建通过。守阵锁定、普通局解锁、暂停恢复、期限、一次性奖励及旧存档兼容均测试。浏览器实际按钮接取守阵，通过开发测试快进累计时间，储备血瓶[35,35]。
- 已查看batch51-ward-390.png、batch51-final-390.png。检查了范围与进度、决战警报和血条，浏览器实际从mine一轨播放切换至redmoon并进入两轨交叉淡化。
- 已查看batch51-dynamic-390.png。50敌人、6技能动态压力场景收集120帧，p95 17.6ms、p99 17.7ms。约2秒场景抽查，仅适用于本桌面浏览器和该场景。
- 经典入口在同一390×844浏览器CDP触摸路径修复前x保持1104且无摇杆。修复后经典、新版均显示摇杆及实际向右位移，取消后向量归零。新版强制setPointerCapture抛错也通过。检查了两张batch51-touch截图。物理D原生自动化未得到位移，触摸有独立通过证据。普通存储测试键已精确恢复。
- 三构筑36局脚本，见路线图。独立环境声源、真人测试、手机实体性能/操作及主观混音保留验收项。

- 线上alpha.51完整SHA与本地构建相符。经典短局试玩在390px浏览器需把按钮滚到中间，旧版顶部版本链接会挡住自动滚动到顶边的点击。确认按钮中心可点击后用CDP触摸进入，资源加载完成再拖动，摇杆偏移30px并在抬手后清除。线上截图已查看。幸存者大厅版本与续局按钮通过，不改线上正常存档。
- Ego107已关闭，自建5186服务已停止。浏览器协议触摸仍待用户安卓真机确认。

## 2026-11-18 后两章平衡本地候选

- 完整113文件/1265测试通过，原版素材检查、类型检查与生产构建通过。尚未发布，线上alpha.51。
- 当前源码rulesSha256=52d571b989f6fc64387b3dccab6e372d21f3da2d0246340fdb9497b8fd2c9957，完整矩阵162局同哈希、0模拟异常，2813次存档解析/恢复检查通过。另有四组明确第二构筑共48局，保留失败与超时结果。规则、完整表格与命令见SURVIVOR-DIRECTOR-REVIEW末节。
- 三个最终首领目标优先级测试先失败后通过。宝宝视野内追击、原图绕墙、超出侦测范围继续打近敌、伤害仍受攻击距离约束均验证。赤月109/111px实际命中边界与110px警告共用来源，毒蛇三发与停顿时间一致。战士击杀回复叠加/上限、其他职业与旧模式、存档重复恢复无累加由原有与新增机制测试覆盖。
- 查看390px白日门完整原图震地圈、石墓毒蛇反击提示/弹幕、神兽靠近最终首领并喷火截图。320px战士新增规则说明scrollWidth==clientWidth。第一次震地图先于地图完成切换，已另拍ready完成态，不用初图作为通过证据。
- Ego110和自建5186服务已关闭，没有修改普通存档或持久偏好。真实安卓Chrome操作/设备性能/听感及真人平衡反馈仍待验收。当前规则候选的道士非神兽路线缺口保留。

## alpha.52事件与脚步声收尾（未发布）

- 守阵测试工具使用真实接取、移动和停留规则，三章三职业三种子三种事件策略共81局，无模拟异常；1471次存档恢复检查通过。不接事件的27局与既有verified-dual对应结果逐项一致。事件成功/收益及限制见SURVIVOR-CHAPTER-EVENTS末节。
- 固定原版四地表族左右脚步原样导入，145 WAV/150映射，audio-check failures为空。修复新局沿用上一局脚步时钟；Ego111连续两次实际拖动均在前0.8秒播放3次。四地表真实播放与位移、16MiB缓存、静止/暂停/静音通过，具体数值见SURVIVOR-MUSIC-REVIEW末节。
- 已查看四张390px原地图截图，原版人物/武器/阴影、地面与HUD完整；比奇人物位于树冠遮挡区，以现有轮廓显示，不声称全部动作/地点通过。无普通局记录或持久偏好改动；Ego111与自建5186清理完成。
- 本批曾完整115文件/1268测试通过，assets:check、audio-check及类型/生产构建通过。后续数值试验须单独标记、重新验证；不沿用这条记录宣称试验已验收。独立环境音源、道士其他构筑、其他章节自然收益、真人与安卓实机仍未完成。

### 绿毒与在途火符的分配回归

- 新测试先复现只剩1HP的火符目标仍优先吃绿毒，再修正幸存者绿毒优先覆盖其他合法目标。仅调整优先级，保留单目标/可能失手回退与首领优先，红毒及经典逻辑保留。覆盖过期、敌方、非致命和多发累计，5项回归通过。
- Ego112实际原图夹具中火符造成近敌最后1HP伤害，另一目标在1秒后100→95且毒伤统计5。两张390px截图已查看；冻结额外自动施法，不冒作真人通关。未写普通记录/持久偏好，测试空间与5186已关闭。
- 默认道士三地图三策略六种子54局，无模拟异常、928次恢复检查。明确火符/绿毒路线仍0/12，骷髅CD/HP及绿毒伤害倍率试验均已撤回。详情见DIRECTOR-REVIEW末节。
- 最新完整116文件/1273测试、assets:check与类型/生产构建通过，既有bundle体积提示保留。候选继续未发布，线上alpha.51。
- 后补其余七章悬赏/守阵各63局，0异常、2345次恢复检查；每章均有自然事件成功路径。两组源码哈希一致，完整完成率和收益边界见CHAPTER-EVENTS末节。补低级辅助优先学习的火符/绿毒12局仍0通关，104次恢复检查，无免费授予技能；不能算构筑平衡通过。

### 施毒覆盖节奏候选

- 幸存者施毒4→1.6秒；单跳伤害/一秒间隔/不叠加与红毒上限保持。真实施放、HUD遮罩与蓝条、替换和属性说明共用实际CD；经典保持4秒，旧存档已有CD不重置。
- 7项回归通过；真实浏览器0.8秒半冷却/50%就绪、1.7秒两目标覆盖/首目标只跳一次6伤害。两张390px原图已查看。Ego113与5186已关闭，普通记录/持久设置未改。截图是冻结夹具，不作完整实玩结论。
- 原六种子两章两个策略24局、新六种子控制/候选各12局，均无模拟异常；自然结果和限制见DIRECTOR-REVIEW末节。严格不选神兽的火符/骷髅带辅助另12局仍0胜，不能称非神兽路线调平。
- 最新117文件/1280测试、assets:check与类型/生产构建通过。首轮构建仅因测试访问private字段失败，已修正测试方式后重新构建；没有放宽类型检查。完整候选矩阵、动态/真机/听感与真人反馈仍待补，未发布。


## 地图边界、底部安全区与怪群可见性（2026-11-18，未发布）

- 完整121文件/1302项测试通过；素材清单、类型/生产构建通过。地图导入21项Python测试与原版逐像素检查通过。构建已有大包体提示保留。
- 真实白日门底部骷髅卡住回归先失败再通过；导航共用既有35/55/右下35像素边界，12项导航测试覆盖部分边缘格、不可达底行捷径和十章真实地图。详细自然/隔离结果见DIRECTOR-REVIEW末节。
- 发现390×844中HUD从y712开始，底边主角脚点y788.9被遮挡。现在用ResizeObserver测实际HUD并移动相机安全中心，保持全高画布；十章导入原裁剪下方6行/192px真实地面，仅绘制过量，不扩大移动/出生地图。8个新增原帧固定于既有授权源提交并按Git blob校验，无拉伸/复制地砖。
- Ego114真实原图复测390×844脚点657.8、HUD顶712；320×568脚点381.8、HUD顶436；844×390脚点238.5、HUD顶310，无横溢出，已查看四张camera-safe截图。底栏透明区保留真实地面。边缘首领仍可能部分在画外，不宣称全部首领可见。实际CDP向右拖动x1104→1148.4167，释放归零；不是物理安卓或原生D键验收。
- 三职业60敌人/6项8级技能动态夹具各运行约3秒；道士真实召唤3骷髅+神兽。发现前排怪物身体遮住主角后，新增基于前景身体边界的低强度原帧轮廓提示，不修改怪物或地图条带alpha。法师/道士触发，战士冲出怪群后不触发，完整/低效果切换不改变时钟/生命/技能/怪物/宝宝/效果/投射物/输出状态。
- 新版只保留共享真实攻击几何的红色危险区，移除同时叠画的旧130px橙色震地圈/旧攻击线；经典模式保留原显示。已查看三职业全效果/低效果六张dynamic-crowd截图，原版角色/武器/地面完整。
- 180帧桌面Chromium移动视口样本p99分别18.7/18.7/18.7ms，声音未解锁，场景为明确测试夹具，不能冒充自然成长、安卓GPU或完整视听性能。最新密集场景灰度/低亮度与真机仍需补验。
- 未写普通进度/存档；内存显示偏好已精确复原。Ego114完成并关闭，自建5186服务停止。原生键盘D、真实安卓拖动/设备压力、听感、完整平衡与独立环境音源缺口保留。


### 同批补验：灰度动态、神兽重叠与原版召唤声音

- 三职业60敌人/6项8级技能动态约3秒后，低效果+grayscale(1)+brightness(.65)截图已查看；主角轮廓、精英血条和危险边缘在这些样本可辨，显示切换未改战斗状态、无横溢出。范围仅该样本，不是全场景色觉/真机验收。证据alpha52-accessibility-browser.json及三张gray-low-390截图。
- 神兽与首领完全重叠原来有火无伤，3项回归先2失败再全通过；真实浏览器原图10000→9989、朝向向下，已查看390px与桌面截图。部分早期截图实际为桌面，已正确更名desktop，390文件由同次设置视口且断言innerWidth===390的脚本重拍。
- 原版神兽攻击/受击/死亡与骷髅死亡4个事件接入，受击合并和死亡只触发一次；缺失骷髅攻击/受击与独立喷火WAV显式保留。实际浏览器播放、三开关真实点击及十章缓存验证见MUSIC-REVIEW。4项Game音效回归、开关/懒载测试及4项Python映射通过。
- 最新123文件/1310测试、素材清单与音频校验、类型/生产构建通过。声音设置预载名单与说明调整后已重新跑完整1310项测试及构建。Ego115本机声音键精确恢复，空间关闭，临时5186停止。
- 原生D键通过Ego键盘实际发送仍未得到位移，不称其通过；CDP移动视口不替代用户安卓“无摇杆”复测。独立环境声、真实设备听感/压力、真人平衡与最新版完整矩阵仍待完成，线上alpha.51。


### 战士推荐路线候选与计算压力（尚未发布）

- d7cb286干净162局0异常/2631次恢复检查；神兽修复前后战士/法师108行主要状态相同，道士比奇双核1→6/6，后两章3/6与2/6不变。详见DIRECTOR-REVIEW。
- 原规则上半月/刺杀18局6/6、5/6、4/6，相比半月/烈火6/6、0/6、1/6，更适合作为默认新局推荐。已修改BUILD_GUIDES，技能数值与旧存档关注保留；完整1310测试/类型构建通过，UI截图和实际默认入口矩阵仍待验。
- 源边界/音效导入工具完整22项Python测试通过。220敌人、6项8级技能的20秒Node逻辑夹具覆盖三职业；含少量首领援军最高222敌，至少1080次测量/职业。它没有图形、音频或DOM，不作为手机帧率结论。测试模式快照按规则返回null，已显式检查不持久化；早期记录中的4字符null不作为存档性能数据。报告alpha52-kernel-peak.json，独立SSR服务已finally关闭。
- 本批没有重新发布；安卓真机/原生输入与设备压力、听感、独立环境音源、弱势构筑与真人反馈仍未完成。

- 补验2e24ea1干净默认战士新局18局、0异常、339次恢复，全部主要字段与明确半月/刺杀构筑18行一致，三章6/6、5/6、4/6。仅规则与模拟，不声称已点击浏览器新推荐UI；截图验收继续保留。无本批残留测试/预览进程。


## 白野猪恢复、满血提示与220敌人血条预算（2026-11-18，未发布）

- 战士新推荐已完成真实正常新局点击、第一次三选一、320px主修/进化面板与说明截图。普通局390px真实CDP拖动x1104→1192.8333、摇杆出现，释放归零；这是桌面浏览器触摸，不是安卓硬件。测试前备份8个具体游戏存储键，完成后逐键精确恢复，重载后仍逐项相同。
- 白野猪恢复1.3→2.2秒，经典仍1秒；恢复末期仍不能新攻击、到期才重新允许动作，由实际AI计时测试验证。原/新种子对照与退步见DIRECTOR-REVIEW末节，未把道士失败隐藏。
- 新增白野猪/赤月的实际恢复进度提示。真实浏览器先复现满血首领存在恢复状态但labels=0，原因是绘制被“精英或已受伤”条件挡住；把真实cue纳入绘制条件后，相同原图/坐标/时钟满血场景labels=1。截图counter-cue-{whiteBoar,redMoon}-{red,green}-390已查看。最早边界夹具人物被顶栏遮住，不作最终证据；最终场景选择源地图真实无遮挡站位，无改树/墙条带。
- 两场恢复提示的320px精简/灰度/65%亮度截图已查看；显示切换未改变战斗状态，无横溢出。实际走到staggerUntil后cue=null、labels=0，不留残影。
- 220敌人、8远程、6项8级技能的三职业动态夹具，音效实际解锁并播放。观察到普通受伤条堆墙后，新增仅幸存者的普通条预算：全效果24、精简12；优先屏内近敌，并用轻微保留权重防止小幅排序抖动。满血/死亡/精英/Boss不消耗普通条名额；精英、Boss、真实状态/侦测信息仍按原优先级绘制。选项改名“精简法术与普通血条”。
- 4项显示选择测试覆盖220实体、重要敌人、屏外与保留/替换，不改输入数组。三职业真实渲染计数全模式24/精简12，显示切换前后时钟、玩家、敌人、宝宝、技能、效果、投射物及伤害记录相同。前后与最终全/低效果六张截图已查看；不是承诺极端8精英的名称互不重叠。
- 最终180帧/职业动态样本在本任务其他测试/构建任务结束后运行，三者原始帧间隔p99约18.7ms；分别实际播放11/30/19个音效，解码缓存15323960/16631732/16697280字节，均≤16MiB。图集RGBA估算148381696/176652288/199622656字节，不含全部渲染目标/浏览器内存。不是手机GPU、60fps认证或物理听感。早期与单测并行的报告另存peak-bars-under-tests，不混作无并行作业样本。
- 旧模式32受伤怪物实际绘制计数仍32，金币/经验0，未套用新预算。其截图测试工具覆盖战场，不把它当作完整旧画面检查；新模式的完整人物/武器/源地面/环境/危险范围使用上述动态截图验收。
- 键盘补验：Ego按键与系统层d均未记录到可识别的KeyD；无过滤采样后，可信CDP ArrowRight送达BODY并使x1104→1162.0833，KeyA亦可信送达，KeyD的多种分发参数仍无页面事件。没有据此修改游戏按键逻辑或冒称物理D键通过，记录keyboard-delivery、native-keyboard、unfiltered-keyboard、printable-keyboard-variants等结果。
- 最新124文件/1316测试、素材/音频检查与类型/生产构建通过，已有包体提示保留。Ego116已完成并关闭，自建5186停止；用户的其他空间/页面保留，8个游戏键与显示/声音设置精确恢复。源码冻结后的完整矩阵、弱势构筑、独立环境声、安卓/设备性能/听感与真人反馈继续。

证据：alpha52-warrior-default-browser、counter-cue-green、peak-bars-browser、legacy-bars-browser、bars-ui-restore等JSON；所有场景与范围按文件注记，明确区分正常开局、测试夹具、模拟与硬件。


### 2026-11-18 骷髅单体伤害候选（未发布）

- 反击窗口/血条基线565b8d1三策略162局及石阁18局完成，无异常、3177次恢复；详见DIRECTOR-REVIEW本节，早于本次骷髅数值。
- 五项实际Game回归覆盖经典9/新版13（SC=0、目标防御0、1级）的单次物理命中、另一目标不受伤、攻击CD保持0.88秒、旧宝宝存档恢复及不回血、神兽在两模式仍13/1.28秒。先修正夹具的非法999秒技能CD及恢复后需手动继续，随后旧伤害正确2失败/3通过，新伤害5通过；相关召唤/成长/受击窗口共35测试通过。红绿日志alpha52-skeleton-strike-{red,green}.log。
- 最新125文件/1321测试、原版素材检查与类型/生产构建通过，现有体积警告仍在；没有改变原图片/音频。日志alpha52-skeleton-final-{tests,assets,build}.log。
- Ego117在390px石墓1级/白日门4级/比奇8级真实召唤与命中，数量1/2/3，每只分别13/14/18；SC=0、固定零防目标、手动步进的夹具，非自然成长或真人胜率。三张截图均查看，原版人物/装备、骷髅挥刀、动作阴影、地面和树冠条带保持。
- 方向键右移1104→1147，CDP触摸右移1147→1190、真实摇杆显示，松手向量0；390px无横溢。第一轮夹具未等待新局渲染清键且误查不存在的.survivor-joystick，修正为等待实际新局帧及.survivor-touch-field[data-dragging]后通过，未改产品输入。不能用这一桌面浏览器结果关闭安卓或D键缺口。
- 普通20:01存档保留；8个游戏存储键测试前后逐字相等，无需改写恢复。Ego117与临时5186服务已关闭。证据alpha52-skeleton-strike-browser.json、alpha52-skeleton-strike-input.json及同前缀截图/日志。

- 后续fbf670b干净冻结：三策略162、严格非神兽24、石阁道士6、事件36和新种子事件对照36，共264局/4755次恢复/0异常。264包含不同策略，不是264个真人完整通关。源码哈希、各报告局数/恢复/文件哈希和命令见DIRECTOR-REVIEW末节。战士/法师108行与前版本逐项一致，严格24行与独立探针逐项一致；不重跑已通过且未改变的图片/音频内容。
- 线上只读检查：xiaosang.cc/mafa-survivor/返回200，HTML缓存public,max-age=0,must-revalidate；version.json仍alpha.51/db760ca509b90b35f63f91f24ee2e0851d4d15ea/original。没有通过发布替换生产版本，不能说手机拿到了本地候选。
- 设备可用性只读核查：本机未发现adb命令；Remote Desktop Commander仅返回一台离线Mac，无在线安卓目标。因此实体安卓拖动、长局GPU/存储及扬声器/耳机/单声道仍未验收；没有把桌面CDP或设备清单当真机通过。D键当前浏览器送达问题也未关闭。


### 2026-11-18 D键：页面外部输入拦截隔离（源码未改，未发布）

在Ego118复现既有D未送达，按同一浏览器、相同CDP参数比较三种上下文。捕获窗口keydown/keyup、目标元素与isTrusted；没有改写浏览器配置、停用扩展或把合成事件当原生输入。

|上下文|正文A / D / →|输入框A / D / →|应用脚本|
|---|---|---|---|
|about:blank临时HTML|全送达|全送达|无游戏/Vite|
|5186同域临时HTML|A/→送达，D无事件|全送达|仅Vite HMR，无游戏|
|5187纯静态HTML|A/→送达，D无事件|全送达|无外部脚本，仅内联采集器；favicon404|

这条命令启动纯静态复现：`python3 -m http.server 5187 --bind 127.0.0.1 --directory .artifacts`，访问临时alpha52-input-isolation.html，以Input.dispatchKeyEvent发送keyDown/keyUp，key=d/code=KeyD/windowsVirtualKeyCode=68；A用65、右箭头用39。静态页的网络资源只有favicon.ico，document.scripts只有一个内联采集器。页面正文D缺事件因此并非只在游戏或Phaser/Vite中发生；具体浏览器功能/扩展仍未确证，不给未知扩展定责。

另以同域iframe中的实际游戏复验：source布局比奇、战士、test模式禁止生成、原速度，等待新局清键完成后发送相同trusted按键并步进0.2秒。A使x1104→1063、右箭头1104→1145；D无窗口事件、input=0、x1104。iframe没有消除该环境问题；不把它算D通过，不通过隐藏输入框或改全局浏览器配置绕过。两张原版游戏/纯静态截图均已查看，人物/地面/树冠与底栏完整；iframe外的白边为诊断宿主页，不是游戏底部黑区回归。

证据alpha52-input-isolation-{blank,local,static,frame}.json、同名前缀日志及static/frame.png。8个游戏存储键逐字未变；Ego118、Vite5186会话53509和纯静态5187会话38312已退出。临时HTML只在忽略的.artifacts目录，未进入产品/发布产物。无功能源码、素材、音频或生产变更，既有1321测试及fbf670b冻结回归的规则哈希保持。

结论范围：游戏内部不是D未送达的唯一原因；本机HTTP页面外部拦截已复现，具体实现未知。D的完整原生验收继续保留，方向键是已验证的替代操作。安卓触控与D问题不同，不能用该键盘诊断关闭安卓缺口。手机型号/实际URL/当前摇杆表现已再次集中询问，等待真实设备信息。


### alpha.52 桌面输入与烈火定档

独立 Chrome 临时配置启用原版素材。浏览器协议发送可信 KeyD，战士在比奇从 x=1104 右移至 x=1165.5，收到可信 keyup 后方向归零。检查了 1280px 截图中的树冠轮廓、原版地面和半透明底栏。Ego 环境另外留有静态页复现证据。独立 Chrome 进程和临时配置已关闭。烈火距离两组对照详见 DIRECTOR-REVIEW，发布规则沿用 264 局冻结矩阵。
