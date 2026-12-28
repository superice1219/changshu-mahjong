"""
Changshu Mahjong Neural Network Trainer & ONNX Exporter (PyTorch)
Designed for Google Colab Pro GPUs (T4 / L4 / A100) or local CUDA/MPS/CPU.

Architecture:
  - Policy + Value dual-head Residual MLP (lightweight & fast for onnxruntime-web)
  - Legal-action masked Cross-Entropy Policy Loss + Advantage/Score-weighted BC
  - SmoothL1 Value Loss on normalized final_score
  - Exports `changshu_ai.onnx` (opset 17) ready for `public/models/changshu_ai.onnx`
"""

import argparse
import json
import math
import os
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader, Dataset


class ResidualBlock(nn.Module):
    def __init__(self, hidden_dim: int, dropout: float = 0.1):
        super().__init__()
        self.norm1 = nn.LayerNorm(hidden_dim)
        self.fc1 = nn.Linear(hidden_dim, hidden_dim)
        self.norm2 = nn.LayerNorm(hidden_dim)
        self.fc2 = nn.Linear(hidden_dim, hidden_dim)
        self.dropout = nn.Dropout(dropout)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        h = self.fc1(F.silu(self.norm1(x)))
        h = self.dropout(h)
        h = self.fc2(F.silu(self.norm2(h)))
        return x + h


class ChangshuPolicyValueNet(nn.Module):
    def __init__(
        self,
        feature_dim: int = 495,
        action_space: int = 106,
        hidden_dim: int = 512,
        num_blocks: int = 4,
        dropout: float = 0.1,
    ):
        super().__init__()
        self.input_proj = nn.Sequential(
            nn.Linear(feature_dim, hidden_dim),
            nn.LayerNorm(hidden_dim),
            nn.SiLU(),
        )
        self.blocks = nn.ModuleList(
            [ResidualBlock(hidden_dim, dropout=dropout) for _ in range(num_blocks)]
        )
        self.final_norm = nn.LayerNorm(hidden_dim)
        self.policy_head = nn.Linear(hidden_dim, action_space)
        self.value_head = nn.Sequential(
            nn.Linear(hidden_dim, 128),
            nn.SiLU(),
            nn.Linear(128, 1),
        )

    def forward(self, features: torch.Tensor, legal_mask: torch.Tensor):
        h = self.input_proj(features)
        for block in self.blocks:
            h = block(h)
        h = self.final_norm(h)
        raw_logits = self.policy_head(h)
        # Mask illegal actions to -1e9 so argmax/softmax never selects an illegal move
        masked_logits = raw_logits + (1.0 - legal_mask) * (-1e9)
        value = self.value_head(h)
        return masked_logits, value


class BinaryMahjongDataset(Dataset):
    """Zero-copy numpy memmap reader for scripts/generate-dataset.ts binary files."""

    def __init__(self, bin_path: str, meta: dict, indices: np.ndarray):
        self.feature_dim = int(meta["feature_dim"])
        self.action_space = int(meta["action_space_size"])
        self.indices = indices

        dtype = np.dtype(
            [
                ("features", np.uint8, (self.feature_dim,)),
                ("legal_mask", np.uint8, (self.action_space,)),
                ("action_idx", np.uint8),
                ("final_score", "<f4"),
            ]
        )
        self.mmap = np.memmap(bin_path, dtype=dtype, mode="r", shape=(int(meta["num_samples"]),))

    def __len__(self) -> int:
        return len(self.indices)

    def __getitem__(self, idx: int):
        rec = self.mmap[self.indices[idx]]
        features = torch.from_numpy(rec["features"].astype(np.float32) / 255.0)
        legal_mask = torch.from_numpy(rec["legal_mask"].astype(np.float32))
        action = torch.tensor(int(rec["action_idx"]), dtype=torch.long)
        score = torch.tensor(float(rec["final_score"]), dtype=torch.float32)
        return features, legal_mask, action, score


def export_onnx(
    model: nn.Module,
    feature_dim: int,
    action_space: int,
    out_path: str,
) -> None:
    model.eval()
    cpu_model = model.to("cpu")
    dummy_features = torch.zeros(1, feature_dim, dtype=torch.float32)
    dummy_mask = torch.ones(1, action_space, dtype=torch.float32)

    os.makedirs(os.path.dirname(out_path) or ".", exist_ok=True)
    torch.onnx.export(
        cpu_model,
        (dummy_features, dummy_mask),
        out_path,
        opset_version=17,
        input_names=["features", "legal_mask"],
        output_names=["policy_logits", "value"],
        dynamic_axes={
            "features": {0: "batch"},
            "legal_mask": {0: "batch"},
            "policy_logits": {0: "batch"},
            "value": {0: "batch"},
        },
    )
    size_mb = os.path.getsize(out_path) / (1024 * 1024)
    print(f"[ONNX] Exported {out_path} ({size_mb:.2f} MB)")

    try:
        import onnxruntime as ort

        sess = ort.InferenceSession(out_path, providers=["CPUExecutionProvider"])
        t0 = time.perf_counter()
        outs = sess.run(
            None,
            {
                "features": dummy_features.numpy(),
                "legal_mask": dummy_mask.numpy(),
            },
        )
        dt_ms = (time.perf_counter() - t0) * 1000
        print(
            f"[ONNX] Verified with onnxruntime! policy={outs[0].shape}, value={outs[1].shape}, cpu_latency={dt_ms:.2f}ms"
        )
    except ImportError:
        print("[ONNX] onnxruntime not installed; skipped runtime verification.")


def train(args: argparse.Namespace) -> None:
    bin_path = Path(args.data)
    meta_path = Path(args.meta) if args.meta else bin_path.with_suffix(".meta.json")
    with open(meta_path, "r", encoding="utf-8") as f:
        meta = json.load(f)

    feature_dim = int(meta["feature_dim"])
    action_space = int(meta["action_space_size"])
    num_samples = int(meta["num_samples"])

    device = torch.device(
        "cuda" if torch.cuda.is_available() else "mps" if torch.backends.mps.is_available() else "cpu"
    )
    print(f"[Train] Device={device} | Samples={num_samples:,} | FeatureDim={feature_dim} | Actions={action_space}")

    rng = np.random.default_rng(args.seed)
    perm = rng.permutation(num_samples)
    val_size = max(1, int(num_samples * args.val_ratio))
    val_idx = perm[:val_size]
    train_idx = perm[val_size:]

    train_ds = BinaryMahjongDataset(str(bin_path), meta, train_idx)
    val_ds = BinaryMahjongDataset(str(bin_path), meta, val_idx)

    train_loader = DataLoader(
        train_ds,
        batch_size=args.batch_size,
        shuffle=True,
        num_workers=args.workers,
        pin_memory=(device.type == "cuda"),
    )
    val_loader = DataLoader(
        val_ds,
        batch_size=args.batch_size,
        shuffle=False,
        num_workers=args.workers,
        pin_memory=(device.type == "cuda"),
    )

    model = ChangshuPolicyValueNet(
        feature_dim=feature_dim,
        action_space=action_space,
        hidden_dim=args.hidden_dim,
        num_blocks=args.blocks,
        dropout=args.dropout,
    ).to(device)

    if args.init_from:
        ckpt = torch.load(args.init_from, map_location=device, weights_only=False)
        state = ckpt["model_state"] if isinstance(ckpt, dict) and "model_state" in ckpt else ckpt
        model.load_state_dict(state)
        print(f"[FineTune] Loaded pretrained weights from {args.init_from}")

    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=args.weight_decay)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=args.epochs)
    use_amp = device.type == "cuda"
    scaler = torch.amp.GradScaler("cuda", enabled=use_amp)

    best_val_acc = 0.0
    best_state = None

    def evaluate_val():
        model.eval()
        val_correct = 0
        val_total = 0
        val_loss_sum = 0.0
        with torch.no_grad():
            for features, legal_mask, actions, scores in val_loader:
                features = features.to(device, non_blocking=True)
                legal_mask = legal_mask.to(device, non_blocking=True)
                actions = actions.to(device, non_blocking=True)
                scores = scores.to(device, non_blocking=True)

                logits, value = model(features, legal_mask)
                loss = F.cross_entropy(logits, actions) + 0.25 * F.smooth_l1_loss(
                    value.squeeze(-1), scores / 10.0
                )
                bs = actions.size(0)
                val_loss_sum += loss.item() * bs
                val_correct += (logits.argmax(dim=-1) == actions).sum().item()
                val_total += bs
        return val_loss_sum / max(1, val_total), 100.0 * val_correct / max(1, val_total)

    if args.init_from:
        base_loss, base_acc = evaluate_val()
        print(f"Epoch 00/{args.epochs} (pretrained baseline) | val_loss={base_loss:.4f} acc={base_acc:.2f}%")
        best_val_acc = base_acc
        best_state = {k: v.detach().cpu().clone() for k, v in model.state_dict().items()}

    for epoch in range(1, args.epochs + 1):
        t0 = time.time()
        model.train()
        train_loss_sum = 0.0
        train_correct = 0
        train_total = 0

        for features, legal_mask, actions, scores in train_loader:
            features = features.to(device, non_blocking=True)
            legal_mask = legal_mask.to(device, non_blocking=True)
            actions = actions.to(device, non_blocking=True)
            scores = scores.to(device, non_blocking=True)

            optimizer.zero_grad(set_to_none=True)

            with torch.amp.autocast("cuda", enabled=use_amp):
                logits, value = model(features, legal_mask)
                per_sample_ce = F.cross_entropy(logits, actions, reduction="none")

                # Score-weighted behavioral cloning: gently emphasize positive-outcome decisions
                if args.score_weight > 0:
                    weights = torch.clamp(1.0 + args.score_weight * torch.tanh(scores / 10.0), 0.5, 1.5)
                    policy_loss = (per_sample_ce * weights).mean()
                else:
                    policy_loss = per_sample_ce.mean()

                value_loss = F.smooth_l1_loss(value.squeeze(-1), scores / 10.0)
                loss = policy_loss + 0.25 * value_loss

            scaler.scale(loss).backward()
            scaler.unscale_(optimizer)
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            scaler.step(optimizer)
            scaler.update()

            bs = actions.size(0)
            train_loss_sum += loss.item() * bs
            train_correct += (logits.argmax(dim=-1) == actions).sum().item()
            train_total += bs

        scheduler.step()

        # Validation
        val_loss, val_acc = evaluate_val()
        train_acc = 100.0 * train_correct / max(1, train_total)
        dt = time.time() - t0
        print(
            f"Epoch {epoch:02d}/{args.epochs} ({dt:.1f}s) | "
            f"train_loss={train_loss_sum/train_total:.4f} acc={train_acc:.2f}% | "
            f"val_loss={val_loss:.4f} acc={val_acc:.2f}%"
        )

        if val_acc > best_val_acc:
            best_val_acc = val_acc
            best_state = {k: v.detach().cpu().clone() for k, v in model.state_dict().items()}

    if best_state is not None:
        model.load_state_dict(best_state)
        print(f"[Train] Restored best checkpoint (val_acc={best_val_acc:.2f}%)")

    if args.save_pt:
        os.makedirs(os.path.dirname(args.save_pt) or ".", exist_ok=True)
        torch.save({"model_state": model.state_dict(), "meta": meta}, args.save_pt)
        print(f"[Train] Saved PyTorch checkpoint to {args.save_pt}")

    export_onnx(model, feature_dim, action_space, args.out_onnx)


def main():
    parser = argparse.ArgumentParser(description="Train Changshu Mahjong Policy+Value Network")
    parser.add_argument("--data", type=str, default="ml/data/dataset.bin", help="Path to dataset.bin")
    parser.add_argument("--meta", type=str, default="", help="Optional path to dataset.meta.json")
    parser.add_argument("--init-from", type=str, default="", help="Optional pretrained .pt checkpoint for fine-tuning")
    parser.add_argument("--out-onnx", type=str, default="changshu_ai.onnx", help="Output ONNX path")
    parser.add_argument("--save-pt", type=str, default="changshu_ai.pt", help="Output PyTorch checkpoint path")
    parser.add_argument("--epochs", type=int, default=20)
    parser.add_argument("--batch-size", type=int, default=1024)
    parser.add_argument("--lr", type=float, default=1.5e-3)
    parser.add_argument("--weight-decay", type=float, default=1e-4)
    parser.add_argument("--hidden-dim", type=int, default=512)
    parser.add_argument("--blocks", type=int, default=4)
    parser.add_argument("--dropout", type=float, default=0.1)
    parser.add_argument("--score-weight", type=float, default=0.25, help="Score-weighted BC strength")
    parser.add_argument("--val-ratio", type=float, default=0.05)
    parser.add_argument("--workers", type=int, default=2)
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()
    train(args)


if __name__ == "__main__":
    main()
