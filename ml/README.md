# 常熟麻将 AI 训练与 ONNX 部署指南（Google Colab Pro）

本目录提供完整的 **本地数据生成 → Google Colab Pro GPU 训练 → 浏览器/手机端 `onnxruntime-web` 离线推理** 闭环。

## 第 1 步：本地生成高质量对局训练数据

在项目根目录先安装依赖并生成对局数据（默认 3000 局，约 15 万条决策样本，~90 MB；推荐 Colab Pro 跑 5000–10000 局）：

```bash
npm install
npm run gen:data -- --games=5000 --out=ml/data/dataset.bin
```

生成文件：
- `ml/data/dataset.bin`（紧凑二进制格式，每条样本仅 606 字节：495 维特征 + 106 维合法动作掩码 + 动作标签 + 终局得分）
- `ml/data/dataset.meta.json`

## 第 2 步：用 Google Colab Pro 算力训练并导出 `.onnx`

1. 将 `ml/data/dataset.bin`、`ml/data/dataset.meta.json` 和 `ml/train_changshu_ai.py` 上传至 Google Drive 的 `MyDrive/changshu_mahjong/`。
2. 用 Google Colab 打开 `ml/Changshu_Mahjong_Colab_Pro.ipynb`。
3. 顶部菜单选择 **运行时 → 更改运行时类型 → GPU（T4 / L4 / A100）**，依次运行全部单元格（L4 上 25 轮训练约 1–2 分钟）。
4. 下载导出的 `changshu_ai.onnx`（约 5–6 MB）。

## 第 3 步：放入前端即刻离线推理

将下载的 `changshu_ai.onnx` 放到项目目录：

```text
public/models/changshu_ai.onnx
```

启动 `npm run dev` 后，在右上角 **「规则 / 新局」** 弹窗中将 AI 模式切换为 **「神经网络 AI（ONNX 本地推理）」** 即可体验。若尚未放入模型文件，系统会自动提示并无缝回退到 `RuleBasedAgent`，不会报错。
