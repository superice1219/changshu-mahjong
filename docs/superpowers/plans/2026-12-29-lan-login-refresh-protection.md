# 常熟麻将 3D：访问码登录、局域网联机与误刷新保护实施计划

**Goal:** 为常熟麻将 3D 实现前置访问码 + 手机号/微信号 + 昵称密码登录（Cookie 记身份、服务端数据全存 AppData）、严格限局域网的 Node HTTP+WebSocket 联机系统（公网自动降级单机 AI），以及单机/联机双重误刷新保护。

**Architecture:** 服务端 `server/` 复用 `src/core/engine.ts` 与 `src/ai/difficulty.ts`，以本地 `%APPDATA%\ChangshuMahjong\` 持久化 `lan-config.json`、`players.json`、`records.json`；前端通过 `src/web/seat-view.ts` 将任意绝对座位旋转至本地下方视角，复用 `MahjongTableScene` 渲染，并用 Cookie (`csmj_session`) + `localStorage` 实现单机与联机误刷新无损恢复。

**Tech Stack:** TypeScript 5.8, Vite 6, Three.js, Node HTTP + `ws`, Vitest 3.

**Spec:** `docs/superpowers/specs/2026-12-29-lan-login-refresh-protection-design.md`

---

### Task 1: 共享协议、视角旋转与 MatchProgress 序列化
- `src/shared/protocol.ts`：定义 `AuthType`、`PlayerProfile`、`RoomRules`、`RoomSeatInfo`、`RoomLobbyState`、`GameSnapshotPayload`、C2S / S2C 消息类型及默认访问码 `DEFAULT_ACCESS_CODE = 'CSMJ888'`。
- `src/web/seat-view.ts`：实现 `rotateObservationForLocalSeat`、`rotateGameStateForLocalSeat`、`toLocalSeat`、`toAbsoluteSeat`。
- `src/web/match-progress.ts`：新增 `MatchProgress.fromSnapshot(snapshot)` 与 `initialDealerId` 序列化支持。
- `tests/seat-view.test.ts` & `tests/match-progress.test.ts`：单元测试全通过。

### Task 2: 本地 AppData 持久化存储、鉴权与局域网 IP 校验
- `server/net-utils.ts`：实现 `isLanAddress(ip)`、`getRequestClientIp(req)`、`getLocalLanIpv4List()`。
- `server/store.ts`：实现 `AppDataStore`（默认 Windows `%APPDATA%\ChangshuMahjong\`，支持 `CSMJ_DATA_DIR` 覆盖），读写 `lan-config.json`、`players.json`（加盐 SHA-256 密码哈希 + 累计战绩）、`records.json`（每局完整记录），提供 `loginOrRegister`、`verifyToken`、`recordMatchHand`。

### Task 3: 局域网房间管理与 HTTP+WebSocket 服务端
- `server/room-manager.ts`：实现建房（4 位房间号）、加房、断线重连回座（`REJOIN_ROOM`）、AI 自动补位、权威 `GameEngine` + `MatchProgress` 循环、按座位下发 `PlayerObservation`、`legalActions`、特效事件与结算亮牌、落盘战绩。
- `server/index.ts`：创建 HTTP + WebSocket 服务器（`createLanServer` 供测试与 CLI 共用），托管 `dist/` 静态文件，暴露 `/api/bootstrap`、`/api/login`、`/api/me`、`/ws`，严格按 `isLanAddress` 限制联机权限；`package.json` 增加 `"lan": "tsx server/index.ts"` 脚本。
- `tests/lan-server.test.ts`：覆盖访问码校验、手机号/微信密码登录与错误密码拦截、公网 IP 拒绝建房、2 人联机 + 2 AI 完整出牌同步、断线刷新重连不丢座位、AppData 战绩写入。

### Task 4: 前端 Cookie 登录、联机大厅、公网单机降级与误刷新保护
- `src/web/session-storage.ts`：实现 Cookie 读写（`csmj_session`、`csmj_lan_room`）、公网静态降级本地账号存储、单机牌局完整快照读写与清理。
- `src/web/lan-client.ts`：封装 `/api/bootstrap`、`/api/login`、`/api/me` 与 WebSocket 自动重连/房间消息收发。
- `index.html` & `src/web/style.css`：新增前置登录遮罩（访问码 + 手机号/微信号 + 昵称 + 密码）、顶部玩家身份胶囊与切换账号按钮、局域网联机大厅弹窗（建房/房间号加入/4 座位实时状态/开始对局）。
- `src/web/game-controller.ts`：整合登录门禁、单机/联机双模式调度、视角旋转渲染、联机动作发送、`beforeunload` 离开拦截、单机刷新秒级复原与联机刷新自动重连回座。

### Task 5: 端到端验证与构建检查
- 运行 `npm run typecheck`、`npm test`、`npm run build`，全部 0 错误通过。
- 实测启动 `npm run lan`，验证 AppData 目录自动创建与局域网服务响应正常。
