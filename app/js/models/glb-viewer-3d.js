import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

/**
 * 國中知識群島 — Three.js GLB 3D 實體模型檢視器與 145 模型館
 * 支援全部 145 個 TRELLIS.2 產出之 PBR GLB 檔案，並對應全科 43 單元。
 */

const MANIFEST_URL = 'assets/models/manifest.json';

export const UNIT_MODEL_MAP = {
  MATH_7_1_1: ['MAT-001', 'MAT-002'],
  MATH_7_1_2: ['MAT-001', 'MAT-002', 'MAT-004'],
  MATH_7_1_3: ['MAT-005', 'MAT-004'],
  MATH_7_1_4: ['MAT-006', 'MAT-009'],
  MATH_7_1_5: ['MAT-003'],
  MATH_7_1_6: ['MAT-005'],
  MATH_8_2_1: ['MAT-007'],
  MATH_8_2_2: ['MAT-007', 'MAT-004'],
  MATH_8_2_3: ['MAT-013', 'MAT-002'],
  MATH_8_2_4: ['MAT-007'],
  MATH_8_2_5: ['MAT-008'],
  MATH_8_2_6: ['MAT-011', 'MAT-012', 'MAT-016'],
  MATH_8_2_7: ['MAT-009', 'MAT-004'],
  MATH_9_3_1: ['MAT-012', 'MAT-013'],
  MATH_9_3_2: ['MAT-014'],
  MATH_9_3_3: ['MAT-012', 'MAT-015'],
  MATH_9_3_4: ['MAT-010'],
  MATH_9_3_5: ['MAT-017', 'MAT-018'],
  SCI_7_1_1: ['NAT-BIO-001', 'NAT-BIO-015', 'NAT-BIO-002'],
  SCI_7_1_2: ['NAT-BIO-003', 'NAT-BIO-004', 'NAT-BIO-005'],
  SCI_7_1_3: ['NAT-BIO-006', 'NAT-BIO-007'],
  SCI_7_1_4: ['NAT-BIO-008', 'NAT-BIO-009'],
  SCI_7_1_5: ['NAT-BIO-010', 'NAT-BIO-011', 'NAT-BIO-012'],
  SCI_7_1_6: ['NAT-BIO-013', 'NAT-BIO-014'],
  SCI_8_2_1: ['NAT-CHE-001', 'NAT-CHE-002', 'NAT-CHE-003', 'NAT-PHY-006'],
  SCI_8_2_2: ['NAT-PHY-013', 'NAT-PHY-012', 'NAT-PHY-011', 'NAT-PHY-009', 'NAT-PHY-010'],
  SCI_8_2_3: ['NAT-CHE-011', 'NAT-CHE-001', 'NAT-CHE-012'],
  SCI_8_2_4: ['NAT-CHE-007', 'NAT-CHE-004', 'NAT-CHE-005', 'NAT-CHE-006', 'NAT-CHE-008'],
  SCI_8_2_5: ['NAT-CHE-009', 'NAT-CHE-010'],
  SCI_9_3_1: ['NAT-PHY-003', 'NAT-PHY-001', 'NAT-PHY-002', 'NAT-PHY-004', 'NAT-PHY-005'],
  SCI_9_3_2: ['NAT-PHY-008', 'NAT-PHY-007'],
  SCI_9_3_3: ['NAT-PHY-016', 'NAT-PHY-015', 'NAT-PHY-014', 'NAT-PHY-017', 'NAT-PHY-018'],
  SCI_9_3_4: ['NAT-EAR-002', 'NAT-EAR-001', 'NAT-EAR-003', 'NAT-EAR-004', 'NAT-EAR-005', 'NAT-EAR-006'],
  SCI_9_3_5: ['NAT-EAR-007', 'NAT-EAR-008', 'NAT-EAR-009', 'NAT-EAR-010'],
  SOC_G1_C3: ['GEO-006', 'GEO-002', 'CIV-008'],
  SOC_7_G2: ['GEO-007', 'GEO-001', 'GEO-003'],
  SOC_8_G3: ['GEO-003', 'GEO-008', 'GEO-009', 'GEO-010'],
  SOC_7_H1: ['HIS-002', 'HIS-003', 'HIS-004', 'HIS-005'],
  SOC_8_H2: ['HIS-006', 'HIS-007', 'HIS-008'],
  SOC_9_H3: ['HIS-009', 'HIS-010', 'HIS-011', 'HIS-012'],
  SOC_7_C1: ['CIV-004', 'CIV-001', 'CIV-002', 'CIV-003'],
  SOC_8_C2: ['CIV-005', 'CIV-006', 'CIV-007'],
  SOC_9_REVIEW: ['CIV-009', 'CIV-010', 'CIV-011', 'GEO-004', 'GEO-005', 'HIS-001'],
  'CHI-001': ['CHI-001'], 'CHI-002': ['CHI-002'], 'CHI-003': ['CHI-003'], 'CHI-004': ['CHI-004'],
  'CHI-005': ['CHI-005'], 'CHI-006': ['CHI-006'], 'CHI-007': ['CHI-007'], 'CHI-008': ['CHI-008'],
  'CHI-009': ['CHI-009'], 'CHI-010': ['CHI-010'], 'CHI-011': ['CHI-011'], 'CHI-012': ['CHI-012'],
  'ENG-001': ['ENG-001'], 'ENG-002': ['ENG-002'], 'ENG-003': ['ENG-003'], 'ENG-004': ['ENG-004'],
  'ENG-005': ['ENG-005'], 'ENG-006': ['ENG-006'], 'ENG-007': ['ENG-007'], 'ENG-008': ['ENG-008'],
  'ENG-009': ['ENG-009'], 'ENG-010': ['ENG-010'],
  'TEC-001': ['TEC-001'], 'TEC-002': ['TEC-002'], 'TEC-003': ['TEC-003'], 'TEC-004': ['TEC-004'], 'TEC-005': ['TEC-005'],
  'ART-001': ['ART-001'], 'ART-002': ['ART-002'], 'ART-003': ['ART-003'], 'ART-004': ['ART-004'],
  'HPE-001': ['HPE-001'], 'HPE-002': ['HPE-002'], 'HPE-003': ['HPE-003'], 'HPE-004': ['HPE-004'],
  'INT-001': ['INT-001'], 'INT-002': ['INT-002'], 'INT-003': ['INT-003'], 'INT-004': ['INT-004']
};

const BG_THEMES = {
  paper: { label: '📜 手札紙底', bg: 0xF3EEE2, grid1: 0xC8BFA8, grid2: 0xDED7C5, dark: false },
  studio: { label: '☀ 棚燈白底', bg: 0xF6F8FA, grid1: 0xCBD5E1, grid2: 0xE2E8F0, dark: false },
  dark: { label: '🌗 深色展台', bg: 0x182028, grid1: 0x3A4A5C, grid2: 0x26323F, dark: true }
};

/**
 * 關鍵 GLB 模型的精準構造標註（座標對應標準化後的 GLB 空間，高約 1.68、底面 y≈0.02）
 */
export const MODEL_ANNOTATIONS = {
  'NAT-BIO-015': [
    { label: '細胞核', target: [0.05, 0.55, 0.15], color: '#F472B6' },
    { label: '大型中央液胞', target: [-0.05, 0.55, -0.18], color: '#38BDF8' },
    { label: '粒線體', target: [-0.30, 0.55, -0.16], color: '#FB923C' },
    { label: '葉綠體', target: [0.42, 0.55, 0.15], color: '#4ADE80' },
    { label: '細胞膜', target: [-0.54, 0.55, 0.22], color: '#FACC15' },
    { label: '纖維素細胞壁', target: [0.60, 0.55, 0.36], color: '#22C55E' }
  ],
  'NAT-BIO-001': [
    { label: '細胞核（遺傳中樞）', target: [-0.14, 0.90, -0.14], color: '#F472B6' },
    { label: '內質網', target: [-0.16, 0.90, 0.14], color: '#38BDF8' },
    { label: '粒線體（能量工廠）', target: [-0.46, 0.90, 0.30], color: '#FB923C' },
    { label: '高基氏體', target: [0.38, 0.90, -0.02], color: '#E879F9' },
    { label: '細胞膜（無細胞壁）', target: [0.68, 0.90, 0.14], color: '#FACC15' }
  ],
  'NAT-BIO-002': [
    { label: '磷脂質雙層細胞膜', target: [0.0, 0.85, 0.10], color: '#FACC15' },
    { label: '運輸蛋白通道', target: [0.32, 0.85, 0.16], color: '#38BDF8' },
    { label: '擴散／滲透分子', target: [-0.32, 0.85, 0.10], color: '#4ADE80' }
  ],
  'NAT-BIO-006': [
    { label: '主動脈（充氧血）', target: [0.16, 1.35, 0.14], color: '#FB7185' },
    { label: '肺動脈（缺氧血）', target: [-0.18, 1.20, 0.14], color: '#60A5FA' },
    { label: '左心室（壁最厚）', target: [0.24, 0.58, 0.24], color: '#F43F5E' },
    { label: '右心室', target: [-0.24, 0.58, 0.24], color: '#38BDF8' }
  ],
  'NAT-PHY-013': [
    { label: '凸透鏡（會聚光線）', target: [0.0, 0.78, 0.08], color: '#38BDF8' },
    { label: '折射光軸與焦點', target: [0.38, 0.70, 0.12], color: '#FACC15' }
  ],
  'NAT-PHY-016': [
    { label: '電源供應端', target: [-0.42, 0.42, 0.22], color: '#FACC15' },
    { label: '串／並聯負載元件', target: [0.36, 0.42, 0.20], color: '#38BDF8' }
  ],
  'GEO-006': [
    { label: '中央山脈主脊', target: [0.0, 0.35, 0.0], color: '#FACC15' },
    { label: '東側迎風坡（多雨）', target: [0.45, 0.35, 0.12], color: '#38BDF8' },
    { label: '西側背風坡（焚風區）', target: [-0.45, 0.35, 0.12], color: '#FB923C' }
  ],
  'NAT-EAR-002': [
    { label: '板塊聚合擠壓帶', target: [-0.28, 0.95, 0.18], color: '#FACC15' },
    { label: '岩漿侵入／火山活動', target: [0.28, 0.95, 0.15], color: '#FB7185' }
  ],
  'NAT-EAR-007': [
    { label: '日地月軌道平面', target: [0.0, 0.85, 0.0], color: '#FACC15' },
    { label: '月球公轉與盈虧', target: [0.45, 0.85, 0.16], color: '#38BDF8' }
  ]
};

/**
 * 在 canvasBox 上建立「高對比雙層描邊 SVG 指示線 + 防裁切 HTML 標牌」投影圖層
 * - 透過 snapToMesh(meshRoot) 將每個錨點以 Raycaster 精準貼合到真實 3D 模型表面，旋轉 360° 絕不偏移。
 * - 動態依旋轉後的 2D 畫面座標分左右兩側並上下自動排開，線條不打結、手機不裁切。
 */
export function createProjectedCalloutLayer(canvasBox, camera, anchorGroup, opts = {}) {
  let darkBg = !!opts.darkBg;
  let visible = opts.visible !== false;
  let activeAnchor = anchorGroup || null;
  let items = [];

  const layer = document.createElement('div');
  layer.className = 'glb-callout-layer';
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('class', 'glb-callout-svg');
  layer.appendChild(svg);
  canvasBox.appendChild(layer);

  const tmpVec = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const downDir = new THREE.Vector3(0, -1, 0);

  function clearDom() {
    svg.innerHTML = '';
    layer.querySelectorAll('.glb-callout-badge').forEach((el) => el.remove());
    items = [];
  }

  function setAnchor(group) {
    activeAnchor = group || null;
  }

  function setAnnotations(list) {
    clearDom();
    if (!Array.isArray(list) || list.length === 0) return;

    items = list.map((cfg) => {
      const color = cfg.color || '#FACC15';
      const haloLine = document.createElementNS(svgNS, 'polyline');
      haloLine.setAttribute('fill', 'none');
      haloLine.setAttribute('stroke-width', '5');
      haloLine.setAttribute('stroke-linecap', 'round');
      haloLine.setAttribute('stroke-linejoin', 'round');

      const mainLine = document.createElementNS(svgNS, 'polyline');
      mainLine.setAttribute('fill', 'none');
      mainLine.setAttribute('stroke', color);
      mainLine.setAttribute('stroke-width', '2.5');
      mainLine.setAttribute('stroke-linecap', 'round');
      mainLine.setAttribute('stroke-linejoin', 'round');

      const pinOuter = document.createElementNS(svgNS, 'circle');
      pinOuter.setAttribute('r', '7');

      const pinInner = document.createElementNS(svgNS, 'circle');
      pinInner.setAttribute('r', '4.2');
      pinInner.setAttribute('fill', color);

      svg.appendChild(haloLine);
      svg.appendChild(mainLine);
      svg.appendChild(pinOuter);
      svg.appendChild(pinInner);

      const badge = document.createElement('div');
      badge.className = 'glb-callout-badge';
      badge.style.borderColor = color;
      badge.innerHTML = `<span class="glb-callout-dot" style="background:${color};"></span><span>${cfg.label}</span>`;
      layer.appendChild(badge);

      return {
        cfg,
        rawPos: new THREE.Vector3(cfg.target[0], cfg.target[1], cfg.target[2]),
        localPos: new THREE.Vector3(cfg.target[0], cfg.target[1], cfg.target[2]),
        haloLine,
        mainLine,
        pinOuter,
        pinInner,
        badge
      };
    });
    updateTheme(darkBg);
  }

  /**
   * 掃描真實 GLB 網格頂點，自動區分：
   * - 平放／俯視型模型（細胞、地形、電路等）：焊接到該 (x, z) 處最高的可見頂面頂點。
   * - 直立正面型模型（如心臟）：焊接到最接近目標 3D 座標的表面頂點，不會誤吸到頂部上緣。
   */
  function snapToMesh(meshRoot) {
    if (!meshRoot || items.length === 0) return;
    meshRoot.updateMatrixWorld(true);
    if (activeAnchor) activeAnchor.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(meshRoot);
    const size = new THREE.Vector3();
    box.getSize(size);
    const isVertical = size.y > Math.max(size.x, size.z) * 0.85;

    const targetsWorld = items.map((it) => {
      const p = it.rawPos.clone();
      if (activeAnchor) activeAnchor.localToWorld(p);
      return p;
    });

    const radiusSq = 0.08 * 0.08;
    const bestTop = items.map(() => ({ y: -Infinity, pt: null }));
    const bestNear = items.map(() => ({ dSq: Infinity, pt: null }));
    const v = new THREE.Vector3();

    meshRoot.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry || !obj.geometry.attributes || !obj.geometry.attributes.position) return;
      const pos = obj.geometry.attributes.position;
      const mat = obj.matrixWorld;
      const count = pos.count;
      const step = Math.max(1, Math.floor(count / 45000));
      for (let i = 0; i < count; i += step) {
        v.fromBufferAttribute(pos, i).applyMatrix4(mat);
        for (let j = 0; j < targetsWorld.length; j++) {
          const t = targetsWorld[j];
          const dx = v.x - t.x;
          const dy = v.y - t.y;
          const dz = v.z - t.z;
          if (isVertical) {
            const dSq3 = dx * dx + dy * dy + dz * dz;
            if (dSq3 < bestNear[j].dSq) {
              bestNear[j].dSq = dSq3;
              bestNear[j].pt = v.clone();
            }
          } else {
            const dSqXZ = dx * dx + dz * dz;
            if (dSqXZ <= radiusSq && v.y > bestTop[j].y) {
              bestTop[j].y = v.y;
              bestTop[j].pt = v.clone();
            }
            if (dSqXZ < bestNear[j].dSq) {
              bestNear[j].dSq = dSqXZ;
              bestNear[j].pt = v.clone();
            }
          }
        }
      }
    });

    for (let j = 0; j < items.length; j++) {
      const chosen = isVertical ? bestNear[j].pt : (bestTop[j].pt || bestNear[j].pt);
      if (chosen) {
        if (!isVertical) chosen.y += 0.008;
        if (activeAnchor) activeAnchor.worldToLocal(chosen);
        items[j].localPos.copy(chosen);
      } else {
        items[j].localPos.copy(items[j].rawPos);
      }
    }
    update();
  }

  function updateTheme(isDark) {
    darkBg = !!isDark;
    const haloStroke = darkBg ? 'rgba(8, 12, 18, 0.92)' : 'rgba(255, 255, 255, 0.96)';
    const pinRing = darkBg ? '#FFFFFF' : '#1E252B';
    for (const it of items) {
      it.haloLine.setAttribute('stroke', haloStroke);
      it.pinOuter.setAttribute('fill', pinRing);
      it.badge.classList.toggle('is-dark-stage', darkBg);
    }
  }

  function setVisible(v) {
    visible = !!v;
    layer.style.display = visible ? 'block' : 'none';
    if (visible) update();
  }

  function update() {
    if (!visible || items.length === 0) return;
    const w = canvasBox.clientWidth || 360;
    const h = canvasBox.clientHeight || 420;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

    camera.updateMatrixWorld();
    if (activeAnchor) activeAnchor.updateMatrixWorld(true);

    const padX = 8;
    const topSafe = 46;
    const bottomSafe = h - 10;
    const minGap = 28;

    const leftSide = [];
    const rightSide = [];

    for (const it of items) {
      tmpVec.copy(it.localPos);
      if (activeAnchor) activeAnchor.localToWorld(tmpVec);
      tmpVec.project(camera);

      const behind = tmpVec.z > 1 || tmpVec.z < -1;
      const tx = (tmpVec.x * 0.5 + 0.5) * w;
      const ty = (-tmpVec.y * 0.5 + 0.5) * h;

      const showItem = !behind && tx >= -20 && tx <= w + 20 && ty >= -10 && ty <= h + 20;
      const disp = showItem ? '' : 'none';
      it.haloLine.style.display = disp;
      it.mainLine.style.display = disp;
      it.pinOuter.style.display = disp;
      it.pinInner.style.display = disp;
      it.badge.style.display = disp;
      if (!showItem) continue;

      const entry = { it, tx, ty, bw: it.badge.offsetWidth || 96, bh: it.badge.offsetHeight || 24 };
      if (tx >= w * 0.5) rightSide.push(entry);
      else leftSide.push(entry);
    }

    function layoutSide(entries, isRight) {
      entries.sort((a, b) => a.ty - b.ty);
      let prevBottom = topSafe - 4;
      for (const e of entries) {
        // 優先靠近錨點高度，但自動避免重疊
        let by = Math.max(topSafe, Math.min(bottomSafe - e.bh, e.ty - e.bh / 2 - 22));
        if (by < prevBottom + 6) by = prevBottom + 6;
        e.by = by;
        prevBottom = by + Math.max(e.bh, minGap - 4);
      }
      // 若底部超出畫布，整體往上回推
      if (entries.length > 0) {
        const last = entries[entries.length - 1];
        const overflow = (last.by + last.bh) - bottomSafe;
        if (overflow > 0) {
          for (const e of entries) e.by = Math.max(topSafe, e.by - overflow);
        }
      }

      for (const e of entries) {
        const bx = isRight ? Math.max(padX, w - e.bw - padX) : padX;
        e.it.badge.style.left = `${bx}px`;
        e.it.badge.style.top = `${e.by}px`;

        const anchorX = isRight ? bx : bx + e.bw;
        const anchorY = e.by + e.bh / 2;
        const elbowX = isRight ? Math.max(e.tx + 8, bx - 12) : Math.min(e.tx - 8, bx + e.bw + 12);
        const pts = `${e.tx.toFixed(1)},${e.ty.toFixed(1)} ${elbowX.toFixed(1)},${anchorY.toFixed(1)} ${anchorX.toFixed(1)},${anchorY.toFixed(1)}`;

        e.it.haloLine.setAttribute('points', pts);
        e.it.mainLine.setAttribute('points', pts);
        e.it.pinOuter.setAttribute('cx', e.tx.toFixed(1));
        e.it.pinOuter.setAttribute('cy', e.ty.toFixed(1));
        e.it.pinInner.setAttribute('cx', e.tx.toFixed(1));
        e.it.pinInner.setAttribute('cy', e.ty.toFixed(1));
      }
    }

    layoutSide(leftSide, false);
    layoutSide(rightSide, true);
  }

  function dispose() {
    clearDom();
    if (layer.parentNode) layer.parentNode.removeChild(layer);
  }

  return { setAnchor, setAnnotations, snapToMesh, updateTheme, setVisible, update, dispose };
}

let manifestCache = null;
let manifestPromise = null;

export async function loadManifest() {
  if (manifestCache) return manifestCache;
  if (!manifestPromise) {
    manifestPromise = fetch(MANIFEST_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`無法載入模型清單 (${res.status})`);
        return res.json();
      })
      .then((data) => {
        const models = Array.isArray(data.models) ? data.models : [];
        const byId = new Map();
        for (const m of models) byId.set(m.unit_id, m);
        manifestCache = { count: models.length, models, byId };
        return manifestCache;
      })
      .catch((err) => {
        manifestPromise = null;
        throw err;
      });
  }
  return manifestPromise;
}

function disposeObject3D(root) {
  if (!root) return;
  const geos = new Set();
  const mats = new Set();
  const texs = new Set();
  root.traverse((obj) => {
    if (obj.geometry && !geos.has(obj.geometry)) {
      geos.add(obj.geometry);
      obj.geometry.dispose();
    }
    if (obj.material) {
      const list = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of list) {
        if (!m || mats.has(m)) continue;
        mats.add(m);
        for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'bumpMap', 'aoMap']) {
          if (m[k] && !texs.has(m[k])) {
            texs.add(m[k]);
            m[k].dispose();
          }
        }
        m.dispose();
      }
    }
  });
}

function formatMB(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function countGeometryStats(root) {
  let meshes = 0;
  let triangles = 0;
  root.traverse((obj) => {
    if (obj.isMesh && obj.geometry) {
      meshes += 1;
      const g = obj.geometry;
      if (g.index) {
        triangles += Math.round(g.index.count / 3);
      } else if (g.attributes && g.attributes.position) {
        triangles += Math.round(g.attributes.position.count / 3);
      }
    }
  });
  return { meshes, triangles };
}

/**
 * 在指定容器內建立一個互動式 Three.js GLB 檢視器，支援多模型切換、棚燈環境貼圖、自動居中縮放、線框與自轉。
 */
export function createGLBStage(containerEl, options = {}) {
  const {
    models = [],
    initialIndex = 0,
    height = 460,
    showSwitcher = true
  } = options;

  containerEl.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'lab3d-wrap glb-viewer-wrap';

  let switcherBar = null;
  if (showSwitcher && models.length > 1) {
    switcherBar = document.createElement('div');
    switcherBar.className = 'glb-model-switcher';
    wrap.appendChild(switcherBar);
  }

  const canvasBox = document.createElement('div');
  canvasBox.className = 'lab3d-canvas-box glb-canvas-box';
  canvasBox.style.height = `${height}px`;
  canvasBox.style.background = '#F3EEE2';

  const hintChip = document.createElement('div');
  hintChip.className = 'lab3d-hint-chip';
  hintChip.textContent = '🧭 左鍵拖曳旋轉 360°・右鍵平移・滾輪縮放';
  canvasBox.appendChild(hintChip);

  const loadingOverlay = document.createElement('div');
  loadingOverlay.className = 'glb-loading-overlay';
  loadingOverlay.innerHTML =
    '<div class="glb-loading-card">' +
      '<div class="glb-spinner"></div>' +
      '<div class="glb-loading-text">載入 Three.js 3D 模型中…</div>' +
      '<div class="glb-progress-track"><div class="glb-progress-fill" style="width:0%"></div></div>' +
    '</div>';
  canvasBox.appendChild(loadingOverlay);

  const toolbar = document.createElement('div');
  toolbar.className = 'lab3d-toolbar glb-toolbar';

  const readout = document.createElement('div');
  readout.className = 'lab3d-readout glb-readout';

  wrap.appendChild(canvasBox);
  wrap.appendChild(toolbar);
  wrap.appendChild(readout);
  containerEl.appendChild(wrap);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    loadingOverlay.innerHTML =
      `<div class="glb-loading-card" style="border-color:#B24234;">⚠ 無法初始化 WebGL：${err.message || err}</div>`;
    return { loadModel: () => {}, cleanup: () => {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvasBox.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BG_THEMES.paper.bg);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 100);
  camera.position.set(2.4, 1.85, 2.8);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.1;
  controls.minDistance = 0.8;
  controls.maxDistance = 12;
  controls.target.set(0, 0.75, 0);

  // 三點棚燈照明
  const hemiLight = new THREE.HemisphereLight(0xfffdf8, 0x8b95a5, 0.65);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.55);
  keyLight.position.set(4, 6, 4.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.55);
  fillLight.position.set(-4, 3, -3);
  scene.add(fillLight);

  // 展台網格與柔和接觸陰影面
  let gridHelper = new THREE.GridHelper(4.8, 16, BG_THEMES.paper.grid1, BG_THEMES.paper.grid2);
  gridHelper.position.y = 0;
  scene.add(gridHelper);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.ShadowMaterial({ opacity: 0.16 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.001;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  let currentGroup = null;
  let currentMeta = null;
  let wireframeOn = false;
  let calloutsOn = true;
  let currentTheme = 'paper';
  let loadSeq = 0;
  let disposed = false;
  let rafId = 0;
  const calloutLayer = createProjectedCalloutLayer(canvasBox, camera, null, { darkBg: false, visible: true });
  controls.addEventListener('change', () => calloutLayer.update());

  function applyTheme(themeKey) {
    const t = BG_THEMES[themeKey] || BG_THEMES.paper;
    currentTheme = themeKey;
    scene.background = new THREE.Color(t.bg);
    canvasBox.style.background = '#' + t.bg.toString(16).padStart(6, '0');
    scene.remove(gridHelper);
    disposeObject3D(gridHelper);
    gridHelper = new THREE.GridHelper(4.8, 16, t.grid1, t.grid2);
    gridHelper.position.y = 0;
    scene.add(gridHelper);
    calloutLayer.updateTheme(!!t.dark);
    toolbar.querySelectorAll('[data-theme]').forEach((b) => {
      b.classList.toggle('active', b.dataset.theme === themeKey);
    });
  }

  function setWireframe(enabled) {
    wireframeOn = enabled;
    if (currentGroup) {
      currentGroup.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if ('wireframe' in m) m.wireframe = enabled;
          }
        }
      });
    }
  }

  function resetCamera() {
    camera.position.set(2.35, 1.75, 2.7);
    controls.target.set(0, 0.72, 0);
    controls.update();
  }

  // 工具列控制
  const btnRotate = document.createElement('button');
  btnRotate.type = 'button';
  btnRotate.className = 'btn-light active';
  btnRotate.textContent = '⟳ 自動旋轉';
  btnRotate.addEventListener('click', () => {
    controls.autoRotate = !controls.autoRotate;
    btnRotate.classList.toggle('active', controls.autoRotate);
  });

  const btnWire = document.createElement('button');
  btnWire.type = 'button';
  btnWire.className = 'btn-light';
  btnWire.textContent = '🕸 網格線框';
  btnWire.addEventListener('click', () => {
    setWireframe(!wireframeOn);
    btnWire.classList.toggle('active', wireframeOn);
  });

  const btnCallouts = document.createElement('button');
  btnCallouts.type = 'button';
  btnCallouts.className = 'btn-light active';
  btnCallouts.textContent = '🏷 構造指示線';
  btnCallouts.addEventListener('click', () => {
    calloutsOn = !calloutsOn;
    calloutLayer.setVisible(calloutsOn);
    btnCallouts.classList.toggle('active', calloutsOn);
  });

  const btnReset = document.createElement('button');
  btnReset.type = 'button';
  btnReset.className = 'btn-light';
  btnReset.textContent = '↺ 重置視角';
  btnReset.addEventListener('click', resetCamera);

  toolbar.appendChild(btnRotate);
  toolbar.appendChild(btnWire);
  toolbar.appendChild(btnCallouts);
  toolbar.appendChild(btnReset);

  const themeWrap = document.createElement('div');
  themeWrap.className = 'glb-theme-group';
  for (const [key, cfg] of Object.entries(BG_THEMES)) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-light' + (key === currentTheme ? ' active' : '');
    b.dataset.theme = key;
    b.textContent = cfg.label;
    b.addEventListener('click', () => applyTheme(key));
    themeWrap.appendChild(b);
  }
  toolbar.appendChild(themeWrap);

  function setLoading(visible, text, percent) {
    loadingOverlay.style.display = visible ? 'flex' : 'none';
    const textEl = loadingOverlay.querySelector('.glb-loading-text');
    const fillEl = loadingOverlay.querySelector('.glb-progress-fill');
    if (textEl && text) textEl.textContent = text;
    if (fillEl && typeof percent === 'number') {
      fillEl.style.width = `${Math.max(0, Math.min(100, percent))}%`;
    }
  }

  function loadModel(meta) {
    if (!meta || disposed) return;
    currentMeta = meta;
    const seq = ++loadSeq;
    setLoading(true, `正在載入 ${meta.unit_id}（${meta.title}）…`, 8);
    readout.innerHTML =
      `<strong>🧊 ${meta.unit_id}｜${meta.title}</strong>` +
      `<span class="glb-meta-pills"><span>${meta.categoryLabel || meta.category}</span><span>檔案大小：${formatMB(meta.size_bytes)}</span><span>Three.js PBR GLB</span></span>`;

    loader.load(
      meta.file,
      (gltf) => {
        if (disposed || seq !== loadSeq) {
          disposeObject3D(gltf.scene);
          return;
        }
        if (currentGroup) {
          scene.remove(currentGroup);
          disposeObject3D(currentGroup);
          currentGroup = null;
        }

        const model = gltf.scene;
        // 自動居中並等比縮放到標準展示高度（約 1.65 單位）
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = 1.68 / maxDim;

        model.scale.setScalar(scale);
        model.position.set(
          -center.x * scale,
          -box.min.y * scale + 0.02,
          -center.z * scale
        );

        model.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            if (obj.material) {
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              for (const m of mats) {
                if ('wireframe' in m) m.wireframe = wireframeOn;
                if ('envMapIntensity' in m) m.envMapIntensity = 0.9;
              }
            }
          }
        });

        const pivot = new THREE.Group();
        pivot.add(model);
        scene.add(pivot);
        currentGroup = pivot;

        // 調整觀察中心對齊模型中點
        const scaledBox = new THREE.Box3().setFromObject(pivot);
        const scaledCenter = new THREE.Vector3();
        scaledBox.getCenter(scaledCenter);
        controls.target.copy(scaledCenter);
        camera.position.set(scaledCenter.x + 2.25, scaledCenter.y + 1.05, scaledCenter.z + 2.55);
        controls.update();

        const stats = countGeometryStats(model);
        setLoading(false);
        calloutLayer.setAnchor(pivot);
        const specificAnn = MODEL_ANNOTATIONS[meta.unit_id];
        if (specificAnn && specificAnn.length > 0) {
          calloutLayer.setAnnotations(specificAnn);
        } else {
          calloutLayer.setAnnotations([
            {
              label: `${meta.unit_id}｜${meta.title}`,
              target: [scaledCenter.x, scaledCenter.y, scaledCenter.z],
              color: '#F59E0B'
            }
          ]);
        }
        calloutLayer.snapToMesh(model);
        calloutLayer.setVisible(calloutsOn);
        readout.innerHTML =
          `<strong>🧊 ${meta.unit_id}｜${meta.title}</strong>` +
          `<div class="glb-meta-pills">` +
            `<span>📂 ${meta.categoryLabel || meta.category}</span>` +
            `<span>📦 ${formatMB(meta.size_bytes)}</span>` +
            `<span>🔺 ${stats.triangles.toLocaleString()} 三角面</span>` +
            `<span>🧩 ${stats.meshes} 網格</span>` +
          `</div>`;
      },
      (xhr) => {
        if (disposed || seq !== loadSeq) return;
        const total = xhr.total || meta.size_bytes || 0;
        if (total > 0) {
          const pct = Math.min(99, Math.round((xhr.loaded / total) * 100));
          setLoading(true, `下載 ${meta.unit_id}：${formatMB(xhr.loaded)} / ${formatMB(total)} (${pct}%)`, pct);
        }
      },
      (err) => {
        if (disposed || seq !== loadSeq) return;
        setLoading(true, `⚠ 模型載入失敗：${meta.file}（${err && err.message ? err.message : '網路或檔案錯誤'}）`, 0);
      }
    );
  }

  // 多模型切換列
  if (switcherBar && models.length > 1) {
    models.forEach((m, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'glb-switch-pill' + (idx === initialIndex ? ' active' : '');
      btn.innerHTML = `<code>${m.unit_id}</code> ${m.title}`;
      btn.addEventListener('click', () => {
        switcherBar.querySelectorAll('.glb-switch-pill').forEach((el) => el.classList.remove('active'));
        btn.classList.add('active');
        loadModel(m);
      });
      switcherBar.appendChild(btn);
    });
  }

  function resize() {
    if (disposed) return;
    const w = Math.max(260, canvasBox.clientWidth || 640);
    const h = Math.max(260, canvasBox.clientHeight || height);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvasBox);
  resize();

  function animate() {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
    calloutLayer.update();
  }
  animate();

  if (models[initialIndex]) {
    loadModel(models[initialIndex]);
  } else {
    setLoading(false);
  }

  function cleanup() {
    disposed = true;
    loadSeq += 1;
    cancelAnimationFrame(rafId);
    ro.disconnect();
    calloutLayer.dispose();
    controls.dispose();
    if (currentGroup) {
      scene.remove(currentGroup);
      disposeObject3D(currentGroup);
      currentGroup = null;
    }
    disposeObject3D(gridHelper);
    disposeObject3D(shadowPlane);
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  }

  return { loadModel, cleanup };
}

/**
 * 掛載指定單元的 GLB 模型（支援該單元對應的多個 GLB 切換）
 */
export function mountUnitModels(unitId, containerEl) {
  const ids = UNIT_MODEL_MAP[unitId] || [];
  let stageHandle = null;
  let cancelled = false;

  containerEl.innerHTML =
    '<div class="lab3d-wrap"><div class="lab3d-readout">⏳ 正在準備本單元的 Three.js 3D 實體模型…</div></div>';

  loadManifest()
    .then((manifest) => {
      if (cancelled) return;
      const matched = ids.map((id) => manifest.byId.get(id)).filter(Boolean);
      if (matched.length === 0) {
        containerEl.innerHTML =
          '<div class="lab3d-wrap"><div class="lab3d-readout">⚠ 找不到此單元對應的 GLB 模型檔案。</div></div>';
        return;
      }
      stageHandle = createGLBStage(containerEl, { models: matched, initialIndex: 0, height: 460 });
    })
    .catch((err) => {
      if (cancelled) return;
      containerEl.innerHTML =
        `<div class="lab3d-wrap"><div class="lab3d-readout" style="border-left-color:#B24234;">⚠ 無法載入 GLB 清單：${err.message}</div></div>`;
    });

  return function cleanup() {
    cancelled = true;
    if (stageHandle && typeof stageHandle.cleanup === 'function') {
      stageHandle.cleanup();
      stageHandle = null;
    }
  };
}

/**
 * 掛載完整「145 3D 模型館」：支援全學科分類篩選、關鍵字搜尋與即時 Three.js 檢視
 */
export function mountGallery(containerEl) {
  let stageHandle = null;
  let cancelled = false;

  containerEl.innerHTML =
    '<div class="glb-gallery-shell">' +
      '<div class="glb-gallery-header">' +
        '<div>' +
          '<div class="world-hud-kicker">THREE.JS PBR ARCHIVE · 145 VERIFIED GLB MODELS</div>' +
          '<h2>🏛 國中全科 145 件 3D 立體教學模型館</h2>' +
          '<p>收錄自然（生物／物理／化學／地科）、數學、社會（地理／歷史／公民）、國文、英文、藝術、健體、科技與綜合全學科共 145 件實建 GLB 立體模型。</p>' +
        '</div>' +
      '</div>' +
      '<div class="glb-gallery-controls">' +
        '<div id="glb-cat-tabs" class="glb-cat-tabs"></div>' +
        '<div class="glb-search-wrap">' +
          '<input id="glb-search-input" type="search" class="glb-search-input" placeholder="搜尋代碼或主題（例如 NAT-BIO-006、心臟、DNA、板塊、畢氏）…" />' +
          '<span id="glb-result-count" class="glb-result-count">載入中…</span>' +
        '</div>' +
      '</div>' +
      '<div class="glb-gallery-layout">' +
        '<div id="glb-gallery-list" class="glb-gallery-list"></div>' +
        '<div id="glb-gallery-stage" class="glb-gallery-stage"></div>' +
      '</div>' +
    '</div>';

  const tabsEl = containerEl.querySelector('#glb-cat-tabs');
  const searchEl = containerEl.querySelector('#glb-search-input');
  const countEl = containerEl.querySelector('#glb-result-count');
  const listEl = containerEl.querySelector('#glb-gallery-list');
  const stageEl = containerEl.querySelector('#glb-gallery-stage');

  let activeCat = 'ALL';
  let query = '';
  let activeModelId = null;

  loadManifest()
    .then((manifest) => {
      if (cancelled) return;
      const allModels = manifest.models;
      const catOrder = [
        'NAT-BIO', 'NAT-PHY', 'NAT-CHE', 'NAT-EAR',
        'MAT', 'GEO', 'HIS', 'CIV',
        'CHI', 'ENG', 'ART', 'HPE', 'TEC', 'INT'
      ];
      const counts = new Map();
      const labels = new Map();
      for (const m of allModels) {
        counts.set(m.category, (counts.get(m.category) || 0) + 1);
        labels.set(m.category, m.categoryLabel || m.category);
      }

      const tabBtns = [{ key: 'ALL', label: `全部 (${allModels.length})` }];
      for (const key of catOrder) {
        if (counts.has(key)) {
          tabBtns.push({ key, label: `${labels.get(key)} (${counts.get(key)})` });
        }
      }

      tabsEl.innerHTML = tabBtns
        .map((t) => `<button type="button" class="filter-tab${t.key === 'ALL' ? ' active' : ''}" data-cat="${t.key}">${t.label}</button>`)
        .join('');

      stageHandle = createGLBStage(stageEl, { models: [], height: 540, showSwitcher: false });

      function selectModel(m) {
        if (!m || !stageHandle) return;
        activeModelId = m.unit_id;
        listEl.querySelectorAll('.glb-card-item').forEach((el) => {
          el.classList.toggle('active', el.dataset.uid === activeModelId);
        });
        stageHandle.loadModel(m);
      }

      function renderList() {
        const q = query.trim().toLowerCase();
        const filtered = allModels.filter((m) => {
          if (activeCat !== 'ALL' && m.category !== activeCat) return false;
          if (!q) return true;
          return (
            m.unit_id.toLowerCase().includes(q) ||
            (m.title || '').toLowerCase().includes(q) ||
            (m.categoryLabel || '').toLowerCase().includes(q)
          );
        });

        countEl.textContent = `顯示 ${filtered.length} / ${allModels.length} 件`;
        if (filtered.length === 0) {
          listEl.innerHTML = '<div class="glb-empty-state">找不到符合條件的模型，請嘗試其他關鍵字。</div>';
          return;
        }

        listEl.innerHTML = filtered
          .map((m) =>
            `<button type="button" class="glb-card-item${m.unit_id === activeModelId ? ' active' : ''}" data-uid="${m.unit_id}">` +
              `<div class="glb-card-top"><code>${m.unit_id}</code><span>${formatMB(m.size_bytes)}</span></div>` +
              `<div class="glb-card-title">${m.title}</div>` +
              `<div class="glb-card-cat">${m.categoryLabel || m.category}</div>` +
            `</button>`
          )
          .join('');

        listEl.querySelectorAll('.glb-card-item').forEach((btn) => {
          btn.addEventListener('click', () => {
            const found = manifest.byId.get(btn.dataset.uid);
            if (found) selectModel(found);
          });
        });

        if (!activeModelId && filtered[0]) {
          selectModel(filtered[0]);
        }
      }

      tabsEl.addEventListener('click', (ev) => {
        const btn = ev.target.closest('button[data-cat]');
        if (!btn) return;
        activeCat = btn.dataset.cat;
        tabsEl.querySelectorAll('button[data-cat]').forEach((b) => b.classList.toggle('active', b === btn));
        renderList();
      });

      searchEl.addEventListener('input', () => {
        query = searchEl.value || '';
        renderList();
      });

      // 預設優先展示心臟或第一個模型
      const defaultModel = manifest.byId.get('NAT-BIO-006') || allModels[0];
      activeModelId = defaultModel ? defaultModel.unit_id : null;
      renderList();
      if (defaultModel) selectModel(defaultModel);
    })
    .catch((err) => {
      if (cancelled) return;
      listEl.innerHTML = `<div class="glb-empty-state">⚠ 無法載入 145 模型清單：${err.message}</div>`;
    });

  return function cleanup() {
    cancelled = true;
    if (stageHandle && typeof stageHandle.cleanup === 'function') {
      stageHandle.cleanup();
      stageHandle = null;
    }
  };
}

const JuniorGLBViewer = {
  UNIT_MODEL_MAP,
  loadManifest,
  createGLBStage,
  mountUnitModels,
  mountGallery,
  hasUnitModels(unitId) {
    return Array.isArray(UNIT_MODEL_MAP[unitId]) && UNIT_MODEL_MAP[unitId].length > 0;
  }
};

window.JuniorGLBViewer = JuniorGLBViewer;
export default JuniorGLBViewer;
