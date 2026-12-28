import * as THREE from 'three';
import { TOTAL_TILE_KINDS } from '../core/tiles.js';
import type { TileKind } from '../core/types.js';

const CANVAS_W = 256;
const CANVAS_H = 340;
/** 2x supersampling (512x680) for razor-sharp textures at 40° oblique viewing angles & HiDPI displays */
const TEXTURE_SCALE = 2;

const WAN_NUMERALS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
const WIND_CHARS = ['東', '南', '西', '北'];
const FLOWER_CHARS = ['春', '夏', '秋', '冬', '梅', '蘭', '竹', '菊'];

const COL_INK = '#0a121e';
const COL_RED = '#d41610';
const COL_GREEN = '#0b7338';
const COL_BLUE = '#0c3e82';
const COL_GOLD = '#a86f0e';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawTileBase(ctx: CanvasRenderingContext2D, isFlower: boolean): void {
  const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
  if (isFlower) {
    grad.addColorStop(0, '#fffef7');
    grad.addColorStop(1, '#f7eccf');
  } else {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(1, '#f5efe0');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Crisp recessed inner border for stronger tile-to-tile separation
  ctx.strokeStyle = isFlower ? 'rgba(178, 122, 24, 0.55)' : 'rgba(110, 102, 86, 0.38)';
  ctx.lineWidth = 4.5;
  drawRoundedRect(ctx, 12, 12, CANVAS_W - 24, CANVAS_H - 24, 18);
  ctx.stroke();
}

function drawWan(ctx: CanvasRenderingContext2D, rank: number): void {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = COL_INK;
  ctx.font = '900 120px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif';
  ctx.fillText(WAN_NUMERALS[rank - 1]!, CANVAS_W / 2, 104);

  ctx.fillStyle = COL_RED;
  ctx.font = '900 122px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif';
  ctx.fillText('萬', CANVAS_W / 2, 236);
}

function drawBambooStick(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  h: number,
  color: string,
): void {
  const w = 24;
  ctx.save();
  ctx.translate(cx, cy);

  // Main bamboo shaft with crisp dark contour
  ctx.fillStyle = color;
  drawRoundedRect(ctx, -w / 2, -h / 2, w, h, 9);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10, 18, 30, 0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner specular highlight
  ctx.fillStyle = 'rgba(255,255,255,0.52)';
  ctx.fillRect(-3.5, -h / 2 + 6, 4.5, h - 12);

  // Center node ring
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-w / 2 - 2, -3.5, w + 4, 7);
  ctx.fillStyle = color;
  ctx.fillRect(-w / 2 - 3, -2, w + 6, 4);

  ctx.restore();
}

function drawOneTiaoBird(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  const BIRD_GREEN = '#0b5e20';

  ctx.strokeStyle = BIRD_GREEN;
  ctx.fillStyle = BIRD_GREEN;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 1. Long sweeping top crest feather (top-left ring -> sweeping up-right)
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(108, 62, 13, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(118, 56);
  ctx.quadraticCurveTo(154, 72, 200, 48);
  ctx.quadraticCurveTo(164, 78, 124, 72);
  ctx.closePath();
  ctx.fill();

  // 2. Sharp beak pointing left
  ctx.beginPath();
  ctx.moveTo(106, 86);
  ctx.lineTo(72, 92);
  ctx.lineTo(104, 98);
  ctx.closePath();
  ctx.fill();

  // 3. Left & right side plume rings + left curved spur
  ctx.lineWidth = 10;
  // Left plume stem + ring
  ctx.beginPath();
  ctx.moveTo(92, 198);
  ctx.lineTo(58, 184);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(46, 178, 15, 0, Math.PI * 2);
  ctx.stroke();
  // Left downward curved spur
  ctx.beginPath();
  ctx.moveTo(94, 194);
  ctx.quadraticCurveTo(68, 224, 38, 232);
  ctx.quadraticCurveTo(68, 214, 86, 186);
  ctx.closePath();
  ctx.fill();

  // Right plume stem + ring
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(168, 176);
  ctx.lineTo(202, 176);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(216, 172, 15, 0, Math.PI * 2);
  ctx.stroke();

  // 4. Right swept wing loop
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(158, 118);
  ctx.quadraticCurveTo(188, 92, 192, 118);
  ctx.quadraticCurveTo(192, 152, 166, 182);
  ctx.stroke();

  // 5. Left folded wing outline + inner feather dots
  ctx.beginPath();
  ctx.moveTo(106, 118);
  ctx.quadraticCurveTo(72, 108, 76, 134);
  ctx.quadraticCurveTo(84, 162, 92, 194);
  ctx.stroke();
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(104, 146);
  ctx.quadraticCurveTo(88, 166, 94, 188);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(96, 134, 4, 0, Math.PI * 2);
  ctx.fill();

  // 6. Lower scalloped white chest / body contour
  ctx.fillStyle = '#f8f4ea';
  ctx.strokeStyle = BIRD_GREEN;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(96, 186);
  ctx.lineTo(116, 144);
  ctx.lineTo(124, 166);
  ctx.lineTo(138, 146);
  ctx.lineTo(146, 166);
  ctx.lineTo(156, 146);
  ctx.lineTo(166, 156);
  ctx.lineTo(164, 190);
  ctx.quadraticCurveTo(130, 196, 96, 186);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 7. Three long pointed tail feathers sweeping downward
  ctx.fillStyle = BIRD_GREEN;
  // Left tail feather
  ctx.beginPath();
  ctx.moveTo(92, 194);
  ctx.lineTo(104, 192);
  ctx.quadraticCurveTo(116, 240, 124, 280);
  ctx.quadraticCurveTo(112, 266, 92, 194);
  ctx.closePath();
  ctx.fill();

  // Main long center-right tail feather (forked white notch inside like reference)
  ctx.beginPath();
  ctx.moveTo(116, 194);
  ctx.lineTo(164, 190);
  ctx.quadraticCurveTo(158, 256, 174, 306);
  ctx.quadraticCurveTo(164, 308, 156, 294);
  ctx.lineTo(154, 212);
  ctx.lineTo(144, 212);
  ctx.lineTo(144, 238);
  ctx.lineTo(132, 236);
  ctx.lineTo(132, 206);
  ctx.lineTo(124, 206);
  ctx.quadraticCurveTo(144, 276, 166, 322);
  ctx.quadraticCurveTo(154, 322, 144, 302);
  ctx.quadraticCurveTo(124, 252, 116, 194);
  ctx.closePath();
  ctx.fill();

  // 8. Rounded white head medallion with bold green outline
  ctx.fillStyle = '#fbf9f2';
  ctx.strokeStyle = BIRD_GREEN;
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.ellipse(134, 108, 30, 34, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 9. Iconic crimson red hollow ring inside the white head medallion
  ctx.strokeStyle = COL_RED;
  ctx.lineWidth = 8.5;
  ctx.beginPath();
  ctx.arc(134, 104, 11, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawEightTiaoWM(ctx: CanvasRenderingContext2D): void {
  ctx.save();
  const GREEN_DARK = '#0c4d24';
  const INNER_GROOVE = '#f6f2e8';

  const drawShape = (points: Array<[number, number]>, nodeYs: number[]) => {
    // 1. Bamboo-node outer bumps along the two vertical legs (x = points[0][0] and points[4][0])
    ctx.fillStyle = GREEN_DARK;
    for (const x of [points[0]![0], points[4]![0]]) {
      for (const ny of nodeYs) {
        ctx.beginPath();
        ctx.arc(x, ny, 16.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Bold outer carved bamboo stroke
    ctx.strokeStyle = GREEN_DARK;
    ctx.lineWidth = 28;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(points[0]![0], points[0]![1]);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i]![0], points[i]![1]);
    }
    ctx.stroke();

    // 3. Crisp white/ivory inner recessed groove
    ctx.strokeStyle = INNER_GROOVE;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(points[0]![0], points[0]![1]);
    for (let i = 1; i < points.length; i++) {
      ctx.lineTo(points[i]![0], points[i]![1]);
    }
    ctx.stroke();
  };

  // Top "W" shape (4 connected bamboo sticks, center peak pointing up -> diamond gap in middle)
  drawShape(
    [
      [64, 58],
      [64, 146],
      [128, 92],
      [192, 146],
      [192, 58],
    ],
    [76, 102, 128],
  );

  // Bottom "M" shape (vertical mirror of top W)
  drawShape(
    [
      [64, 282],
      [64, 194],
      [128, 248],
      [192, 194],
      [192, 282],
    ],
    [212, 238, 264],
  );

  ctx.restore();
}

function drawTiao(ctx: CanvasRenderingContext2D, rank: number): void {
  if (rank === 1) {
    drawOneTiaoBird(ctx);
    return;
  }

  if (rank === 8) {
    drawEightTiaoWM(ctx);
    return;
  }

  const layouts: Record<number, Array<[number, number, string, number]>> = {
    2: [
      [128, 108, COL_GREEN, 94],
      [128, 232, COL_BLUE, 94],
    ],
    3: [
      [128, 102, COL_BLUE, 90],
      [82, 234, COL_GREEN, 90],
      [174, 234, COL_GREEN, 90],
    ],
    4: [
      [86, 106, COL_BLUE, 92],
      [170, 106, COL_GREEN, 92],
      [86, 234, COL_GREEN, 92],
      [170, 234, COL_BLUE, 92],
    ],
    5: [
      [76, 102, COL_GREEN, 88],
      [180, 102, COL_BLUE, 88],
      [128, 170, COL_RED, 88],
      [76, 238, COL_BLUE, 88],
      [180, 238, COL_GREEN, 88],
    ],
    6: [
      [74, 106, COL_GREEN, 90],
      [128, 106, COL_GREEN, 90],
      [182, 106, COL_GREEN, 90],
      [74, 234, COL_BLUE, 90],
      [128, 234, COL_BLUE, 90],
      [182, 234, COL_BLUE, 90],
    ],
    7: [
      [128, 72, COL_RED, 70],
      [74, 168, COL_GREEN, 72],
      [128, 168, COL_GREEN, 72],
      [182, 168, COL_GREEN, 72],
      [74, 264, COL_BLUE, 72],
      [128, 264, COL_BLUE, 72],
      [182, 264, COL_BLUE, 72],
    ],
    8: [
      [68, 96, COL_GREEN, 76],
      [128, 96, COL_GREEN, 76],
      [188, 96, COL_GREEN, 76],
      [98, 170, COL_BLUE, 68],
      [158, 170, COL_BLUE, 68],
      [68, 244, COL_GREEN, 76],
      [128, 244, COL_GREEN, 76],
      [188, 244, COL_GREEN, 76],
    ],
    9: [
      [72, 74, COL_RED, 70],
      [128, 74, COL_BLUE, 70],
      [184, 74, COL_GREEN, 70],
      [72, 170, COL_RED, 70],
      [128, 170, COL_BLUE, 70],
      [184, 170, COL_GREEN, 70],
      [72, 266, COL_RED, 70],
      [128, 266, COL_BLUE, 70],
      [184, 266, COL_GREEN, 70],
    ],
  };

  for (const [x, y, color, h] of layouts[rank] ?? []) {
    drawBambooStick(ctx, x, y, h, color);
  }
}

function drawCirclePip(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  outerColor: string,
  innerColor: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = outerColor;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(10, 18, 30, 0.42)';
  ctx.lineWidth = Math.max(2, r * 0.08);
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(3, r * 0.15);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.67, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = innerColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTong(ctx: CanvasRenderingContext2D, rank: number): void {
  if (rank === 1) {
    // 1-Tong ornate medallion
    drawCirclePip(ctx, CANVAS_W / 2, CANVAS_H / 2, 78, COL_GREEN, COL_RED);
    // Decorative petals around inner ring
    ctx.save();
    ctx.translate(CANVAS_W / 2, CANVAS_H / 2);
    ctx.fillStyle = '#fdfbf4';
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 53, Math.sin(a) * 53, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  const layouts: Record<number, Array<[number, number, number, string, string]>> = {
    2: [
      [128, 108, 44, COL_GREEN, COL_BLUE],
      [128, 232, 44, COL_BLUE, COL_RED],
    ],
    3: [
      [78, 86, 36, COL_BLUE, COL_GREEN],
      [128, 170, 36, COL_RED, COL_GOLD],
      [178, 254, 36, COL_GREEN, COL_BLUE],
    ],
    4: [
      [82, 106, 38, COL_BLUE, COL_GREEN],
      [174, 106, 38, COL_GREEN, COL_BLUE],
      [82, 234, 38, COL_GREEN, COL_BLUE],
      [174, 234, 38, COL_BLUE, COL_GREEN],
    ],
    5: [
      [76, 94, 34, COL_BLUE, COL_GREEN],
      [180, 94, 34, COL_GREEN, COL_BLUE],
      [128, 170, 34, COL_RED, COL_GOLD],
      [76, 246, 34, COL_GREEN, COL_BLUE],
      [180, 246, 34, COL_BLUE, COL_GREEN],
    ],
    6: [
      [84, 82, 34, COL_GREEN, COL_BLUE],
      [172, 82, 34, COL_GREEN, COL_BLUE],
      [84, 184, 34, COL_RED, COL_GOLD],
      [172, 184, 34, COL_RED, COL_GOLD],
      [84, 260, 34, COL_RED, COL_GOLD],
      [172, 260, 34, COL_RED, COL_GOLD],
    ],
    7: [
      [74, 72, 28, COL_GREEN, COL_BLUE],
      [128, 92, 28, COL_GREEN, COL_BLUE],
      [182, 112, 28, COL_GREEN, COL_BLUE],
      [84, 192, 31, COL_RED, COL_GOLD],
      [172, 192, 31, COL_RED, COL_GOLD],
      [84, 266, 31, COL_RED, COL_GOLD],
      [172, 266, 31, COL_RED, COL_GOLD],
    ],
    8: [
      [84, 68, 29, COL_BLUE, COL_GREEN],
      [172, 68, 29, COL_BLUE, COL_GREEN],
      [84, 136, 29, COL_BLUE, COL_GREEN],
      [172, 136, 29, COL_BLUE, COL_GREEN],
      [84, 204, 29, COL_BLUE, COL_GREEN],
      [172, 204, 29, COL_BLUE, COL_GREEN],
      [84, 272, 29, COL_BLUE, COL_GREEN],
      [172, 272, 29, COL_BLUE, COL_GREEN],
    ],
    9: [
      [68, 76, 28, COL_BLUE, COL_GREEN],
      [128, 76, 28, COL_BLUE, COL_GREEN],
      [188, 76, 28, COL_BLUE, COL_GREEN],
      [68, 170, 28, COL_RED, COL_GOLD],
      [128, 170, 28, COL_RED, COL_GOLD],
      [188, 170, 28, COL_RED, COL_GOLD],
      [68, 264, 28, COL_GREEN, COL_BLUE],
      [128, 264, 28, COL_GREEN, COL_BLUE],
      [188, 264, 28, COL_GREEN, COL_BLUE],
    ],
  };

  for (const [x, y, r, outer, inner] of layouts[rank] ?? []) {
    drawCirclePip(ctx, x, y, r, outer, inner);
  }
}

function drawHonor(ctx: CanvasRenderingContext2D, kind: TileKind): void {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (kind >= 27 && kind <= 30) {
    ctx.fillStyle = COL_INK;
    ctx.font = 'bold 156px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif';
    ctx.fillText(WIND_CHARS[kind - 27]!, CANVAS_W / 2, CANVAS_H / 2 + 4);
    return;
  }

  if (kind === 31) {
    ctx.fillStyle = COL_RED;
    ctx.font = 'bold 162px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif';
    ctx.fillText('中', CANVAS_W / 2, CANVAS_H / 2 + 4);
  } else if (kind === 32) {
    ctx.fillStyle = COL_GREEN;
    ctx.font = 'bold 152px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif';
    ctx.fillText('發', CANVAS_W / 2, CANVAS_H / 2 + 4);
  } else if (kind === 33) {
    // 白板 (常熟麻将花牌): 青花瓷双层回纹雕花框
    ctx.strokeStyle = COL_BLUE;
    ctx.lineWidth = 9;
    drawRoundedRect(ctx, 36, 40, CANVAS_W - 72, CANVAS_H - 80, 16);
    ctx.stroke();

    ctx.lineWidth = 3.5;
    drawRoundedRect(ctx, 50, 54, CANVAS_W - 100, CANVAS_H - 108, 10);
    ctx.stroke();

    // Four delicate corner floral-scroll accents (青花角饰)
    const corners: Array<[number, number, number, number]> = [
      [58, 62, 1, 1],
      [CANVAS_W - 58, 62, -1, 1],
      [58, CANVAS_H - 62, 1, -1],
      [CANVAS_W - 58, CANVAS_H - 62, -1, -1],
    ];
    ctx.strokeStyle = 'rgba(29, 78, 137, 0.78)';
    ctx.lineWidth = 3;
    for (const [cx, cy, sx, sy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * 24);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * 24, cy);
      ctx.moveTo(cx + sx * 8, cy + sy * 16);
      ctx.lineTo(cx + sx * 8, cy + sy * 8);
      ctx.lineTo(cx + sx * 16, cy + sy * 8);
      ctx.stroke();
    }

    // Subtle center embossed lotus medallion
    ctx.strokeStyle = 'rgba(29, 78, 137, 0.22)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(CANVAS_W / 2, CANVAS_H / 2, 34, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.ellipse(
        CANVAS_W / 2 + Math.cos(a) * 18,
        CANVAS_H / 2 + Math.sin(a) * 18,
        10,
        5,
        a,
        0,
        Math.PI * 2,
      );
      ctx.stroke();
    }
  }
}

function drawFivePetalBlossom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  petalColor: string,
  centerColor = '#f5c542',
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = petalColor;
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * (r * 0.62), Math.sin(a) * (r * 0.62), r * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = centerColor;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCarvedFivePetal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = color;
  ctx.fillStyle = '#faf7ef';
  ctx.lineWidth = 6.5;
  ctx.lineJoin = 'round';
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56, r * 0.44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawOutlinedLeaf(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx1: number,
  cy1: number,
  x1: number,
  y1: number,
  cx2: number,
  cy2: number,
  color: string,
  lineWidth = 7,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = '#faf7ef';
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx1, cy1, x1, y1);
  ctx.quadraticCurveTo(cx2, cy2, x0, y0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawFlowerArtwork(ctx: CanvasRenderingContext2D, idx: number): void {
  ctx.save();
  const CARVED_GREEN = '#105420';
  const CARVED_RED = '#cc1b1b';
  const CARVED_BLUE = '#14338c';

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (idx) {
    case 0: {
      // 1 春: 红线卷瓣玫瑰 + 深绿弯茎与三片舒展绿叶
      // Stem
      ctx.strokeStyle = CARVED_GREEN;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(148, 294);
      ctx.quadraticCurveTo(166, 250, 148, 212);
      ctx.stroke();

      // Three carved green leaves (left, bottom-left, right)
      drawOutlinedLeaf(ctx, 148, 224, 92, 186, 48, 214, 96, 240, CARVED_GREEN, 8);
      drawOutlinedLeaf(ctx, 146, 242, 118, 246, 102, 274, 134, 272, CARVED_GREEN, 7.5);
      drawOutlinedLeaf(ctx, 152, 218, 188, 178, 208, 192, 194, 228, CARVED_GREEN, 8);

      // Red spiral rose petals
      ctx.strokeStyle = CARVED_RED;
      ctx.fillStyle = '#faf7ef';
      ctx.lineWidth = 7.5;
      // Outer petals
      ctx.beginPath();
      ctx.moveTo(76, 128);
      ctx.quadraticCurveTo(72, 176, 124, 186);
      ctx.quadraticCurveTo(176, 182, 172, 142);
      ctx.quadraticCurveTo(158, 114, 118, 118);
      ctx.quadraticCurveTo(96, 114, 76, 128);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Middle & inner rose swirls
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.ellipse(122, 150, 32, 22, 0.15, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(124, 148, 16, 11, 0.2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(124, 148, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = CARVED_RED;
      ctx.fill();
      break;
    }

    case 1: {
      // 2 夏: 红线盛开莲花 + 两侧拱形深绿荷叶弧线与下叶纹
      ctx.strokeStyle = CARVED_GREEN;
      ctx.lineWidth = 8.5;
      // Left arching leaf stem
      ctx.beginPath();
      ctx.moveTo(52, 206);
      ctx.quadraticCurveTo(46, 146, 114, 124);
      ctx.stroke();
      // Right arching leaf stem
      ctx.beginPath();
      ctx.moveTo(166, 206);
      ctx.quadraticCurveTo(212, 212, 208, 256);
      ctx.stroke();
      // Lower curled foliage strokes
      ctx.beginPath();
      ctx.moveTo(68, 274);
      ctx.quadraticCurveTo(106, 232, 148, 268);
      ctx.moveTo(126, 292);
      ctx.quadraticCurveTo(168, 266, 174, 228);
      ctx.moveTo(102, 286);
      ctx.quadraticCurveTo(122, 254, 144, 284);
      ctx.stroke();

      // Red layered lotus flower in center
      ctx.strokeStyle = CARVED_RED;
      ctx.fillStyle = '#faf7ef';
      ctx.lineWidth = 7.5;
      // Back-right petal
      ctx.beginPath();
      ctx.ellipse(144, 198, 28, 36, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Front-left pointed lotus petal
      ctx.beginPath();
      ctx.moveTo(118, 150);
      ctx.quadraticCurveTo(154, 184, 132, 234);
      ctx.quadraticCurveTo(86, 222, 92, 182);
      ctx.quadraticCurveTo(96, 162, 118, 150);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner heart petal
      ctx.beginPath();
      ctx.moveTo(116, 168);
      ctx.quadraticCurveTo(136, 194, 122, 218);
      ctx.quadraticCurveTo(104, 204, 116, 168);
      ctx.closePath();
      ctx.stroke();
      break;
    }

    case 2: {
      // 3 秋: 双红硕果(寿桃/石榴) + 上方深绿枝叶与下方对称绿叶
      ctx.strokeStyle = CARVED_GREEN;
      ctx.lineWidth = 8.5;
      // Upper curved twig
      ctx.beginPath();
      ctx.moveTo(128, 170);
      ctx.quadraticCurveTo(136, 116, 86, 102);
      ctx.stroke();
      // Upper twin leaves
      drawOutlinedLeaf(ctx, 126, 164, 96, 144, 72, 164, 98, 178, CARVED_GREEN, 7.5);
      drawOutlinedLeaf(ctx, 130, 164, 160, 138, 186, 156, 162, 176, CARVED_GREEN, 7.5);

      // Lower stem + twin hanging leaves
      ctx.strokeStyle = CARVED_GREEN;
      ctx.lineWidth = 8.5;
      ctx.beginPath();
      ctx.moveTo(128, 250);
      ctx.lineTo(128, 294);
      ctx.stroke();
      drawOutlinedLeaf(ctx, 124, 258, 86, 240, 62, 266, 92, 276, CARVED_GREEN, 7.5);
      drawOutlinedLeaf(ctx, 132, 258, 172, 240, 198, 266, 168, 278, CARVED_GREEN, 7.5);

      // Twin plump red fruits
      ctx.strokeStyle = CARVED_RED;
      ctx.fillStyle = '#faf7ef';
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      ctx.arc(150, 212, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(112, 216, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Inner fruit dimple lines
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(108, 212, 10, 0.4, 2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(154, 208, 8, -0.5, 1.5);
      ctx.stroke();
      break;
    }

    case 3: {
      // 4 冬: 左上小红梅 + 下方茂密深绿水仙/青草叶丛
      drawCarvedFivePetal(ctx, 102, 134, 28, CARVED_RED);

      // Lush dark-green curving grass/narcissus blades
      ctx.strokeStyle = CARVED_GREEN;
      ctx.lineWidth = 8;
      // Left-arching blades
      ctx.beginPath();
      ctx.moveTo(132, 292);
      ctx.quadraticCurveTo(106, 224, 52, 264);
      ctx.moveTo(136, 292);
      ctx.quadraticCurveTo(118, 212, 68, 218);
      ctx.moveTo(128, 292);
      ctx.quadraticCurveTo(114, 246, 86, 288);
      // Center upright stem toward blossom
      ctx.moveTo(126, 286);
      ctx.quadraticCurveTo(124, 218, 102, 166);
      // Right-arching blades + side bud
      ctx.moveTo(140, 292);
      ctx.quadraticCurveTo(148, 174, 204, 162);
      ctx.moveTo(146, 292);
      ctx.quadraticCurveTo(156, 222, 198, 224);
      ctx.moveTo(150, 292);
      ctx.quadraticCurveTo(170, 248, 192, 284);
      ctx.stroke();

      // Small green leaves / buds on stalks
      drawOutlinedLeaf(ctx, 118, 192, 90, 174, 68, 184, 92, 200, CARVED_GREEN, 6.5);
      drawOutlinedLeaf(ctx, 186, 224, 204, 206, 212, 228, 196, 242, CARVED_GREEN, 6.5);
      break;
    }

    case 4: {
      // 梅 1: 深绿斜枝带叶芽 + 下方两朵红线五瓣梅花
      ctx.strokeStyle = CARVED_GREEN;
      ctx.lineWidth = 7.5;
      // Main forked branches
      ctx.beginPath();
      ctx.moveTo(78, 296);
      ctx.lineTo(138, 236);
      ctx.lineTo(192, 152);
      ctx.moveTo(138, 236);
      ctx.lineTo(158, 134);
      ctx.moveTo(116, 258);
      ctx.lineTo(54, 206);
      ctx.moveTo(138, 236);
      ctx.lineTo(206, 256);
      ctx.stroke();

      // Dense small green buds / twig dots along branches
      const buds: Array<[number, number]> = [
        [152, 148], [166, 166], [146, 182], [178, 184],
        [94, 202], [74, 214], [62, 236], [84, 246],
        [184, 242], [200, 266], [174, 274], [110, 286],
      ];
      ctx.fillStyle = '#faf7ef';
      ctx.lineWidth = 5.5;
      for (const [bx, by] of buds) {
        ctx.beginPath();
        ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Two crimson 5-petal plum blossoms in lower center
      drawCarvedFivePetal(ctx, 118, 234, 24, CARVED_RED);
      drawCarvedFivePetal(ctx, 164, 242, 22, CARVED_RED);
      break;
    }

    case 5: {
      // 蘭 2: 左侧起笔向右上方飘逸舒展的深绿兰叶 + 右下蓝红双色兰花
      ctx.strokeStyle = CARVED_GREEN;
      ctx.lineWidth = 7.5;
      ctx.beginPath();
      // Tallest graceful blade sweeping up-right
      ctx.moveTo(92, 298);
      ctx.quadraticCurveTo(126, 206, 174, 110);
      // Mid-right arching blade
      ctx.moveTo(96, 298);
      ctx.quadraticCurveTo(134, 200, 214, 198);
      // Lower-right curving blade
      ctx.moveTo(96, 298);
      ctx.quadraticCurveTo(148, 278, 204, 292);
      // Left sweeping blades
      ctx.moveTo(92, 298);
      ctx.quadraticCurveTo(86, 224, 42, 198);
      ctx.moveTo(90, 298);
      ctx.quadraticCurveTo(72, 252, 46, 244);
      ctx.stroke();

      // Delicate blue + red orchid blossom on lower right
      ctx.strokeStyle = CARVED_BLUE;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(156, 242);
      ctx.lineTo(188, 216);
      ctx.moveTo(156, 242);
      ctx.lineTo(166, 222);
      ctx.moveTo(156, 242);
      ctx.lineTo(142, 234);
      ctx.stroke();

      ctx.strokeStyle = CARVED_RED;
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(144, 260);
      ctx.quadraticCurveTo(172, 244, 198, 262);
      ctx.moveTo(154, 268);
      ctx.lineTo(184, 268);
      ctx.stroke();
      break;
    }

    case 6: {
      // 竹 3: 交叉深绿竹竿(带竹节) + 舒展尖锐深绿竹叶簇
      ctx.strokeStyle = CARVED_GREEN;
      ctx.lineWidth = 8.5;
      // Left-leaning stalk
      ctx.beginPath();
      ctx.moveTo(86, 300);
      ctx.lineTo(146, 152);
      // Right-leaning stalk
      ctx.moveTo(116, 300);
      ctx.lineTo(192, 146);
      ctx.stroke();

      // Bamboo node ticks
      ctx.lineWidth = 6;
      const nodes: Array<[number, number, number, number]> = [
        [96, 264, 114, 272],
        [116, 214, 134, 222],
        [136, 250, 156, 258],
        [160, 200, 180, 208],
      ];
      for (const [x1, y1, x2, y2] of nodes) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }

      // Sharp bamboo leaf clusters
      const drawBambooLeaf = (x: number, y: number, angle: number, len: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.fillStyle = CARVED_GREEN;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -7, len, 0);
        ctx.quadraticCurveTo(len * 0.45, 7, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };

      // Top-right cluster
      drawBambooLeaf(178, 168, -0.5, 48);
      drawBambooLeaf(178, 168, -0.1, 46);
      drawBambooLeaf(178, 168, 0.35, 42);
      // Mid-left cluster
      drawBambooLeaf(118, 210, -2.5, 50);
      drawBambooLeaf(118, 210, -2.9, 46);
      drawBambooLeaf(118, 210, -2.1, 40);
      // Bottom-left cluster
      drawBambooLeaf(94, 262, -2.6, 52);
      drawBambooLeaf(94, 262, -3.0, 44);
      // Bottom-right cluster
      drawBambooLeaf(152, 248, -0.2, 52);
      drawBambooLeaf(152, 248, 0.25, 48);
      drawBambooLeaf(152, 248, 0.7, 42);
      break;
    }

    case 7: {
      // 菊 4: 盛开深蓝菊花 + 下方茂密深绿锯齿菊叶与枝茎
      // Dark green stem & rich jagged foliage below
      ctx.strokeStyle = CARVED_GREEN;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(164, 294);
      ctx.quadraticCurveTo(148, 244, 128, 214);
      ctx.moveTo(164, 294);
      ctx.quadraticCurveTo(188, 254, 206, 224);
      ctx.moveTo(156, 276);
      ctx.quadraticCurveTo(106, 266, 62, 286);
      ctx.moveTo(144, 250);
      ctx.quadraticCurveTo(96, 232, 62, 246);
      ctx.stroke();

      drawOutlinedLeaf(ctx, 138, 258, 94, 240, 68, 262, 102, 276, CARVED_GREEN, 6.5);
      drawOutlinedLeaf(ctx, 168, 262, 198, 234, 212, 252, 194, 276, CARVED_GREEN, 6.5);

      // Deep blue carved chrysanthemum blossom
      ctx.save();
      ctx.translate(124, 198);
      ctx.strokeStyle = CARVED_BLUE;
      ctx.fillStyle = '#faf7ef';
      ctx.lineWidth = 6.5;
      const petalAngles = [-2.7, -2.2, -1.6, -1.0, -0.4, 0.2, 0.8, 1.5, 2.2, 2.8];
      for (const a of petalAngles) {
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(14, -18, 0, -54);
        ctx.quadraticCurveTo(-14, -18, 0, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = CARVED_BLUE;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }
  }

  ctx.restore();
}

function drawFlower(ctx: CanvasRenderingContext2D, kind: TileKind): void {
  const idx = kind - 34; // 0..7
  const isSeason = idx < 4;
  const num = (idx % 4) + 1;
  const char = FLOWER_CHARS[idx]!;
  const CARVED_RED = '#cc1b1b';
  const CARVED_GREEN = '#105420';

  if (isSeason) {
    // 四季 (1 春, 2 夏, 3 秋, 4 冬): 左上黑色数字, 右上红色汉字
    ctx.fillStyle = COL_INK;
    ctx.font = '900 62px "Georgia", "Times New Roman", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(String(num), 32, 26);

    ctx.fillStyle = CARVED_RED;
    ctx.font = '900 72px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(char, CANVAS_W - 28, 22);
  } else {
    // 四君子 (梅 1, 蘭 2, 竹 3, 菊 4): 左上红色汉字, 右上深绿数字
    ctx.fillStyle = CARVED_RED;
    ctx.font = '900 72px "KaiTi", "STKaiti", "Songti SC", "SimSun", serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(char, 28, 22);

    ctx.fillStyle = CARVED_GREEN;
    ctx.font = '900 62px "Georgia", "Times New Roman", serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    ctx.fillText(String(num), CANVAS_W - 32, 26);
  }

  // Center traditional carved flower illustration
  drawFlowerArtwork(ctx, idx);
}

function renderTileFaceCanvas(kind: TileKind): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_W * TEXTURE_SCALE;
  canvas.height = CANVAS_H * TEXTURE_SCALE;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(TEXTURE_SCALE, TEXTURE_SCALE);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const isFlower = kind >= 34 && kind < TOTAL_TILE_KINDS;
  drawTileBase(ctx, isFlower);

  if (kind >= 0 && kind <= 8) {
    drawWan(ctx, kind + 1);
  } else if (kind >= 9 && kind <= 17) {
    drawTiao(ctx, kind - 9 + 1);
  } else if (kind >= 18 && kind <= 26) {
    drawTong(ctx, kind - 18 + 1);
  } else if (kind >= 27 && kind <= 33) {
    drawHonor(ctx, kind);
  } else if (isFlower) {
    drawFlower(ctx, kind);
  }

  return canvas;
}

const tileFaceDataUrlCache = new Map<number, string>();

/**
 * Returns a cached PNG data URL of the real Mahjong tile face artwork for 2D HUD display.
 */
export function getTileFaceDataUrl(kind: TileKind): string {
  const existing = tileFaceDataUrlCache.get(kind);
  if (existing) return existing;
  const url = renderTileFaceCanvas(kind).toDataURL('image/png');
  tileFaceDataUrlCache.set(kind, url);
  return url;
}

export class TileTextureAtlas {
  private readonly textures = new Map<number, THREE.CanvasTexture>();
  private readonly maxAnisotropy: number;

  public constructor(maxAnisotropy = 4) {
    this.maxAnisotropy = maxAnisotropy;
  }

  public getFaceTexture(kind: TileKind): THREE.CanvasTexture {
    const existing = this.textures.get(kind);
    if (existing) return existing;

    const canvas = renderTileFaceCanvas(kind);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = this.maxAnisotropy;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;

    this.textures.set(kind, texture);
    return texture;
  }

  public dispose(): void {
    for (const tex of this.textures.values()) {
      tex.dispose();
    }
    this.textures.clear();
  }
}

/**
 * Generates a Jiangnan Celadon (江南青瓷) silk-felt tabletop texture with subtle inlaid framing.
 */
export function createCeladonTableTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Radial celadon jade gradient (brighter center, richer deep teal edges)
  const rad = ctx.createRadialGradient(size / 2, size / 2, 80, size / 2, size / 2, size * 0.72);
  rad.addColorStop(0, '#3d7d74');
  rad.addColorStop(0.55, '#2b615a');
  rad.addColorStop(1, '#1c443f');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, size, size);

  // Subtle woven linen/felt grain
  ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
  for (let y = 0; y < size; y += 4) {
    ctx.fillRect(0, y, size, 1);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.03)';
  for (let x = 0; x < size; x += 4) {
    ctx.fillRect(x, 0, 1, size);
  }

  // Delicate Jiangnan gold inner border line
  ctx.strokeStyle = 'rgba(218, 185, 112, 0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(42, 42, size - 84, size - 84);
  ctx.strokeStyle = 'rgba(218, 185, 112, 0.14)';
  ctx.lineWidth = 2;
  ctx.strokeRect(54, 54, size - 108, size - 108);

  // Subtle center compass ring
  ctx.strokeStyle = 'rgba(218, 185, 112, 0.22)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, 116, 0, Math.PI * 2);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a warm lacquered rosewood (红木) grain texture for the table border.
 */
export function createRosewoodTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, '#4a1f16');
  grad.addColorStop(0.3, '#5d271c');
  grad.addColorStop(0.65, '#421b13');
  grad.addColorStop(1, '#552419');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle wood grain streaks
  for (let i = 0; i < 120; i++) {
    const y = (i * 512) / 120;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(20, 6, 3, 0.18)' : 'rgba(135, 65, 42, 0.12)';
    ctx.lineWidth = 1.5 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + ((i % 5) - 2) * 4, 340, y - ((i % 5) - 2) * 4, 512, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}
