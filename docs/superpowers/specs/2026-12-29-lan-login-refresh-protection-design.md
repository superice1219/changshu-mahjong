# 常熟麻将 3D：访问码登录、局域网联机与误刷新保护设计文档

## 1. 背景与目标（Intent & Why）

本项目目前为纯前端单机 3D 麻将（1 名真人对战 3 名四档难度 AI）。用户希望面向约 10–20 人的熟人小圈子增加三项核心能力：
1. **前置登录与访问码门禁**：通过访问码控制进入权限，并用便捷的身份标识（手机号或微信号 + 昵称）稳定区分每位玩家，为后续战绩统计打好数据基础。
2. **局域网联机**：同一 Wi-Fi / 局域网下的熟人可以建房、加入同桌对局（1–4 名真人，空位自动补 AI）；当通过公网静态页面（或非局域网环境）访问时，凭访问码仍可登录，但**仅限单机对战 AI**。
3. **误刷新保护**：无论单机还是局域网联机，误触发浏览器刷新后都不会退出当前牌局，能够直接回到原座位继续打。

### 目标（Goals）
- 进入牌桌前先完成访问码 + 身份登录（手机号或微信号 + 昵称），记住登录状态避免反复输入。
- 新增轻量本地 Node 局域网联机服务（HTTP + WebSocket），复用现有 `src/core/engine.ts` 与四档 AI，一条命令 `npm run lan` 启动并打印局域网访问地址。
- 严格区分局域网与公网访问：仅局域网私网 IP 允许创建/加入联机房间；公网静态部署或非局域网访问自动降级为「访问码登录 + 单机 AI 对战」。
- 服务端将玩家档案与每局战绩持久化到本地 JSON（`data/players.json`、`data/records.json`），结构清晰，方便后续做战绩榜。
- 单机与联机均具备双重误刷新保护：`beforeunload` 离开提醒 + 刷新后自动无损恢复原牌局/原座位。

### 非目标（Non-Goals）
- 本阶段不接入需要企业资质的真实短信通道（SMS）或微信开放平台 OAuth（预留扩展接口）。
- 本阶段不做公网跨网联机、NAT 穿透或云端数据库同步。
- 本阶段不做完整的历史战绩大盘页面（仅在后端落盘完整战绩数据，并在顶部显示当前玩家身份与基础胜场）。

### 反目标（Anti-Goals）
- 严禁在联机协议中向客户端下发其他玩家的暗牌（只下发个人视角的 `PlayerObservation`）。
- 严禁因为玩家手机切后台或误刷新立即踢出房间或判负。
- 严禁把 ELO 隐藏扶助开关暴露到 UI 界面（保持现有约定）。

---

## 2. 备选方案对比（Approaches）

| 方案 | 说明 | 权衡与结论 |
| :--- | :--- | :--- |
| **方案 A（采用）：内置轻量 Node 局域网服务（HTTP + `ws` + 本地 JSON）+ 纯静态单机降级** | 本地运行 `npm run lan` 托管前端并提供 WebSocket 联机、访问码校验、局域网 IP 校验与战绩落盘；纯静态部署自动退回本地访问码 + 单机 AI + 本地误刷新恢复。 | **最契合**：零第三方依赖、局域网毫秒级延迟、房主刷新不炸房、复用同一套 `src/core` 引擎、天然防偷牌。 |
| 方案 B（放弃）：纯浏览器 WebRTC（P2P）直连 | 房主手机兼任主机，不写服务端。 | 房主误刷新或切后台会直接炸房，违背「误刷新不退局」核心需求，且无法集中存战绩。 |
| 方案 C（放弃）：本地 Node + 云端数据库（Supabase 等） | 联机走本地，数据存云端。 | 需要额外注册配置外部云服务，对当前纯熟人小圈子场景过重。 |

---

## 3. 系统架构与核心设计

### 3.1 前置登录、Cookie 凭证与 AppData 持久化
- **本地 AppData 存储目录**：
  - 服务端数据统一保存在系统 AppData 目录：Windows 为 `%APPDATA%\ChangshuMahjong\`（macOS/Linux 为 `~/.changshu-mahjong/`，测试环境支持 `CSMJ_DATA_DIR` 环境变量覆盖），与项目代码完全隔离，更新代码或提交 Git 不会丢失/泄露数据。
  - 目录内包含：`lan-config.json`（访问码与端口，默认 `accessCode: "CSMJ888"`，`port: 3000`）、`players.json`（玩家账号、加盐密码哈希、昵称、累计胜负分）、`records.json`（每局完整战绩明细）。
- **前置登录表单**（进入牌桌前全屏遮罩 `login-modal`）：
  - **访问码**：校验通过后随登录态保存，后续自动免填。
  - **身份方式**：支持切换 **手机号** 或 **微信号** 作为账号标识，搭配 **昵称** + **密码**（4~20 位）。
  - **自动注册 / 密码登录合一**：首次使用该手机号或微信号时自动注册并保存昵称与密码哈希；后续再次登录时校验密码并恢复原身份与战绩（支持登录时顺带更新昵称）。
  - **公网静态版降级**：在纯公网静态页面（无局域网服务端）访问时，同样启用访问码 + 手机号/微信号 + 昵称 + 密码登录，账号信息保存在浏览器本地存储中，供单机 AI 对战与身份区分使用。
- **本地 Cookie 记住身份**：
  - 登录成功后写入浏览器 Cookie（`csmj_session`，30 天有效期，`SameSite=Lax`），记录当前玩家身份凭证与所在联机房间信息；下次打开或刷新页面自动免登。
  - 顶部栏显示当前玩家昵称、登录方式标识与「切换账号 / 退出登录」按钮（退出时清除 Cookie）。

### 3.2 局域网检测与双模式自动切换
- 前端启动时调用 `GET /api/bootstrap`（短超时探测）：
  - **命中局域网服务且 `lanAllowed: true`**：解锁「局域网联机（创建房间 / 加入房间）」与「单机对战 AI」双模式。
  - **纯静态公网部署（接口不可达）或服务端判定非局域网 IP（`lanAllowed: false`）**：正常允许访问码登录，但联机入口置灰并提示「局域网联机仅限同一局域网内使用，当前可使用单机 AI 对战」。
- **服务端局域网 IP 判定**（`server/net-utils.ts`）：仅允许 `127.0.0.1`、`::1`、`10.0.0.0/8`、`172.16.0.0/12`、`192.168.0.0/16`（含 `::ffff:` IPv4 映射地址）建立联机房间和 WebSocket 房间操作。

### 3.3 局域网联机房间与权威牌局（`server/`）
- **目录结构**：
  - `server/index.ts`：HTTP 静态资源托管（`dist/`）+ REST API（`/api/bootstrap`、`/api/login`、`/api/me`）+ WebSocket 服务（`/ws`），启动时自动列出本机所有局域网 IPv4 访问地址和当前访问码。
  - `server/net-utils.ts`：局域网 IP 识别与本机 LAN IP 获取。
  - `server/store.ts`：本地 AppData JSON 存储（`%APPDATA%\ChangshuMahjong\players.json` 存玩家档案与加盐密码哈希及累计胜负分、`records.json` 存每局结算明细、`lan-config.json` 存访问码与端口）。
  - `server/room-manager.ts`：房间生命周期、座位管理、权威 `GameEngine` + `MatchProgress` 驱动、AI 补位定时出牌、断线重连恢复。
  - `src/shared/protocol.ts`：前后端共享的 WebSocket 消息类型与 DTO。
- **房间流程**：
  1. 房主点击「创建局域网房间」：选择 AI 难度（用于补位）、将数、吃牌/正花/起胡花数/封顶等规则，生成 4 位数字房间号（如 `4829`），房主自动入座 0 号位。
  2. 其他局域网玩家输入 4 位房间号加入，自动分配空位（1/2/3 号位）；大厅实时显示 4 个座位的真人昵称、在线状态与房主标识。
  3. 房主随时点击「开始对局」：已有真人的座位由真人操控，其余空位自动由服务端 `createAiAgent(difficulty)` 接管。
  4. 对局中，服务端对每个真人只推送其专属 `engine.getObservation(seatId)`、`legalActions`、全场座位昵称/在线状态、积分、将数进度及特效事件（吃/碰/杠/胡/补花）；结算时推送完整 `GameState` 亮牌并落盘一条战绩记录；下一局由房主（或任意在线真人）点「再来一局」继续。

### 3.4 3D 牌桌视角旋转（`src/web/seat-view.ts`）
- 现有 `MahjongTableScene` 固定将 `seat 0` 渲染在屏幕下方（本地玩家视角）。
- 新增纯函数工具 `rotateObservationForLocalSeat(obs, mySeat)` 与 `rotateGameStateForLocalSeat(state, mySeat)`，将服务端绝对座位号 `absSeat` 映射为本地相对座位 `(absSeat - mySeat + 4) % 4`。
- 玩家操作回传服务端时自动转换回绝对座位号；这样无需改动 Three.js 牌桌几何与交互代码，4 名真人各自都在屏幕下方看到自己的手牌，上家在左、下家在右、对家在上方。

### 3.5 误刷新保护（单机 + 联机）
1. **离开前二次确认**：对局进行中时注册 `window.beforeunload`，误按 F5 / 下拉刷新 / 关标签页时弹出浏览器确认提示。
2. **单机无损续局**（`src/web/session-storage.ts`）：
   - 每次摸牌、出牌、吃碰杠、开新局、结算后，将 `{ playerId, settings, engineState: engine.getState(), matchProgressSnapshot, sessionScores, noWinStreaks, savedAt }` 写入 `localStorage`。
   - 页面刷新重新加载且登录态有效时，检测到未结束的单机快照，自动通过 `GameEngine.fromState()` 与 `MatchProgress.fromSnapshot()` 秒级恢复原牌桌，不弹出新局设置窗。
   - 点击「开始新局」或整场将数打完主动退出时清理旧快照。
3. **联机自动重连回座**：
   - 加入或创建房间后，将 `{ roomId, playerId }` 同步写入本地 Cookie（`csmj_lan_room`）与 `localStorage`。
   - 页面刷新后自动读取 Cookie 凭证重建 WebSocket 并发送 `REJOIN_ROOM`；服务端校验 `token` 与房间座位，立刻将该玩家状态从「重连中」恢复为「在线」，并下发完整 `ROOM_STATE` + 当前 `GAME_SNAPSHOT`，无缝回到原牌局。

---

## 4. 验证计划
- 单元测试：
  - `tests/seat-view.test.ts`：验证 4 个绝对座位旋转到本地视角（手牌、副露、弃牌、庄家、当前行动方、喂牌矩阵）完全一致。
  - `tests/match-progress.test.ts`：补充 `toSnapshot()` / `fromSnapshot()` 序列化与恢复测试。
  - `tests/lan-server.test.ts`：验证访问码校验、手机号/微信登录与同一身份复用、局域网 IP 过滤、建房/加房/AI 补位、完整打牌动作同步、断线刷新重连不丢座位、战绩写入 `records.json`。
- 端到端与构建验证：
  - `npm run typecheck`、`npm test`、`npm run build` 全部通过；
  - 启动 `npm run lan`，在本地验证登录门禁、单机误刷新恢复、以及双标签页局域网联机 + 误刷新自动回座。
