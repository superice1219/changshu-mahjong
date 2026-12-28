import * as THREE from 'three';
import type { GameState, PlayerId, PlayerObservation, TileKind } from '../core/types.js';
import {
  createCeladonTableTexture,
  createRosewoodTexture,
  TileTextureAtlas,
} from './tile-textures.js';

const TILE_W = 0.78;
const TILE_H = 1.04;
const TILE_D = 0.48;

interface HandTileEntry {
  group: THREE.Group;
  tileKind: TileKind;
  basePos: THREE.Vector3;
  targetLift: number;
  currentLift: number;
  faceMat: THREE.MeshStandardMaterial;
}

interface FlyingFlowerAnim {
  mesh: THREE.Group;
  start: THREE.Vector3;
  end: THREE.Vector3;
  elapsed: number;
  duration: number;
}

interface SparkParticle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
}

interface ChengBaoLineEntry {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  locked: boolean;
}

export interface TableSceneCallbacks {
  onTileDiscard: (tile: TileKind) => void;
  onTileSelect: () => void;
  onTilePreview?: (tile: TileKind | null) => void;
}

function createRoundedTileGeometry(w: number, h: number, d: number, r = 0.08): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const hw = w / 2 - r;
  const hh = h / 2 - r;
  shape.moveTo(-hw, -h / 2);
  shape.lineTo(hw, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh);
  shape.lineTo(w / 2, hh);
  shape.quadraticCurveTo(w / 2, h / 2, hw, h / 2);
  shape.lineTo(-hw, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh);
  shape.lineTo(-w / 2, -hh);
  shape.quadraticCurveTo(-w / 2, -h / 2, -hw, -h / 2);

  const extrudeSettings: THREE.ExtrudeGeometryOptions = {
    depth: d * 0.72,
    bevelEnabled: true,
    bevelThickness: d * 0.14,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 6,
  };

  const geom = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geom.center();
  // Rotate so face lies on +Y (width along X, height along Z, thickness along Y)
  geom.rotateX(-Math.PI / 2);
  return geom;
}

export class MahjongTableScene {
  private readonly container: HTMLElement;
  private readonly callbacks: TableSceneCallbacks;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly atlas: TileTextureAtlas;

  // Shared geometries & materials
  private readonly tileBodyGeom: THREE.BufferGeometry;
  private readonly tileBackGeom: THREE.BufferGeometry;
  private readonly tileFaceGeom: THREE.PlaneGeometry;
  private readonly ivoryMat: THREE.MeshStandardMaterial;
  private readonly jadeBackMat: THREE.MeshStandardMaterial;
  private readonly faceMaterials = new Map<number, THREE.MeshStandardMaterial>();

  // Scene groups
  private readonly seatGroups: [THREE.Group, THREE.Group, THREE.Group, THREE.Group];
  private readonly dynamicTilesGroup = new THREE.Group();
  private readonly vfxGroup = new THREE.Group();
  private readonly chengBaoGroup = new THREE.Group();
  private readonly compassArrows: [THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh];
  private readonly lastDiscardArrow: THREE.Group;

  // Interactive human hand state
  private humanHandTiles: HandTileEntry[] = [];
  private canHumanDiscard = false;
  private hoveredIndex = -1;
  private selectedIndex = -1;
  private draggingIndex = -1;
  private dragStartY = 0;
  private lastTapIndex = -1;
  private lastTapTime = 0;

  private readonly tenpaiDotGeom = new THREE.SphereGeometry(0.085, 10, 10);
  private readonly tenpaiDotMat = new THREE.MeshBasicMaterial({ color: '#63f5b4' });
  private lastPreviewTile: TileKind | null = null;

  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();

  // Animations
  private flyingFlowers: FlyingFlowerAnim[] = [];
  private particles: SparkParticle[] = [];
  private chengBaoLines: ChengBaoLineEntry[] = [];
  private lastDiscardWorldPos: THREE.Vector3 | null = null;
  private rafId = 0;
  private clock = new THREE.Clock();
  private disposed = false;

  public constructor(container: HTMLElement, callbacks: TableSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#102322');

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    container.appendChild(this.renderer.domElement);

    this.atlas = new TileTextureAtlas(Math.min(16, this.renderer.capabilities.getMaxAnisotropy()));

    // Shared tile geometries & base materials
    this.tileBodyGeom = createRoundedTileGeometry(TILE_W, TILE_H, TILE_D * 0.78);
    this.tileBackGeom = createRoundedTileGeometry(TILE_W * 0.99, TILE_H * 0.99, TILE_D * 0.3);
    this.tileFaceGeom = new THREE.PlaneGeometry(TILE_W * 0.88, TILE_H * 0.88);
    this.tileFaceGeom.rotateX(-Math.PI / 2);

    this.ivoryMat = new THREE.MeshStandardMaterial({
      color: '#f5efe0',
      roughness: 0.28,
      metalness: 0.04,
    });
    this.jadeBackMat = new THREE.MeshStandardMaterial({
      color: '#1f7a5c',
      roughness: 0.22,
      metalness: 0.08,
    });

    this.setupLighting();
    this.setupTable();
    this.compassArrows = this.setupCenterCompass();
    this.lastDiscardArrow = this.createLastDiscardArrow();
    this.scene.add(this.lastDiscardArrow);

    this.seatGroups = [
      new THREE.Group(),
      new THREE.Group(),
      new THREE.Group(),
      new THREE.Group(),
    ];
    this.seatGroups.forEach((g, idx) => {
      g.rotation.y = idx * (Math.PI / 2);
      this.dynamicTilesGroup.add(g);
    });
    this.scene.add(this.dynamicTilesGroup);
    this.scene.add(this.chengBaoGroup);
    this.scene.add(this.vfxGroup);

    this.handleResize();
    this.bindEvents();
    this.startLoop();
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight('#fff9eb', '#183834', 0.85);
    this.scene.add(hemi);

    const dirLight = new THREE.DirectionalLight('#fff7e6', 1.45);
    dirLight.position.set(6, 18, 9);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 36;
    const d = 11.5;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.bias = -0.0006;
    this.scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight('#a8e0d5', 0.35);
    rimLight.position.set(-8, 10, -10);
    this.scene.add(rimLight);
  }

  private setupTable(): void {
    const celadonTex = createCeladonTableTexture();
    const rosewoodTex = createRosewoodTexture();

    // Main celadon tabletop (18.0 x 18.0 for generous, collision-free 4-seat spacing)
    const surfaceGeom = new THREE.BoxGeometry(18.0, 0.4, 18.0);
    const surfaceMat = new THREE.MeshStandardMaterial({
      map: celadonTex,
      roughness: 0.78,
      metalness: 0.04,
    });
    const surface = new THREE.Mesh(surfaceGeom, surfaceMat);
    surface.position.y = -0.2;
    surface.receiveShadow = true;
    this.scene.add(surface);

    // Rosewood outer borders (4 rails)
    const railMat = new THREE.MeshStandardMaterial({
      map: rosewoodTex,
      roughness: 0.35,
      metalness: 0.12,
    });
    const railThickness = 1.05;
    const railHeight = 0.62;
    const innerSpan = 18.0;
    const outerSpan = innerSpan + railThickness * 2;

    const topBottomGeom = new THREE.BoxGeometry(outerSpan, railHeight, railThickness);
    const leftRightGeom = new THREE.BoxGeometry(railThickness, railHeight, innerSpan);

    const northRail = new THREE.Mesh(topBottomGeom, railMat);
    northRail.position.set(0, 0.08, -(innerSpan / 2 + railThickness / 2));
    northRail.receiveShadow = true;
    northRail.castShadow = true;
    this.scene.add(northRail);

    const southRail = new THREE.Mesh(topBottomGeom, railMat);
    southRail.position.set(0, 0.08, innerSpan / 2 + railThickness / 2);
    southRail.receiveShadow = true;
    southRail.castShadow = true;
    this.scene.add(southRail);

    const westRail = new THREE.Mesh(leftRightGeom, railMat);
    westRail.position.set(-(innerSpan / 2 + railThickness / 2), 0.08, 0);
    westRail.receiveShadow = true;
    westRail.castShadow = true;
    this.scene.add(westRail);

    const eastRail = new THREE.Mesh(leftRightGeom, railMat);
    eastRail.position.set(innerSpan / 2 + railThickness / 2, 0.08, 0);
    eastRail.receiveShadow = true;
    eastRail.castShadow = true;
    this.scene.add(eastRail);

    // Subtle brass corner accents
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#cfa44c',
      roughness: 0.28,
      metalness: 0.78,
    });
    const cornerGeom = new THREE.BoxGeometry(1.12, 0.66, 1.12);
    const offset = innerSpan / 2 + railThickness / 2;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const corner = new THREE.Mesh(cornerGeom, brassMat);
        corner.position.set(sx * offset, 0.09, sz * offset);
        this.scene.add(corner);
      }
    }
  }

  private setupCenterCompass(): [THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh] {
    const hubGroup = new THREE.Group();
    hubGroup.position.set(0, 0.03, 0);

    const baseGeom = new THREE.BoxGeometry(2.45, 0.08, 2.45);
    const baseMat = new THREE.MeshStandardMaterial({
      color: '#1b3532',
      roughness: 0.4,
      metalness: 0.25,
    });
    const base = new THREE.Mesh(baseGeom, baseMat);
    base.receiveShadow = true;
    hubGroup.add(base);

    const rimGeom = new THREE.RingGeometry(0.95, 1.05, 32);
    rimGeom.rotateX(-Math.PI / 2);
    const rimMat = new THREE.MeshBasicMaterial({ color: '#d4ab59' });
    const rim = new THREE.Mesh(rimGeom, rimMat);
    rim.position.y = 0.05;
    hubGroup.add(rim);

    // 4 directional turn indicator bars
    const barGeom = new THREE.BoxGeometry(1.05, 0.04, 0.14);
    const arrows: THREE.Mesh[] = [];
    const positions: Array<[number, number, number]> = [
      [0, 1.08, 0],            // Seat 0 (South)
      [1.08, 0, Math.PI / 2],  // Seat 1 (East/Right)
      [0, -1.08, 0],           // Seat 2 (North/Top)
      [-1.08, 0, Math.PI / 2], // Seat 3 (West/Left)
    ];

    for (const [x, z, rotY] of positions) {
      const mat = new THREE.MeshBasicMaterial({ color: '#355c56' });
      const bar = new THREE.Mesh(barGeom, mat);
      bar.position.set(x, 0.055, z);
      bar.rotation.y = rotY;
      hubGroup.add(bar);
      arrows.push(bar);
    }

    this.scene.add(hubGroup);
    return arrows as [THREE.Mesh, THREE.Mesh, THREE.Mesh, THREE.Mesh];
  }

  private createLastDiscardArrow(): THREE.Group {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({
      color: '#ffca45',
      emissive: '#e08b00',
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.4,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 4), mat);
    cone.rotation.x = Math.PI; // Point downward
    cone.position.y = 0.24;
    group.add(cone);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.3, 8), mat);
    stem.position.y = 0.6;
    group.add(stem);

    group.visible = false;
    return group;
  }

  private getFaceMaterial(kind: TileKind, unique = false): THREE.MeshStandardMaterial {
    if (!unique) {
      const cached = this.faceMaterials.get(kind);
      if (cached) return cached;
    }
    const mat = new THREE.MeshStandardMaterial({
      map: this.atlas.getFaceTexture(kind),
      roughness: 0.44,
      metalness: 0.01,
    });
    if (!unique) {
      this.faceMaterials.set(kind, mat);
    }
    return mat;
  }

  private createTileMesh(
    kind: TileKind | null,
    options: { scale?: number; uniqueFaceMat?: boolean } = {},
  ): { group: THREE.Group; faceMat: THREE.MeshStandardMaterial | null } {
    const group = new THREE.Group();
    const scale = options.scale ?? 1;

    const body = new THREE.Mesh(this.tileBodyGeom, this.ivoryMat);
    body.position.y = TILE_D * 0.1;
    body.castShadow = true;
    body.receiveShadow = true;
    group.add(body);

    const back = new THREE.Mesh(this.tileBackGeom, this.jadeBackMat);
    back.position.y = -TILE_D * 0.28;
    back.castShadow = true;
    back.receiveShadow = true;
    group.add(back);

    let faceMat: THREE.MeshStandardMaterial | null = null;
    if (kind !== null && kind >= 0) {
      faceMat = this.getFaceMaterial(kind, options.uniqueFaceMat ?? false);
      const face = new THREE.Mesh(this.tileFaceGeom, faceMat);
      face.position.y = TILE_D * 0.51;
      group.add(face);
    }

    group.scale.setScalar(scale);
    return { group, faceMat };
  }

  /**
   * Renders the complete 3D table from the human player's PlayerObservation
   * (plus full reveal state when game is FINISHED).
   */
  public syncState(
    obs: PlayerObservation,
    fullState: GameState | null,
    canHumanDiscard: boolean,
    tenpaiDiscardTiles?: ReadonlySet<TileKind>,
  ): void {
    this.canHumanDiscard = canHumanDiscard;
    this.hoveredIndex = -1;
    this.selectedIndex = -1;
    this.draggingIndex = -1;
    this.notifyPreview(null);

    // Clear previous seat tile meshes
    for (const g of this.seatGroups) {
      while (g.children.length > 0) {
        g.remove(g.children[0]!);
      }
    }
    this.humanHandTiles = [];

    // Highlight active player on center compass
    for (let i = 0; i < 4; i++) {
      const mat = this.compassArrows[i]!.material as THREE.MeshBasicMaterial;
      mat.color.set(i === obs.currentPlayer && obs.phase !== 'FINISHED' ? '#ffd15c' : '#325a54');
    }

    const revealAllHands = obs.phase === 'FINISHED' && fullState !== null;

    // Determine which discard is the most recent for the bouncing indicator arrow
    let highlightDiscardSeat: PlayerId | null = null;
    if (
      obs.lastAction?.type === 'DISCARD' &&
      obs.players[obs.lastAction.playerId].discards.length > 0
    ) {
      highlightDiscardSeat = obs.lastAction.playerId;
    } else if (obs.pendingTrigger === 'DISCARD' && obs.pendingFromPlayer !== null) {
      highlightDiscardSeat = obs.pendingFromPlayer;
    }

    this.lastDiscardWorldPos = null;

    for (let seat = 0; seat < 4; seat++) {
      const pid = seat as PlayerId;
      const seatGroup = this.seatGroups[pid];
      const pView = obs.players[pid];

      // 1. Discard River (6 tiles per row, centered, mathematically clear of adjacent rivers at corners)
      const riverScale = 0.8;
      const riverStepX = TILE_W * riverScale * 1.035;
      const riverStepZ = TILE_H * riverScale * 1.035;
      const riverStartZ = 2.4;

      pView.discards.forEach((tileKind, idx) => {
        const row = Math.floor(idx / 6);
        const col = idx % 6;
        const { group } = this.createTileMesh(tileKind, { scale: riverScale });
        const x = (col - 2.5) * riverStepX;
        const z = riverStartZ + row * riverStepZ;
        group.position.set(x, (TILE_D * riverScale) / 2 + 0.01, z);
        seatGroup.add(group);

        if (pid === highlightDiscardSeat && idx === pView.discards.length - 1) {
          seatGroup.updateMatrixWorld(true);
          const localPos = new THREE.Vector3(x, TILE_D * riverScale + 0.18, z);
          this.lastDiscardWorldPos = localPos.applyMatrix4(seatGroup.matrixWorld);
        }
      });

      // 2 & 3. Melds + Flowers: centered in one collision-free row (z = 6.22);
      // automatically splits into 2 centered rows (melds z = 6.22, flowers z = 5.34) if too wide!
      const rowScale = 0.76;
      const stepX = TILE_W * rowScale * 1.03;
      const meldGap = 0.16;
      const groupGap = 0.32;

      const meldCount = pView.melds.length;
      const flowerCount = pView.flowers.length;
      const totalMeldTiles = pView.melds.reduce((sum, m) => sum + m.tiles.length, 0);

      const meldsWidth =
        totalMeldTiles > 0
          ? (totalMeldTiles - 1) * stepX + Math.max(0, meldCount - 1) * meldGap
          : 0;
      const flowersWidth = flowerCount > 0 ? (flowerCount - 1) * stepX : 0;
      const combinedWidth =
        meldsWidth > 0 && flowersWidth > 0
          ? flowersWidth + groupGap + meldsWidth + stepX
          : Math.max(meldsWidth, flowersWidth) + (totalMeldTiles + flowerCount > 0 ? stepX : 0);

      // Keep |x| <= 4.25 so corner seats NEVER clip with neighbors' rotated rows!
      const useTwoRows = meldsWidth > 0 && flowersWidth > 0 && combinedWidth > 8.4;

      // Render Flowers
      if (flowerCount > 0) {
        const flowerZ = useTwoRows ? 5.34 : 6.22;
        const flowerStartX = useTwoRows
          ? -flowersWidth / 2
          : -(combinedWidth - stepX) / 2;

        pView.flowers.forEach((f, idx) => {
          const { group } = this.createTileMesh(f, { scale: rowScale });
          const x = flowerStartX + idx * stepX;
          group.position.set(x, (TILE_D * rowScale) / 2 + 0.01, flowerZ);
          seatGroup.add(group);
        });
      }

      // Render Melds
      if (meldCount > 0) {
        const meldZ = 6.22;
        let cursorX = useTwoRows
          ? -meldsWidth / 2
          : flowerCount > 0
            ? -(combinedWidth - stepX) / 2 + flowersWidth + stepX + groupGap
            : -meldsWidth / 2;

        for (const meld of pView.melds) {
          const isConcealedOpponent = meld.type === 'AN_GANG' && pid !== 0 && !revealAllHands;
          const tilesToRender =
            meld.type === 'AN_GANG' && revealAllHands && fullState
              ? fullState.players[pid].melds.find((m) => m.type === 'AN_GANG')?.tiles ?? meld.tiles
              : meld.tiles;

          for (let i = 0; i < tilesToRender.length; i++) {
            const t = tilesToRender[i]!;
            const faceDown = isConcealedOpponent || (meld.type === 'AN_GANG' && (i === 0 || i === 3));
            const { group } = this.createTileMesh(faceDown ? null : t, { scale: rowScale });
            if (faceDown) {
              group.rotation.z = Math.PI; // Flip upside down so jade back faces up
            }
            group.position.set(cursorX, (TILE_D * rowScale) / 2 + 0.01, meldZ);
            seatGroup.add(group);
            cursorX += stepX;
          }
          cursorX += meldGap;
        }
      }

      // 4. Hand Tiles
      if (pid === 0) {
        this.renderHumanHand(obs, seatGroup, tenpaiDiscardTiles);
      } else {
        this.renderOpponentHand(
          pid,
          pView.handCount,
          revealAllHands && fullState ? fullState.players[pid].hand : null,
          seatGroup,
        );
      }
    }

    // Update bouncing arrow visibility
    this.lastDiscardArrow.visible = this.lastDiscardWorldPos !== null;

    // Update ChengBao warning lines
    this.updateChengBaoLines(obs.feedMatrix, obs.config.chengBaoThreshold);
  }

  private renderHumanHand(
    obs: PlayerObservation,
    seatGroup: THREE.Group,
    tenpaiDiscardTiles?: ReadonlySet<TileKind>,
  ): void {
    const hand = [...obs.myHand];
    let hasDrawnGap = false;

    // Move the actual newly drawn tile to the far right with a visual gap
    if (obs.myLastDrawnTile !== null && hand.length % 3 === 2) {
      const drawnIdx = hand.lastIndexOf(obs.myLastDrawnTile);
      if (drawnIdx !== -1) {
        hand.splice(drawnIdx, 1);
        hand.push(obs.myLastDrawnTile);
        hasDrawnGap = true;
      }
    }

    const scale = 1.06;
    const stepX = TILE_W * scale * 1.035;
    const totalWidth = (hand.length - 1) * stepX + (hasDrawnGap ? 0.32 : 0);
    const startX = -totalWidth / 2;
    const handZ = 7.75;
    const baseY = 0.66;

    hand.forEach((tileKind, idx) => {
      const { group, faceMat } = this.createTileMesh(tileKind, {
        scale,
        uniqueFaceMat: true,
      });

      const gap = hasDrawnGap && idx === hand.length - 1 ? 0.34 : 0;
      const x = startX + idx * stepX + gap;

      // Tilt hand tiles upward toward the 40° camera (face on +Y rotated ~68° toward +Z)
      group.rotation.x = Math.PI * 0.34;
      group.position.set(x, baseY, handZ);
      group.userData = { handIndex: idx, tileKind };

      // Subtle jade-gold indicator dot above tiles that lead to 听牌 if discarded
      if (tenpaiDiscardTiles?.has(tileKind)) {
        const dot = new THREE.Mesh(this.tenpaiDotGeom, this.tenpaiDotMat);
        dot.position.set(0, TILE_D * 0.56, -TILE_H * 0.62);
        group.add(dot);
      }

      seatGroup.add(group);

      if (faceMat) {
        this.humanHandTiles.push({
          group,
          tileKind,
          basePos: new THREE.Vector3(x, baseY, handZ),
          targetLift: 0,
          currentLift: 0,
          faceMat,
        });
      }
    });
  }

  private renderOpponentHand(
    _pid: PlayerId,
    handCount: number,
    revealedTiles: TileKind[] | null,
    seatGroup: THREE.Group,
  ): void {
    const scale = 0.88;
    const stepX = TILE_W * scale * 1.03;
    const totalWidth = (handCount - 1) * stepX;
    const startX = -totalWidth / 2;
    const handZ = 7.45;

    for (let i = 0; i < handCount; i++) {
      const tileKind = revealedTiles ? (revealedTiles[i] ?? null) : null;
      const { group } = this.createTileMesh(tileKind, { scale });

      if (revealedTiles) {
        // Revealed flat face-up at end of round
        group.position.set(startX + i * stepX, (TILE_D * scale) / 2 + 0.01, handZ);
      } else {
        // Standing upright with jade back facing center/camera
        group.rotation.x = -Math.PI / 2;
        group.position.set(startX + i * stepX, (TILE_H * scale) / 2 + 0.01, handZ);
      }

      seatGroup.add(group);
    }
  }

  private getFlowerLocalPosition(flowerIndex: number, scale: number): THREE.Vector3 {
    const stepX = TILE_W * scale * 1.03;
    const x = (flowerIndex - 1.5) * stepX;
    return new THREE.Vector3(x, (TILE_D * scale) / 2 + 0.01, 6.22);
  }

  /**
   * Triggers a 3D flower replacement flight animation + particle burst.
   */
  public triggerFlowerEffect(seatId: PlayerId, flowerKind: TileKind, flowerIndex: number): void {
    const seatGroup = this.seatGroups[seatId];
    seatGroup.updateMatrixWorld(true);

    const startLocal = new THREE.Vector3(0, 0.9, 6.4);
    const flowerScale = 0.76;
    const endLocal = this.getFlowerLocalPosition(flowerIndex, flowerScale);

    const start = startLocal.applyMatrix4(seatGroup.matrixWorld);
    const end = endLocal.applyMatrix4(seatGroup.matrixWorld);

    const { group } = this.createTileMesh(flowerKind, { scale: 0.9 });
    group.position.copy(start);
    this.vfxGroup.add(group);

    this.flyingFlowers.push({
      mesh: group,
      start,
      end,
      elapsed: 0,
      duration: 0.52,
    });
  }

  private spawnSparkBurst(origin: THREE.Vector3): void {
    const geom = new THREE.OctahedronGeometry(0.11, 0);
    for (let i = 0; i < 14; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#ffd866' : '#5ef2c2',
        transparent: true,
        opacity: 1,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.copy(origin);
      this.vfxGroup.add(mesh);

      const angle = (i / 14) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 1.6 + Math.random() * 1.8;
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(Math.cos(angle) * speed, 2.2 + Math.random() * 1.8, Math.sin(angle) * speed),
        life: 0,
        maxLife: 0.55 + Math.random() * 0.2,
      });
    }
  }

  /**
   * Draws glowing crimson warning arcs between players with feedMatrix >= threshold - 1.
   */
  private updateChengBaoLines(
    feedMatrix: readonly (readonly number[])[],
    threshold: number,
  ): void {
    for (const entry of this.chengBaoLines) {
      this.chengBaoGroup.remove(entry.mesh);
      entry.mesh.geometry.dispose();
      entry.mat.dispose();
    }
    this.chengBaoLines = [];
    if (threshold <= 0) return;

    const seatAnchor = (pid: PlayerId): THREE.Vector3 => {
      const angle = pid * (Math.PI / 2);
      const local = new THREE.Vector3(0, 0.25, 6.0);
      return local.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    };

    for (let a = 0; a < 4; a++) {
      for (let b = 0; b < 4; b++) {
        if (a === b) continue;
        const count = feedMatrix[a]?.[b] ?? 0;
        if (count < threshold - 1) continue;

        const locked = count >= threshold;
        const pA = seatAnchor(a as PlayerId);
        const pB = seatAnchor(b as PlayerId);
        const mid = pA.clone().add(pB).multiplyScalar(0.5);
        mid.y = locked ? 1.35 : 0.95;

        const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB);
        const geom = new THREE.TubeGeometry(curve, 28, locked ? 0.085 : 0.055, 8, false);
        const mat = new THREE.MeshBasicMaterial({
          color: locked ? '#ff2a2a' : '#ff5a36',
          transparent: true,
          opacity: locked ? 0.92 : 0.65,
        });
        const mesh = new THREE.Mesh(geom, mat);
        this.chengBaoGroup.add(mesh);
        this.chengBaoLines.push({ mesh, mat, locked });
      }
    }
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('resize', this.handleResize);
  }

  private pickHandTileIndex(clientX: number, clientY: number): number {
    if (this.humanHandTiles.length === 0) return -1;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const meshes = this.humanHandTiles.map((e) => e.group);
    const hits = this.raycaster.intersectObjects(meshes, true);
    if (hits.length === 0) return -1;

    let obj: THREE.Object3D | null = hits[0]!.object;
    while (obj) {
      if (typeof obj.userData?.handIndex === 'number') {
        return obj.userData.handIndex as number;
      }
      obj = obj.parent;
    }
    return -1;
  }

  private notifyPreview(tile: TileKind | null): void {
    if (tile === this.lastPreviewTile) return;
    this.lastPreviewTile = tile;
    this.callbacks.onTilePreview?.(tile);
  }

  private readonly onPointerMove = (e: PointerEvent): void => {
    if (this.draggingIndex !== -1 && this.canHumanDiscard) {
      const deltaY = e.clientY - this.dragStartY;
      if (deltaY < -38) {
        const entry = this.humanHandTiles[this.draggingIndex];
        this.draggingIndex = -1;
        if (entry) {
          this.callbacks.onTileDiscard(entry.tileKind);
        }
        return;
      }
    }

    const idx = this.pickHandTileIndex(e.clientX, e.clientY);
    this.hoveredIndex = idx;
    this.renderer.domElement.style.cursor =
      idx !== -1 && this.canHumanDiscard ? 'pointer' : 'default';

    if (this.canHumanDiscard) {
      const activeIdx = idx !== -1 ? idx : this.selectedIndex;
      const activeTile = activeIdx !== -1 ? (this.humanHandTiles[activeIdx]?.tileKind ?? null) : null;
      this.notifyPreview(activeTile);
    }
  };

  private readonly onPointerDown = (e: PointerEvent): void => {
    if (!this.canHumanDiscard) return;
    const idx = this.pickHandTileIndex(e.clientX, e.clientY);
    if (idx === -1) {
      this.selectedIndex = -1;
      this.notifyPreview(null);
      return;
    }

    const now = performance.now();
    // Double-click or tapping an already-selected tile discards it!
    if (idx === this.selectedIndex || (idx === this.lastTapIndex && now - this.lastTapTime < 360)) {
      const entry = this.humanHandTiles[idx];
      this.selectedIndex = -1;
      this.draggingIndex = -1;
      this.notifyPreview(null);
      if (entry) {
        this.callbacks.onTileDiscard(entry.tileKind);
      }
      return;
    }

    this.selectedIndex = idx;
    this.draggingIndex = idx;
    this.dragStartY = e.clientY;
    this.lastTapIndex = idx;
    this.lastTapTime = now;
    this.notifyPreview(this.humanHandTiles[idx]?.tileKind ?? null);
    this.callbacks.onTileSelect();
  };

  private readonly onPointerUp = (): void => {
    this.draggingIndex = -1;
  };

  /**
   * Responsive ~40° oblique perspective camera adapting to desktop landscape,
   * mobile landscape, and mobile portrait touch screens.
   */
  public readonly handleResize = (): void => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);

    this.camera.aspect = aspect;

    if (aspect >= 1.35) {
      // Desktop / wide landscape (~40.5° oblique angle, framed for 18x18 table)
      this.camera.fov = 38;
      this.camera.position.set(0, 15.2, 17.8);
      this.camera.lookAt(0, -0.35, 1.05);
    } else if (aspect >= 0.95) {
      // Square / tablet
      this.camera.fov = 43;
      this.camera.position.set(0, 17.0, 19.6);
      this.camera.lookAt(0, -0.3, 1.0);
    } else {
      // Mobile portrait: zoom out slightly so all 14 bottom hand tiles fit cleanly
      const scale = Math.min(1.55, 1.08 / Math.max(0.45, aspect));
      this.camera.fov = 46;
      this.camera.position.set(0, 15.6 * scale, 18.0 * scale);
      this.camera.lookAt(0, -0.2, 1.25);
    }

    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private startLoop(): void {
    const tick = (): void => {
      if (this.disposed) return;
      this.rafId = requestAnimationFrame(tick);

      const dt = Math.min(0.05, this.clock.getDelta());
      const elapsed = this.clock.elapsedTime;

      // 1. Animate human hand hover / selection lift & golden highlight
      this.humanHandTiles.forEach((entry, idx) => {
        const isSelected = idx === this.selectedIndex;
        const isHovered = idx === this.hoveredIndex && this.canHumanDiscard;
        entry.targetLift = isSelected ? 0.44 : isHovered ? 0.22 : 0;
        entry.currentLift += (entry.targetLift - entry.currentLift) * Math.min(1, dt * 16);
        entry.group.position.y = entry.basePos.y + entry.currentLift;
        entry.group.position.z = entry.basePos.z - entry.currentLift * 0.35;

        if (isSelected) {
          entry.faceMat.emissive.set('#6e4f00');
          entry.faceMat.emissiveIntensity = 0.35;
        } else if (isHovered) {
          entry.faceMat.emissive.set('#3d3200');
          entry.faceMat.emissiveIntensity = 0.22;
        } else {
          entry.faceMat.emissive.set('#000000');
          entry.faceMat.emissiveIntensity = 0;
        }
      });

      // 2. Bouncing last-discard indicator arrow
      if (this.lastDiscardWorldPos) {
        this.lastDiscardArrow.position.set(
          this.lastDiscardWorldPos.x,
          this.lastDiscardWorldPos.y + 0.32 + Math.sin(elapsed * 6.5) * 0.16,
          this.lastDiscardWorldPos.z,
        );
        this.lastDiscardArrow.rotation.y = elapsed * 2.2;
      }

      // 3. Flying flower replacement arcs
      for (let i = this.flyingFlowers.length - 1; i >= 0; i--) {
        const anim = this.flyingFlowers[i]!;
        anim.elapsed += dt;
        const t = Math.min(1, anim.elapsed / anim.duration);
        const pos = new THREE.Vector3().lerpVectors(anim.start, anim.end, t);
        pos.y += Math.sin(t * Math.PI) * 2.8;
        anim.mesh.position.copy(pos);
        anim.mesh.rotation.y = t * Math.PI * 2;

        if (t >= 1) {
          this.spawnSparkBurst(anim.end);
          this.vfxGroup.remove(anim.mesh);
          this.flyingFlowers.splice(i, 1);
        }
      }

      // 4. Spark particles
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i]!;
        p.life += dt;
        p.vel.y -= 7.5 * dt;
        p.mesh.position.addScaledVector(p.vel, dt);
        const ratio = 1 - p.life / p.maxLife;
        (p.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, ratio);
        p.mesh.scale.setScalar(Math.max(0.01, ratio));

        if (p.life >= p.maxLife) {
          this.vfxGroup.remove(p.mesh);
          (p.mesh.material as THREE.MeshBasicMaterial).dispose();
          this.particles.splice(i, 1);
        }
      }

      // 5. Pulse ChengBao warning arcs
      for (const line of this.chengBaoLines) {
        if (!line.locked) {
          line.mat.opacity = 0.28 + (Math.sin(elapsed * 5.2) * 0.5 + 0.5) * 0.62;
        }
      }

      this.renderer.render(this.scene, this.camera);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('resize', this.handleResize);

    this.atlas.dispose();
    this.tileBodyGeom.dispose();
    this.tileBackGeom.dispose();
    this.tileFaceGeom.dispose();
    this.ivoryMat.dispose();
    this.jadeBackMat.dispose();
    for (const m of this.faceMaterials.values()) m.dispose();
    this.renderer.dispose();
    dom.remove();
  }
}
