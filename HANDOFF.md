# 常熟麻将项目进度与交接说明（供新会话读取）

## 项目整体架构（四阶段规划）
1. **阶段一（已完成）**：`src/core/` 纯 TypeScript 常熟麻将规则引擎（零 DOM/Node 依赖，全 JSON 可序列化）+ 统一 `IAgent` 接口。
   - 规则含：144 张牌（白板 4 张 + 春夏秋冬梅兰竹菊共 12 花，白板不可作手牌自动亮出补花）、连续补花、吃（仅上家）/碰（三家皆可）/明杠/暗杠/补杠、无漏胡限制（`enableMissedHu: false`）、一炮多响、**无七对（仅标准胡型与对对胡）**、**两花自摸三花冲（门清无花既可自摸也可接冲；吃碰后两花仅自摸、满三花可冲）**、**吃碰无花摸花补牌成胡算杠上开花**、**字牌（东南西北中发）算花：碰 1 花、手中暗刻 2 花、明/补杠 3 花、暗杠 4 花**、正花加倍、四花齐、独听（嵌张/边张/单吊）、天胡/地胡、封顶花数、**无承包规则（`chengBaoThreshold: 0`）**与抢杠包赔三家。
2. **阶段二（已完成）**：`src/ai/` 启发式规则 AI（`RuleBasedAgent`：Base-5 缓存高速向听数 + 进张数 + 牌型倾向 + 起胡门槛意识 + 防承包预警）+ `GameLogger` JSONL 日志管道。
3. **阶段三（已完成）**：`src/web/` Vite + TypeScript + Three.js 3D 江南青瓷/红木牌桌（~40° 斜俯视、无人物建模、手牌仰角双击/上滑出牌、新摸牌单列最右、听牌绿点与悬浮预判、彩绘花牌、补花粒子、承包红弧预警、连庄坐庄、Web Audio 合成音效）。
4. **阶段四（代码已写入，待在新工作区运行验证与生成数据）**：
   - `src/ai/features.ts`：495 维座位无关特征编码 + 106 维离散动作空间与合法掩码（纯 ES2022）。
   - `src/ai/onnx-agent.ts`：异步 ONNX 推理 `IAgent`（无模型时自动无缝回退 `RuleBasedAgent`）。
   - `src/web/onnx-loader.ts` & `src/web/game-controller.ts` & `index.html`：集成 `onnxruntime-web` 本地离线推理，规则弹窗支持「规则 AI / 神经网络 AI」一键切换。
   - `scripts/generate-dataset.ts`：高速自博弈二进制数据集生成器（`ml/data/dataset.bin` + `.meta.json`）。
   - `ml/train_changshu_ai.py` + `ml/Changshu_Mahjong_Colab_Pro.ipynb` + `ml/README.md`：Google Colab Pro GPU 训练 Policy + Value 残差网络并导出 `changshu_ai.onnx`。
   - `tests/onnx-pipeline.test.ts`：特征编码、动作掩码与 ONNX Agent 单元测试。

## 下一步待办（请直接执行）
1. 运行 `npm install` 安装新增的 `onnxruntime-web` 与 `tsx`。
2. 运行 `npm run typecheck`、`npm run build` 和 `npm test` 验证全部类型、打包和单测通过（如有报错直接修复）。
3. 运行 `npm run gen:data -- --games=5000 --out=ml/data/dataset.bin` 生成 5000 局高质量自博弈训练数据集。
4. 协助用户使用 Google Colab Pro（T4 / L4 / A100）跑通 `ml/Changshu_Mahjong_Colab_Pro.ipynb` 训练并导出 `changshu_ai.onnx`，放到 `public/models/changshu_ai.onnx` 后在 3D 牌桌实测本地推理。
