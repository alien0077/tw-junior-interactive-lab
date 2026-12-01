import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import JuniorGLBViewer, { createProjectedCalloutLayer, MODEL_ANNOTATIONS } from './glb-viewer-3d.js?v=20261130e';

/**
 * 國中知識群島 — 7 大互動參數 3D GLB 實驗台 + 全科 82 單元 GLB 檢視器
 * 全面以實建 TRELLIS.2 PBR GLB 取代舊有幾何模型，並保留所有互動參數、3D 標牌與動態物理視覺特效。
 * 暴露 API: window.JuniorLab3D = { hasModel, getMeta, mount }
 */

const MODEL_META = {
  SCI_7_1_1: {
    title: '3D 動植物細胞剖面與滲透模型（GLB 互動實驗台）',
    subtitle: '切換植物／動物細胞 GLB 與高／等／低張溶液，觀察水分子滲透方向與膨壓／質壁分離變化',
    hint: '拖曳旋轉 360°・滾輪縮放・切換細胞與外界溶液觀察滲透作用'
  },
  SCI_7_1_3: {
    title: '3D 心臟四腔室與體／肺循環立體管路（GLB 互動實驗台）',
    subtitle: '以真實解剖心臟 GLB 結合動態搏動與充氧／缺氧血液粒子流，比較體循環與肺循環路徑',
    hint: '拖曳旋轉心臟 GLB・切換體循環／肺循環與靜止／運動心率'
  },
  SCI_8_2_2: {
    title: '3D 凸透鏡光具座與真實折射光束實驗台（GLB 互動實驗台）',
    subtitle: '搭配透鏡光學 GLB 拖動物距 u，即時檢視主軸平行光與過鏡心光線折射與成像性質',
    hint: '拖曳調整觀察角度・滑動物距 u 觀察實像／虛像與倍率'
  },
  SCI_9_3_3: {
    title: '3D 立體電路實驗板與電子能量流（GLB 互動實驗台）',
    subtitle: '以電路實體 GLB 切換串聯／並聯、開關通斷與電源電壓，即時觀察電流粒子速率與電功率',
    hint: '拖曳旋轉電路 GLB・切換串並聯、開關與電壓觀察電流變化'
  },
  SOC_G1_C3: {
    title: '3D 台灣中央山脈立體地形與焚風氣流剖面（GLB 互動實驗台）',
    subtitle: '在台灣立體地形 GLB 上動態模擬迎風面濕絕熱降溫降雨（−0.6°C/100m）與背風面焚風（+1.0°C/100m）',
    hint: '拖曳旋轉地形 GLB・切換風向與高度溫度標牌'
  },
  SCI_9_3_4: {
    title: '3D 地層截切定律與台灣聚合板塊剖面（GLB 互動實驗台）',
    subtitle: '在板塊與地質 GLB 上演練五階段地質演化，直觀驗證「被切穿較老、切穿最新」',
    hint: '拖曳旋轉板塊地質 GLB・切換五階段地質事件觀察截切順序'
  },
  SCI_9_3_5: {
    title: '3D 日地月 23.5° 傾斜公轉與月相潮汐儀（GLB 互動實驗台）',
    subtitle: '以日地月與潮汐 GLB 搭配即時太陽入射角與潮汐引力環，檢視四季晝夜與朔望大潮／上下弦小潮',
    hint: '拖曳旋轉天文 GLB・切換四季節氣與月相潮汐'
  }
};

/* =========================================================================
 * 共用基礎工具：GLB 場景建立、資源釋放、紙感 3D 標籤、按鈕列
 * ========================================================================= */

function createFallbackUI(containerEl, meta, reason) {
  containerEl.innerHTML =
    '<div class="lab3d-wrap">' +
      '<div class="lab3d-readout" style="border-left-color:#B24234;">' +
        '<strong>⚠ 目前瀏覽器環境無法啟用 WebGL 3D 渲染（' + (meta ? meta.title : '3D 教學模型') + '）</strong>' +
        '<p style="margin:6px 0 0;">請點擊上方的「<strong>📊 2D 實驗模擬與數據</strong>」分頁，即可進行完整的互動操作與數據探究。' +
        (reason ? '（技術訊息：' + reason + '）' : '') + '</p>' +
      '</div>' +
    '</div>';
  return function noopCleanup() {};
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
      const matsArr = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of matsArr) {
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

function createLabelSprite(text, options = {}) {
  const {
    bg = '#FCFBF7',
    border = '#1E252B',
    color = '#1E252B',
    dotColor = null,
    fontSize = 24,
    scale = 0.0046
  } = options;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = `700 ${fontSize}px "Noto Sans TC", "PingFang TC", sans-serif`;
  ctx.font = font;
  const metrics = ctx.measureText(text);
  const padX = 16;
  const padY = 10;
  const dotW = dotColor ? 20 : 0;
  const w = Math.ceil(metrics.width + padX * 2 + dotW);
  const h = Math.ceil(fontSize + padY * 2);

  canvas.width = Math.max(64, w * 2);
  canvas.height = Math.max(32, h * 2);
  ctx.scale(2, 2);

  ctx.fillStyle = bg;
  ctx.strokeStyle = dotColor || border;
  ctx.lineWidth = dotColor ? 3.4 : 2.2;
  ctx.beginPath();
  ctx.roundRect(2, 2, w - 4, h - 4, 8);
  ctx.fill();
  ctx.stroke();

  if (dotColor) {
    ctx.fillStyle = dotColor;
    ctx.beginPath();
    ctx.arc(padX + 6, h / 2, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, padX + dotW, h / 2 + 1);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(w * scale, h * scale, 1);
  sprite.renderOrder = 22;
  return sprite;
}

/**
 * 建立帶高對比 3D 指示線與目標錨點的立體標牌（避免手機螢幕看不出指向哪個元件）
 */
function createCallout(text, labelPos, targetPos, options = {}) {
  const {
    dotColor = '#FACC15',
    darkBg = true,
    scale = 0.0046
  } = options;

  const group = new THREE.Group();
  const pLabel = new THREE.Vector3(labelPos[0], labelPos[1], labelPos[2]);
  const pTarget = new THREE.Vector3(targetPos[0], targetPos[1], targetPos[2]);
  // 折點讓指示線先垂直上升再連往標牌，視覺更像解剖圖鑑
  const pElbow = new THREE.Vector3(
    pTarget.x + (pLabel.x - pTarget.x) * 0.35,
    pTarget.y + (pLabel.y - pTarget.y) * 0.72,
    pTarget.z + (pLabel.z - pTarget.z) * 0.35
  );

  // 外層高對比描邊管 + 內層亮色指示線（確保深底與淺底都清晰可見）
  const curve = new THREE.CatmullRomCurve3([pTarget, pElbow, pLabel]);
  const outlineMat = new THREE.MeshBasicMaterial({
    color: darkBg ? 0x0B0F14 : 0xFFFFFF,
    depthTest: false,
    transparent: true,
    opacity: 0.92
  });
  const outlineMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.017, 6, false), outlineMat);
  outlineMesh.renderOrder = 18;
  group.add(outlineMesh);

  const lineMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(dotColor),
    depthTest: false
  });
  const lineMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.0105, 6, false), lineMat);
  lineMesh.renderOrder = 19;
  group.add(lineMesh);

  // 目標錨點：外圈對比光環 + 實心亮點
  const pinHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.052, 14, 14),
    new THREE.MeshBasicMaterial({ color: darkBg ? 0xFFFFFF : 0x1E252B, depthTest: false, transparent: true, opacity: 0.95 })
  );
  pinHalo.position.copy(pTarget);
  pinHalo.renderOrder = 20;
  group.add(pinHalo);

  const pinCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.036, 14, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(dotColor), depthTest: false })
  );
  pinCore.position.copy(pTarget);
  pinCore.renderOrder = 21;
  group.add(pinCore);

  // 標牌卡片
  const sprite = createLabelSprite(text, { dotColor, scale });
  sprite.position.copy(pLabel);
  group.add(sprite);

  return group;
}

function addToolbarGroup(toolbar, labelText) {
  const group = document.createElement('div');
  group.className = 'lab3d-tool-group';
  group.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap;';
  if (labelText) {
    const lbl = document.createElement('span');
    lbl.textContent = labelText;
    lbl.style.cssText = 'font-size:0.82rem;font-weight:700;color:#2c353d;';
    group.appendChild(lbl);
  }
  toolbar.appendChild(group);
  return group;
}

function makeToggleButtons(group, items, activeKey, onSelect) {
  const buttons = [];
  items.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-light' + (item.key === activeKey ? ' active' : '');
    btn.textContent = item.label;
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      onSelect(item.key);
    });
    group.appendChild(btn);
    buttons.push(btn);
  });
  return buttons;
}

/**
 * 建立支援 GLB 載入、棚燈環境貼圖、即時動畫與 3D 標牌的互動實驗台舞台
 */
function createInteractiveGLBStage(containerEl, meta, opts = {}) {
  const {
    bgColor = 0xF3EEE2,
    cameraPos = [2.45, 1.75, 2.75],
    target = [0, 0.8, 0],
    height = 430,
    autoRotate = false
  } = opts;

  containerEl.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'lab3d-wrap glb-viewer-wrap';

  const canvasBox = document.createElement('div');
  canvasBox.className = 'lab3d-canvas-box glb-canvas-box';
  canvasBox.style.height = `${height}px`;
  canvasBox.style.background = '#' + bgColor.toString(16).padStart(6, '0');

  const hintChip = document.createElement('div');
  hintChip.className = 'lab3d-hint-chip';
  hintChip.textContent = '🧭 ' + (meta.hint || '拖曳旋轉 360°・滾輪縮放');
  canvasBox.appendChild(hintChip);

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'btn-light';
  resetBtn.textContent = '↺ 重置視角';
  resetBtn.style.cssText = 'position:absolute;top:10px;right:10px;z-index:7;padding:3px 9px;font-size:0.74rem;';
  canvasBox.appendChild(resetBtn);

  const loadingOverlay = document.createElement('div');
  loadingOverlay.className = 'glb-loading-overlay';
  loadingOverlay.innerHTML =
    '<div class="glb-loading-card">' +
      '<div class="glb-spinner"></div>' +
      '<div class="glb-loading-text">載入 3D GLB 模型中…</div>' +
      '<div class="glb-progress-track"><div class="glb-progress-fill" style="width:12%"></div></div>' +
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
    return { failed: true, cleanup: createFallbackUI(containerEl, meta, err && err.message ? err.message : 'WebGL 無法啟用') };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  canvasBox.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(bgColor);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 100);
  camera.position.set(cameraPos[0], cameraPos[1], cameraPos[2]);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.autoRotate = autoRotate;
  controls.autoRotateSpeed = 0.9;
  controls.minDistance = 0.9;
  controls.maxDistance = 12;
  controls.target.set(target[0], target[1], target[2]);
  controls.update();

  resetBtn.addEventListener('click', () => {
    camera.position.set(cameraPos[0], cameraPos[1], cameraPos[2]);
    controls.target.set(target[0], target[1], target[2]);
    controls.update();
  });

  const hemiLight = new THREE.HemisphereLight(0xfffdf8, 0x8b95a5, 0.65);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfffaf0, 1.5);
  keyLight.position.set(4, 6, 4.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.55);
  fillLight.position.set(-4, 3, -3);
  scene.add(fillLight);

  const isDark = bgColor < 0x404040;
  const gridHelper = new THREE.GridHelper(5.2, 16, isDark ? 0x3A4A5C : 0xC8BFA8, isDark ? 0x26323F : 0xDED7C5);
  scene.add(gridHelper);

  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 8),
    new THREE.ShadowMaterial({ opacity: isDark ? 0.28 : 0.16 })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.001;
  shadowPlane.receiveShadow = true;
  scene.add(shadowPlane);

  // GLB 掛載根節點（支援互動縮放、旋轉與動畫）
  const modelAnchor = new THREE.Group();
  scene.add(modelAnchor);

  const overlayGroup = new THREE.Group();
  scene.add(overlayGroup);

  const callouts = createProjectedCalloutLayer(canvasBox, camera, modelAnchor, { darkBg: isDark, visible: true });
  controls.addEventListener('change', () => callouts.update());

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const glbCache = new Map();
  let currentGlbUrl = null;
  let currentGlbObj = null;
  let loadSeq = 0;
  let disposed = false;
  let rafId = 0;
  let tickCb = null;

  function setLoading(visible, text, pct) {
    loadingOverlay.style.display = visible ? 'flex' : 'none';
    const textEl = loadingOverlay.querySelector('.glb-loading-text');
    const fillEl = loadingOverlay.querySelector('.glb-progress-fill');
    if (textEl && text) textEl.textContent = text;
    if (fillEl && typeof pct === 'number') fillEl.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  }

  function mountNormalizedGLB(rawScene, targetHeight = 1.62) {
    const clone = rawScene.clone(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const s = targetHeight / maxDim;
    clone.scale.setScalar(s);
    clone.position.set(-center.x * s, -box.min.y * s + 0.02, -center.z * s);
    clone.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    return clone;
  }

  function loadGLB(url, labelText, targetHeight = 1.62, onLoaded = null) {
    if (disposed) return;
    if (currentGlbUrl === url && currentGlbObj) {
      if (onLoaded) onLoaded(currentGlbObj);
      return;
    }
    const seq = ++loadSeq;
    currentGlbUrl = url;

    if (glbCache.has(url)) {
      if (currentGlbObj) {
        modelAnchor.remove(currentGlbObj);
        disposeObject3D(currentGlbObj);
      }
      currentGlbObj = mountNormalizedGLB(glbCache.get(url), targetHeight);
      modelAnchor.add(currentGlbObj);
      setLoading(false);
      callouts.snapToMesh(currentGlbObj);
      if (onLoaded) onLoaded(currentGlbObj);
      return;
    }

    setLoading(true, `正在載入 ${labelText || url}…`, 10);
    loader.load(
      url,
      (gltf) => {
        if (disposed || seq !== loadSeq) {
          disposeObject3D(gltf.scene);
          return;
        }
        glbCache.set(url, gltf.scene);
        if (currentGlbObj) {
          modelAnchor.remove(currentGlbObj);
          disposeObject3D(currentGlbObj);
        }
        currentGlbObj = mountNormalizedGLB(gltf.scene, targetHeight);
        modelAnchor.add(currentGlbObj);
        setLoading(false);
        callouts.snapToMesh(currentGlbObj);
        if (onLoaded) onLoaded(currentGlbObj);
      },
      (xhr) => {
        if (disposed || seq !== loadSeq) return;
        if (xhr.total > 0) {
          const pct = Math.min(99, Math.round((xhr.loaded / xhr.total) * 100));
          setLoading(true, `載入 ${labelText || url} (${pct}%)`, pct);
        }
      },
      (err) => {
        if (disposed || seq !== loadSeq) return;
        setLoading(true, `⚠ GLB 載入失敗：${url}（${err && err.message ? err.message : '連線錯誤'}）`, 0);
      }
    );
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

  let lastTime = performance.now();
  function animate(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    if (tickCb) tickCb(dt, now / 1000);
    controls.update();
    renderer.render(scene, camera);
    callouts.update();
  }
  rafId = requestAnimationFrame(animate);

  function cleanup() {
    disposed = true;
    loadSeq += 1;
    cancelAnimationFrame(rafId);
    ro.disconnect();
    callouts.dispose();
    controls.dispose();
    if (currentGlbObj) {
      modelAnchor.remove(currentGlbObj);
      disposeObject3D(currentGlbObj);
      currentGlbObj = null;
    }
    for (const cached of glbCache.values()) disposeObject3D(cached);
    glbCache.clear();
    disposeObject3D(overlayGroup);
    disposeObject3D(gridHelper);
    disposeObject3D(shadowPlane);
    envTex.dispose();
    pmrem.dispose();
    renderer.dispose();
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement);
    }
  }

  return {
    failed: false,
    scene,
    camera,
    controls,
    keyLight,
    modelAnchor,
    overlayGroup,
    callouts,
    toolbar,
    readout,
    loadGLB,
    start(cb) { tickCb = cb; },
    cleanup
  };
}

/* =========================================================================
 * 1. SCI_7_1_1：3D 動植物細胞剖面與滲透模型（GLB: NAT-BIO-015 / NAT-BIO-001）
 * ========================================================================= */
function mountCellModel(containerEl, meta) {
  const stage = createInteractiveGLBStage(containerEl, meta, {
    bgColor: 0x1D2824,
    cameraPos: [2.35, 1.75, 2.55],
    target: [0, 0.82, 0]
  });
  if (stage.failed) return stage.cleanup;

  const state = { cellType: 'plant', solution: 'iso' };
  let curScale = 1.0;

  // 3D 滲透水分子粒子
  const waterParticles = [];
  const waterGeo = new THREE.SphereGeometry(0.042, 12, 12);
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x4FC3F7, emissive: 0x0288D1, emissiveIntensity: 0.45, roughness: 0.2 });
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(waterGeo, waterMat);
    const angle = (i / 24) * Math.PI * 2;
    const elev = 0.25 + (i % 4) * 0.36;
    const phase = (i * 0.37) % 1;
    stage.overlayGroup.add(m);
    waterParticles.push({ mesh: m, angle, elev, phase });
  }

  state.showLabels = true;

  function syncCell() {
    const isPlant = state.cellType === 'plant';
    stage.callouts.setAnnotations(isPlant ? MODEL_ANNOTATIONS['NAT-BIO-015'] : MODEL_ANNOTATIONS['NAT-BIO-001']);
    stage.callouts.setVisible(state.showLabels);
    stage.loadGLB(
      isPlant ? 'assets/models/NAT-BIO-015.glb' : 'assets/models/NAT-BIO-001.glb',
      isPlant ? 'NAT-BIO-015 植物細胞 GLB' : 'NAT-BIO-001 動物細胞 GLB',
      1.68
    );

    const solText = {
      hypo: isPlant
        ? '💧 清水（低張溶液）：水分子大量滲入大型液胞，細胞膨脹但因<strong>剛性細胞壁保護不會脹破</strong>！'
        : '💧 清水（低張溶液）：水分子持續滲入動物細胞，因<strong>缺乏細胞壁保護，細胞過度膨脹最終脹破</strong>！',
      iso: '⚖ 生理食鹽水（等張溶液）：細胞內外水分子進出速率相等，維持正常立體形態。',
      hyper: isPlant
        ? '🧂 濃鹽水（高張溶液）：水分子大量流出，液胞萎縮並發生<strong>質壁分離</strong>（細胞膜脫離細胞壁）！'
        : '🧂 濃鹽水（高張溶液）：水分子快速流出，動物細胞明顯<strong>萎縮皺縮</strong>！'
    }[state.solution];

    stage.readout.innerHTML =
      `<strong>🧊 目前模型：${isPlant ? 'NAT-BIO-015 植物細胞 (GLB)' : 'NAT-BIO-001 動物細胞 (GLB)'}</strong>` +
      `<p style="margin:6px 0 0;">${solText}</p>`;
  }

  const gType = addToolbarGroup(stage.toolbar, '細胞種類：');
  makeToggleButtons(gType, [
    { key: 'plant', label: '🌿 植物細胞 (GLB)' },
    { key: 'animal', label: '🧬 動物細胞 (GLB)' }
  ], state.cellType, (k) => { state.cellType = k; syncCell(); });

  const gSol = addToolbarGroup(stage.toolbar, '外界溶液：');
  makeToggleButtons(gSol, [
    { key: 'hypo', label: '💧 清水 (低張)' },
    { key: 'iso', label: '⚖ 生理食鹽水 (等張)' },
    { key: 'hyper', label: '🧂 濃鹽水 (高張)' }
  ], state.solution, (k) => { state.solution = k; syncCell(); });

  const gLbl = addToolbarGroup(stage.toolbar, '標牌：');
  makeToggleButtons(gLbl, [
    { key: 'on', label: '🏷 顯示指示線' },
    { key: 'off', label: '隱藏標牌' }
  ], 'on', (k) => { state.showLabels = k === 'on'; syncCell(); });

  syncCell();

  stage.start((dt, t) => {
    const isPlant = state.cellType === 'plant';
    let targetScale = 1.0;
    if (state.solution === 'hypo') targetScale = isPlant ? 1.06 : 1.18 + Math.sin(t * 7) * 0.03;
    if (state.solution === 'hyper') targetScale = isPlant ? 0.90 : 0.78;
    curScale += (targetScale - curScale) * Math.min(1, dt * 5);
    stage.modelAnchor.scale.setScalar(curScale);

    for (const p of waterParticles) {
      let r = 1.35;
      if (state.solution === 'hypo') {
        p.phase = (p.phase + dt * 0.55) % 1;
        r = 1.85 - p.phase * 1.05; // 水往細胞內流
      } else if (state.solution === 'hyper') {
        p.phase = (p.phase + dt * 0.55) % 1;
        r = 0.8 + p.phase * 1.1; // 水往細胞外流
      } else {
        r = 1.32 + Math.sin(t * 2.2 + p.angle * 2) * 0.16; // 動態平衡
      }
      p.mesh.position.set(Math.cos(p.angle + t * 0.25) * r, p.elev, Math.sin(p.angle + t * 0.25) * r);
    }
  });

  return stage.cleanup;
}

/* =========================================================================
 * 2. SCI_7_1_3：3D 心臟四腔室與體／肺循環（GLB: NAT-BIO-006）
 * ========================================================================= */
function mountHeartModel(containerEl, meta) {
  const stage = createInteractiveGLBStage(containerEl, meta, {
    bgColor: 0x1E1B24,
    cameraPos: [0.15, 0.95, 3.45],
    target: [0, 0.86, 0]
  });
  if (stage.failed) return stage.cleanup;

  const state = { loop: 'both', rate: 'rest' };
  stage.loadGLB('assets/models/NAT-BIO-006.glb', 'NAT-BIO-006 心臟與循環系統 GLB', 1.68);

  // 體循環（左心室→主動脈弓[紅]→全身微血管換氣→上下大靜脈[藍]→右心房→右心室）
  // 肺循環（右心室→肺動脈[藍]→肺泡微血管換氣→肺靜脈[紅]→左心房→左心室）
  const systemicGroup = new THREE.Group();
  const pulmonaryGroup = new THREE.Group();
  stage.overlayGroup.add(systemicGroup, pulmonaryGroup);

  // 輔助：依路徑比例建立紅↔藍漸變血管導管（體循環：前半紅後半藍；肺循環：前半藍後半紅）
  function buildGradientVesselTube(curve, startsOxygenated) {
    const geo = new THREE.TubeGeometry(curve, 96, 0.017, 8, false);
    const pos = geo.attributes.position;
    const colors = [];
    const colRed = new THREE.Color(0xF43F5E);
    const colBlue = new THREE.Color(0x3B82F6);
    const tmp = new THREE.Color();
    const ringVerts = 9; // radialSegments + 1
    const totalRings = Math.floor(pos.count / ringVerts);
    for (let i = 0; i < pos.count; i++) {
      const ring = Math.floor(i / ringVerts);
      const u = ring / Math.max(1, totalRings - 1);
      // 氣體交換區在 u = 0.46..0.58（微血管區）與 u = 0.92..1.0（回心室交界）
      let redWeight;
      if (startsOxygenated) {
        redWeight = u < 0.46 ? 1 : (u < 0.58 ? 1 - (u - 0.46) / 0.12 : 0);
      } else {
        redWeight = u < 0.46 ? 0 : (u < 0.58 ? (u - 0.46) / 0.12 : 1);
      }
      tmp.copy(colBlue).lerp(colRed, redWeight);
      colors.push(tmp.r, tmp.g, tmp.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.72 })
    );
  }

  // 體循環真實血管路徑：左心室(右下) → 往上穿出紅色主動脈弓(頂中) → 經全身微血管(左外圍) → 匯入藍色下／上大靜脈(左側藍管) → 右心房 → 右心室
  const systemicCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.20, 0.52, 0.24),   // 0.00 左心室起點
    new THREE.Vector3(0.06, 0.98, 0.14),   // 主動脈瓣出口
    new THREE.Vector3(-0.04, 1.50, 0.04),  // 紅色主動脈弓頂端（貼合 GLB 主動脈）
    new THREE.Vector3(-0.56, 1.66, -0.02), // 主動脈降支轉彎
    new THREE.Vector3(-1.26, 1.12, 0.04),  // 全身動脈 → 全身微血管（紅→藍換氣）
    new THREE.Vector3(-1.20, 0.28, 0.06),  // 全身靜脈回流
    new THREE.Vector3(-0.46, 0.16, -0.04), // 貼合 GLB 藍色下大靜脈入口
    new THREE.Vector3(-0.42, 0.90, 0.12),  // 沿靜脈進入右心房
    new THREE.Vector3(-0.22, 0.58, 0.22)   // 流入右心室
  ], false);

  // 肺循環真實血管路徑：右心室(左下) → 往右上穿出藍色肺動脈幹(頂右藍管) → 經肺泡微血管(右外圍，藍→紅換氣) → 沿肺靜脈進入左心房 → 左心室
  const pulmonaryCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 0.56, 0.24),  // 0.00 右心室起點
    new THREE.Vector3(0.02, 1.04, 0.20),   // 肺動脈瓣出口
    new THREE.Vector3(0.32, 1.24, 0.16),   // 貼合 GLB 藍色肺動脈幹向右分枝
    new THREE.Vector3(1.12, 1.32, 0.08),   // 進入肺部微血管（藍→紅換氣！）
    new THREE.Vector3(1.18, 0.84, 0.08),   // 充氧血沿肺靜脈折返
    new THREE.Vector3(0.56, 0.92, 0.10),   // 貼合 GLB 肺靜脈入左心房
    new THREE.Vector3(0.28, 0.86, 0.18),   // 左心房
    new THREE.Vector3(0.22, 0.54, 0.24)    // 流入左心室
  ], false);

  const sysTube = buildGradientVesselTube(systemicCurve, true);
  const pulTube = buildGradientVesselTube(pulmonaryCurve, false);
  systemicGroup.add(sysTube);
  pulmonaryGroup.add(pulTube);

  // 用立體方向箭頭（ConeGeometry）取代圓球，一眼看出「離心動脈 vs 回心靜脈」流向！
  const arrowGeo = new THREE.ConeGeometry(0.052, 0.14, 10);
  const sysArrows = [];
  const pulArrows = [];
  const upVec = new THREE.Vector3(0, 1, 0);
  const colRed = new THREE.Color(0xFB7185);
  const colRedEm = new THREE.Color(0xDC2626);
  const colBlue = new THREE.Color(0x60A5FA);
  const colBlueEm = new THREE.Color(0x2563EB);

  for (let i = 0; i < 9; i++) {
    const sm = new THREE.MeshStandardMaterial({ color: 0xFB7185, emissive: 0xDC2626, emissiveIntensity: 0.65, roughness: 0.35 });
    const sa = new THREE.Mesh(arrowGeo, sm);
    systemicGroup.add(sa);
    sysArrows.push({ mesh: sa, mat: sm, offset: i / 9 });

    const pm = new THREE.MeshStandardMaterial({ color: 0x60A5FA, emissive: 0x2563EB, emissiveIntensity: 0.65, roughness: 0.35 });
    const pa = new THREE.Mesh(arrowGeo, pm);
    pulmonaryGroup.add(pa);
    pulArrows.push({ mesh: pa, mat: pm, offset: i / 9 });
  }

  function updateReadout() {
    systemicGroup.visible = state.loop === 'both' || state.loop === 'systemic';
    pulmonaryGroup.visible = state.loop === 'both' || state.loop === 'pulmonary';
    const ann = [];
    if (systemicGroup.visible) {
      ann.push(
        { label: '主動脈弓（充氧血・離心）', target: [-0.04, 1.48, 0.04], color: '#FB7185', side: 'left', ySlot: 0.14 },
        { label: '上／下大靜脈（缺氧血・回心）', target: [-0.44, 1.24, 0.02], color: '#60A5FA', side: 'left', ySlot: 0.40 },
        { label: '左心室（壁最厚・推向全身）', target: [0.24, 0.50, 0.22], color: '#F43F5E', side: 'right', ySlot: 0.66 }
      );
    }
    if (pulmonaryGroup.visible) {
      ann.push(
        { label: '肺動脈（缺氧血・離心！）', target: [0.22, 1.22, 0.18], color: '#38BDF8', side: 'right', ySlot: 0.16 },
        { label: '右心室（推向肺動脈）', target: [-0.24, 0.54, 0.22], color: '#38BDF8', side: 'left', ySlot: 0.68 }
      );
    }
    stage.callouts.setAnnotations(ann);

    const bpm = state.rate === 'exercise' ? 135 : 72;
    const desc = {
      both: '<strong>雙循環解剖流向：</strong>箭頭直接沿真實血管進出！左側<strong>主動脈弓（紅・離心）</strong>送充氧血至全身、經大靜脈（藍・回心）回右心；右側<strong>肺動脈（藍・離心）</strong>送缺氧血至肺部換氣、經肺靜脈（紅・回心）回左心。',
      systemic: '<strong>🔴→🔵 體循環：</strong>左心室 → 頂部紅色<strong>主動脈弓</strong>（充氧血）→ 全身微血管氣體交換（紅轉藍）→ 左側藍色<strong>上下大靜脈</strong>（缺氧血）→ 右心房 → 右心室。',
      pulmonary: '<strong>🔵→🔴 肺循環：</strong>右心室 → 右上藍色<strong>肺動脈</strong>（缺氧血，破除動脈必充氧迷思！）→ 肺泡微血管吸氧（藍轉紅）→ <strong>肺靜脈</strong>（充氧血）→ 左心房 → 左心室。'
    }[state.loop];

    stage.readout.innerHTML =
      `<strong>❤️ NAT-BIO-006 心臟解剖 GLB｜心率 ${bpm} 次／分</strong>` +
      `<p style="margin:6px 0 0;">${desc}</p>`;
  }

  const gLoop = addToolbarGroup(stage.toolbar, '循環高亮：');
  makeToggleButtons(gLoop, [
    { key: 'both', label: '🔁 完整雙循環' },
    { key: 'systemic', label: '🔴 體循環' },
    { key: 'pulmonary', label: '🔵 肺循環' }
  ], state.loop, (k) => { state.loop = k; updateReadout(); });

  const gRate = addToolbarGroup(stage.toolbar, '心搏頻率：');
  makeToggleButtons(gRate, [
    { key: 'rest', label: '😌 靜止 (72 bpm)' },
    { key: 'exercise', label: '🏃 運動 (135 bpm)' }
  ], state.rate, (k) => { state.rate = k; updateReadout(); });

  updateReadout();

  let flowT = 0;
  const tanTmp = new THREE.Vector3();
  const quatTmp = new THREE.Quaternion();
  stage.start((dt, t) => {
    const hz = state.rate === 'exercise' ? 2.25 : 1.2;
    const beat = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * hz)), 6);
    const s = 1 + beat * 0.04;
    stage.modelAnchor.scale.set(s, 1 + beat * 0.02, s);

    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0.016;
    flowT = (flowT + safeDt * (state.rate === 'exercise' ? 0.36 : 0.18)) % 1;

    for (const o of sysArrows) {
      const u = Math.min(0.998, Math.max(0.002, ((flowT + o.offset) % 1 + 1) % 1));
      o.mesh.position.copy(systemicCurve.getPointAt(u));
      tanTmp.copy(systemicCurve.getTangentAt(u)).normalize();
      quatTmp.setFromUnitVectors(upVec, tanTmp);
      o.mesh.quaternion.copy(quatTmp);
      const redW = u < 0.46 ? 1 : (u < 0.58 ? 1 - (u - 0.46) / 0.12 : 0);
      o.mat.color.copy(colBlue).lerp(colRed, redW);
      o.mat.emissive.copy(colBlueEm).lerp(colRedEm, redW);
    }

    for (const o of pulArrows) {
      const u = Math.min(0.998, Math.max(0.002, ((flowT + o.offset) % 1 + 1) % 1));
      o.mesh.position.copy(pulmonaryCurve.getPointAt(u));
      tanTmp.copy(pulmonaryCurve.getTangentAt(u)).normalize();
      quatTmp.setFromUnitVectors(upVec, tanTmp);
      o.mesh.quaternion.copy(quatTmp);
      const redW = u < 0.46 ? 0 : (u < 0.58 ? (u - 0.46) / 0.12 : 1);
      o.mat.color.copy(colBlue).lerp(colRed, redW);
      o.mat.emissive.copy(colBlueEm).lerp(colRedEm, redW);
    }
  });

  return stage.cleanup;
}

/* =========================================================================
 * 3. SCI_8_2_2：3D 凸透鏡光具座與折射光束（GLB: NAT-PHY-013）
 * ========================================================================= */
function mountLensModel(containerEl, meta) {
  const stage = createInteractiveGLBStage(containerEl, meta, {
    bgColor: 0x161D26,
    cameraPos: [0.15, 1.25, 3.25],
    target: [0, 0.55, 0]
  });
  if (stage.failed) return stage.cleanup;

  stage.loadGLB('assets/models/NAT-PHY-013.glb', 'NAT-PHY-013 透鏡成像 GLB', 1.65);
  // 將光具座 GLB 旋轉 90° 使軌道與光軸同沿 X 軸左右對齊
  stage.modelAnchor.rotation.y = Math.PI / 2;

  const f = 0.85;
  const state = { u: 2.0 };
  const y0 = 0.56;
  const z0 = 0.0;

  // 貼合透鏡中心的主光軸與兩條特殊折射光線
  const axisGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-2.3, y0, z0),
    new THREE.Vector3(2.3, y0, z0)
  ]);
  const axisLine = new THREE.Line(axisGeo, new THREE.LineBasicMaterial({ color: 0x94A3B8 }));
  stage.overlayGroup.add(axisLine);

  const ray1 = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xFBBF24 }));
  const ray2 = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x38BDF8 }));
  stage.overlayGroup.add(ray1, ray2);

  // 焦點標記 F, F'
  const fDotGeo = new THREE.SphereGeometry(0.036, 10, 10);
  const fDotMat = new THREE.MeshBasicMaterial({ color: 0xFDE047 });
  for (const fx of [-f, f]) {
    const fd = new THREE.Mesh(fDotGeo, fDotMat);
    fd.position.set(fx, y0, z0);
    stage.overlayGroup.add(fd);
  }

  const objArrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.36, 12),
    new THREE.MeshStandardMaterial({ color: 0xF97316, emissive: 0xEA580C, emissiveIntensity: 0.65 })
  );
  const imgArrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.36, 12),
    new THREE.MeshStandardMaterial({ color: 0x34D399, emissive: 0x10B981, emissiveIntensity: 0.65, transparent: true, opacity: 0.9 })
  );
  stage.overlayGroup.add(objArrow, imgArrow);

  const lblObj = createLabelSprite('物體 u', { dotColor: '#F97316' });
  const lblImg = createLabelSprite('成像 v', { dotColor: '#10B981' });
  stage.overlayGroup.add(lblObj, lblImg);

  function updateOptics() {
    const u = state.u;
    const hObj = 0.36;
    const objX = -Math.min(2.15, u * f * 0.88);
    const uWorld = Math.abs(objX);
    objArrow.position.set(objX, y0 + hObj / 2, z0);
    lblObj.position.set(objX, y0 + hObj + 0.22, z0);

    let summary = '';
    if (Math.abs(uWorld - f) < 0.06) {
      imgArrow.visible = false;
      lblImg.visible = false;
      const slope = -hObj / f;
      ray1.geometry.setFromPoints([
        new THREE.Vector3(objX, y0 + hObj, z0),
        new THREE.Vector3(0, y0 + hObj, z0),
        new THREE.Vector3(2.1, y0 + hObj + slope * 2.1, z0)
      ]);
      ray2.geometry.setFromPoints([
        new THREE.Vector3(objX, y0 + hObj, z0),
        new THREE.Vector3(2.1, y0 + slope * 2.1, z0)
      ]);
      summary = 'u = f（焦點上）：折射光線平行射出，<strong>無法成像</strong>（手電筒／探照燈原理）。';
    } else {
      const vWorld = (uWorld * f) / (uWorld - f);
      const m = -vWorld / uWorld;
      const imgX = Math.max(-2.15, Math.min(2.15, vWorld));
      const hImg = Math.max(-0.78, Math.min(0.78, hObj * m));
      imgArrow.visible = true;
      lblImg.visible = true;
      imgArrow.scale.set(1, Math.min(2.0, Math.abs(m)), 1);
      imgArrow.rotation.z = m < 0 ? Math.PI : 0;
      imgArrow.position.set(imgX, y0 + hImg / 2, z0);
      imgArrow.material.opacity = vWorld < 0 ? 0.55 : 0.92;
      lblImg.position.set(imgX, y0 + hImg + (m < 0 ? -0.22 : 0.22), z0);

      ray1.geometry.setFromPoints([
        new THREE.Vector3(objX, y0 + hObj, z0),
        new THREE.Vector3(0, y0 + hObj, z0),
        new THREE.Vector3(imgX, y0 + hImg, z0)
      ]);
      ray2.geometry.setFromPoints([
        new THREE.Vector3(objX, y0 + hObj, z0),
        new THREE.Vector3(0, y0, z0),
        new THREE.Vector3(imgX, y0 + hImg, z0)
      ]);

      const vRatio = vWorld / f;
      if (uWorld > 2 * f + 0.05) summary = `u > 2f（物距 ${(uWorld / f).toFixed(1)}f）：像距 v = ${vRatio.toFixed(2)}f，成<strong>倒立縮小實像</strong>（照相機／眼睛原理）。`;
      else if (Math.abs(uWorld - 2 * f) <= 0.12) summary = `u = 2f：像距 v = 2.0f，成<strong>倒立等大實像</strong>（影印機等比例複印）。`;
      else if (uWorld > f) summary = `f < u < 2f（物距 ${(uWorld / f).toFixed(1)}f）：像距 v = ${vRatio.toFixed(2)}f，成<strong>倒立放大實像</strong>（投影機原理）。`;
      else summary = `u < f（物距 ${(uWorld / f).toFixed(1)}f）：成<strong>正立放大虛像</strong>（放大鏡原理，虛像與物體同側）。`;
    }

    stage.readout.innerHTML =
      `<strong>🔍 NAT-PHY-013 透鏡光具座 GLB（光軸已對齊）｜物距 u = ${(uWorld / f).toFixed(1)}f</strong>` +
      `<p style="margin:6px 0 0;">${summary}</p>`;
  }

  const gPreset = addToolbarGroup(stage.toolbar, '經典物距：');
  makeToggleButtons(gPreset, [
    { key: '2.5', label: 'u > 2f (相機)' },
    { key: '2.0', label: 'u = 2f (等大)' },
    { key: '1.4', label: 'f < u < 2f (投影機)' },
    { key: '0.6', label: 'u < f (放大鏡)' }
  ], '2.5', (k) => {
    state.u = parseFloat(k);
    slider.value = String(state.u);
    updateOptics();
  });

  const gSlider = addToolbarGroup(stage.toolbar, '微調物距 u：');
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0.5';
  slider.max = '3.0';
  slider.step = '0.1';
  slider.value = String(state.u);
  slider.addEventListener('input', () => {
    state.u = parseFloat(slider.value);
    updateOptics();
  });
  gSlider.appendChild(slider);

  updateOptics();
  return stage.cleanup;
}

/* =========================================================================
 * 4. SCI_9_3_3：3D 立體電路實驗板與電子能量流（GLB: NAT-PHY-016 / 015）
 * ========================================================================= */
function mountCircuitModel(containerEl, meta) {
  const stage = createInteractiveGLBStage(containerEl, meta, {
    bgColor: 0x1A222C,
    cameraPos: [1.65, 1.35, 1.85],
    target: [0, 0.28, 0]
  });
  if (stage.failed) return stage.cleanup;

  const state = { mode: 'series', closed: true, voltage: 6 };
  stage.loadGLB('assets/models/NAT-PHY-016.glb', 'NAT-PHY-016 串並聯電路 GLB', 1.65);

  // 緊貼電路實驗板紅導線的立體電流箭頭路徑（串聯單迴路 vs 並聯雙支路分流）
  const mainLoop = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.42, 0.16, 0.36),   // 電池盒正極
    new THREE.Vector3(-0.32, 0.16, 0.36),  // 經前端導線至開關
    new THREE.Vector3(-0.56, 0.18, 0.02),  // 左側支點
    new THREE.Vector3(-0.46, 0.22, -0.34), // 經後排燈泡座
    new THREE.Vector3(0.32, 0.22, -0.34),  // 燈泡串接
    new THREE.Vector3(0.56, 0.18, 0.04)    // 回到電池負極
  ], true);

  const branchLoop = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.46, 0.20, 0.04),
    new THREE.Vector3(-0.08, 0.20, 0.04),
    new THREE.Vector3(0.36, 0.20, 0.04),
    new THREE.Vector3(0.36, 0.22, -0.26),
    new THREE.Vector3(-0.46, 0.22, -0.26)
  ], true);

  const mainTube = new THREE.Mesh(
    new THREE.TubeGeometry(mainLoop, 64, 0.012, 8, true),
    new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.55 })
  );
  const branchTube = new THREE.Mesh(
    new THREE.TubeGeometry(branchLoop, 48, 0.011, 8, true),
    new THREE.MeshBasicMaterial({ color: 0xFBBF24, transparent: true, opacity: 0.65 })
  );
  stage.overlayGroup.add(mainTube, branchTube);

  const arrowGeo = new THREE.ConeGeometry(0.032, 0.095, 10);
  const electronMat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, emissive: 0x0EA5E9, emissiveIntensity: 0.85 });
  const branchMat = new THREE.MeshStandardMaterial({ color: 0xFDE047, emissive: 0xD97706, emissiveIntensity: 0.85 });
  const electrons = [];
  const branchElectrons = [];
  for (let i = 0; i < 12; i++) {
    const m = new THREE.Mesh(arrowGeo, electronMat);
    stage.overlayGroup.add(m);
    electrons.push({ mesh: m, offset: i / 12 });
  }
  for (let i = 0; i < 6; i++) {
    const bm = new THREE.Mesh(arrowGeo, branchMat);
    stage.overlayGroup.add(bm);
    branchElectrons.push({ mesh: bm, offset: i / 6 });
  }

  const bulbGlow = new THREE.PointLight(0xFDE047, 0, 5);
  bulbGlow.position.set(-0.05, 0.85, -0.22);
  stage.overlayGroup.add(bulbGlow);

  function updateCircuit() {
    const R = 3; // 單燈泡 3Ω
    const req = state.mode === 'series' ? R * 2 : R / 2;
    const I = state.closed ? state.voltage / req : 0;
    const P = state.closed ? state.voltage * I : 0;
    bulbGlow.intensity = state.closed ? Math.min(4.5, P * 0.14) : 0;
    mainTube.visible = state.closed;
    branchTube.visible = state.closed && state.mode === 'parallel';
    electrons.forEach((e) => { e.mesh.visible = state.closed; });
    branchElectrons.forEach((e) => { e.mesh.visible = state.closed && state.mode === 'parallel'; });

    stage.callouts.setAnnotations([
      { label: '電池電源 (' + state.voltage + 'V)', target: [0.38, 0.22, 0.34], color: '#FBBF24', side: 'right', ySlot: 0.62 },
      { label: '燈泡負載（電能→光熱）', target: [-0.08, 0.32, -0.28], color: '#FDE047', side: 'left', ySlot: 0.22 },
      { label: state.mode === 'parallel' ? '並聯分流支路' : '串聯單一迴路', target: [-0.46, 0.18, 0.12], color: '#38BDF8', side: 'left', ySlot: 0.62 }
    ]);

    stage.readout.innerHTML =
      `<strong>⚡ NAT-PHY-016 電路實體 GLB｜${state.mode === 'series' ? '串聯 (R總 = 6Ω)' : '並聯 (R總 = 1.5Ω)'}｜開關：${state.closed ? '閉合通電' : '斷路'}</strong>` +
      `<p style="margin:6px 0 0;">電源 <strong>${state.voltage} V</strong> → 總電流 <strong>I = ${I.toFixed(2)} A</strong>、總電功率 <strong>P = ${P.toFixed(1)} W</strong>。` +
      `${state.mode === 'parallel' ? '並聯各支路獨立享滿電壓，總電阻變小、總電流與亮度大幅提升！' : '串聯電流處處相等但電壓平分，總電阻較大、單燈較暗。'}</p>`;
  }

  const gMode = addToolbarGroup(stage.toolbar, '電路接法：');
  makeToggleButtons(gMode, [
    { key: 'series', label: '🔗 串聯電路' },
    { key: 'parallel', label: '🔀 並聯電路' }
  ], state.mode, (k) => { state.mode = k; updateCircuit(); });

  const gSw = addToolbarGroup(stage.toolbar, '開關：');
  makeToggleButtons(gSw, [
    { key: 'on', label: '⚡ 閉合通電' },
    { key: 'off', label: '⛔ 斷開斷路' }
  ], 'on', (k) => { state.closed = k === 'on'; updateCircuit(); });

  const gV = addToolbarGroup(stage.toolbar, '電壓：');
  makeToggleButtons(gV, [
    { key: '3', label: '3V' },
    { key: '6', label: '6V' },
    { key: '9', label: '9V' }
  ], '6', (k) => { state.voltage = Number(k); updateCircuit(); });

  updateCircuit();

  let flow = 0;
  const upV = new THREE.Vector3(0, 1, 0);
  const tanV = new THREE.Vector3();
  const qTmp = new THREE.Quaternion();
  stage.start((dt) => {
    if (!state.closed) return;
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0.016;
    const speed = (state.mode === 'parallel' ? 0.45 : 0.20) * (state.voltage / 6);
    flow = (flow + safeDt * speed) % 1;
    for (const e of electrons) {
      const u = Math.min(0.998, Math.max(0.002, ((flow + e.offset) % 1 + 1) % 1));
      e.mesh.position.copy(mainLoop.getPointAt(u));
      tanV.copy(mainLoop.getTangentAt(u)).normalize();
      qTmp.setFromUnitVectors(upV, tanV);
      e.mesh.quaternion.copy(qTmp);
    }
    if (state.mode === 'parallel') {
      for (const b of branchElectrons) {
        const u = Math.min(0.998, Math.max(0.002, ((flow * 1.1 + b.offset) % 1 + 1) % 1));
        b.mesh.position.copy(branchLoop.getPointAt(u));
        tanV.copy(branchLoop.getTangentAt(u)).normalize();
        qTmp.setFromUnitVectors(upV, tanV);
        b.mesh.quaternion.copy(qTmp);
      }
    }
  });

  return stage.cleanup;
}

/* =========================================================================
 * 5. SOC_G1_C3：3D 台灣中央山脈立體地形與焚風氣流（GLB: GEO-006）
 * ========================================================================= */
function mountFoehnModel(containerEl, meta) {
  const stage = createInteractiveGLBStage(containerEl, meta, {
    bgColor: 0xECE7DA,
    cameraPos: [1.55, 1.15, 1.85],
    target: [0, 0.26, 0]
  });
  if (stage.failed) return stage.cleanup;

  stage.loadGLB('assets/models/GEO-006.glb', 'GEO-006 臺灣自然地形 GLB', 1.65);

  const state = { wind: 'east', showLabels: true };

  // 緊貼台灣中央山脈 GLB 實際山脊高度（y: 0.14 → 0.56 → 0.14）
  const windCurveEast = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.86, 0.14, 0.12),
    new THREE.Vector3(0.42, 0.38, 0.08),
    new THREE.Vector3(0.02, 0.56, 0.0),
    new THREE.Vector3(-0.40, 0.36, -0.05),
    new THREE.Vector3(-0.86, 0.14, -0.10)
  ]);
  const windCurveWest = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.86, 0.14, -0.10),
    new THREE.Vector3(-0.40, 0.36, -0.05),
    new THREE.Vector3(0.02, 0.56, 0.0),
    new THREE.Vector3(0.42, 0.38, 0.08),
    new THREE.Vector3(0.86, 0.14, 0.12)
  ]);

  // 立體氣流方向箭頭（迎風藍→山頂凝結→背風乾熱橘紅）
  const airGeo = new THREE.ConeGeometry(0.036, 0.11, 10);
  const airParticles = [];
  for (let i = 0; i < 12; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: 0x38BDF8, emissive: 0x0284C7, emissiveIntensity: 0.45 });
    const m = new THREE.Mesh(airGeo, mat);
    stage.overlayGroup.add(m);
    airParticles.push({ mesh: m, mat, offset: i / 12 });
  }

  function updateFoehn() {
    const isEast = state.wind === 'east';
    stage.callouts.setAnnotations([
      { label: '山頂 3000m 凝結降雨', target: [0.02, 0.42, 0], color: '#334155', side: 'left', ySlot: 0.18 },
      { label: '迎風面 −0.6°C/100m', target: [isEast ? 0.38 : -0.38, 0.24, 0.10], color: '#0284C7', side: isEast ? 'right' : 'left', ySlot: 0.50 },
      { label: '背風面焚風 +1.0°C/100m', target: [isEast ? -0.38 : 0.38, 0.24, -0.06], color: '#EA580C', side: isEast ? 'left' : 'right', ySlot: 0.50 }
    ]);
    stage.callouts.setVisible(state.showLabels);

    stage.readout.innerHTML =
      `<strong>🌬 GEO-006 臺灣立體地形 GLB｜${isEast ? '東側迎風（花蓮降雨）→ 西側背風（台中／新竹焚風）' : '西側迎風（西南氣流降雨）→ 東側背風（台東大武焚風）'}</strong>` +
      `<p style="margin:6px 0 0;">假設迎風面平地 26°C，翻越 3000m 中央山脈降溫 18°C 至 8°C；下沉背風面因失去水氣以乾絕熱增溫 30°C，抵達平地飆升至 <strong>38°C 乾熱焚風</strong>！</p>`;
  }

  const gWind = addToolbarGroup(stage.toolbar, '氣流方向：');
  makeToggleButtons(gWind, [
    { key: 'east', label: '🌊 東南風（西側焚風）' },
    { key: 'west', label: '🌬 西南風（台東焚風）' }
  ], state.wind, (k) => { state.wind = k; updateFoehn(); });

  const gLbl = addToolbarGroup(stage.toolbar, '標牌：');
  makeToggleButtons(gLbl, [
    { key: 'on', label: '🏷 顯示溫度標牌' },
    { key: 'off', label: '隱藏標牌' }
  ], 'on', (k) => { state.showLabels = k === 'on'; updateFoehn(); });

  updateFoehn();

  let tFlow = 0;
  const upF = new THREE.Vector3(0, 1, 0);
  const tanF = new THREE.Vector3();
  const qF = new THREE.Quaternion();
  stage.start((dt) => {
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0.016;
    tFlow = (tFlow + safeDt * 0.24) % 1;
    const curve = state.wind === 'east' ? windCurveEast : windCurveWest;
    for (const p of airParticles) {
      const u = Math.min(0.998, Math.max(0.002, ((tFlow + p.offset) % 1 + 1) % 1));
      p.mesh.position.copy(curve.getPointAt(u));
      tanF.copy(curve.getTangentAt(u)).normalize();
      qF.setFromUnitVectors(upF, tanF);
      p.mesh.quaternion.copy(qF);
      if (u < 0.5) {
        p.mat.color.setHex(0x38BDF8);
        p.mat.emissive.setHex(0x0284C7);
      } else {
        p.mat.color.setHex(0xFB923C);
        p.mat.emissive.setHex(0xEA580C);
      }
    }
  });

  return stage.cleanup;
}

/* =========================================================================
 * 6. SCI_9_3_4：3D 地層截切定律與聚合板塊（GLB: NAT-EAR-002 / 003）
 * ========================================================================= */
function mountGeologyModel(containerEl, meta) {
  const stage = createInteractiveGLBStage(containerEl, meta, {
    bgColor: 0x201E1B,
    cameraPos: [2.45, 1.8, 2.75],
    target: [0, 0.78, 0]
  });
  if (stage.failed) return stage.cleanup;

  const STAGES = [
    { key: '1', label: '① 水平沉積', glb: 'assets/models/NAT-EAR-001.glb', note: '沉積物依「疊置定律」由下而上水平堆積：底層最老、頂層較新。', tilt: 0, glow: 0 },
    { key: '2', label: '② 板塊褶皺', glb: 'assets/models/NAT-EAR-002.glb', note: '菲律賓海板塊與歐亞板塊聚合擠壓，原本水平的地層彎曲形成背斜與向斜褶皺。', tilt: 0.08, glow: 0.15 },
    { key: '3', label: '③ 隆起侵蝕', glb: 'assets/models/NAT-EAR-003.glb', note: '地殼抬升露出海面遭受風化侵蝕，形成紀錄時間中斷的「不整合面」。', tilt: 0.12, glow: 0.1 },
    { key: '4', label: '④ 逆斷層錯動', glb: 'assets/models/NAT-EAR-002.glb', note: '持續壓力使岩層斷裂錯動（上盤相對上升＝逆斷層），斷層比被切斷的地層更年輕！', tilt: 0.16, glow: 0.4 },
    { key: '5', label: '⑤ 火成岩脈切穿', glb: 'assets/models/NAT-EAR-002.glb', note: '熾熱岩漿沿裂隙侵入冷卻成火成岩脈，同時切穿沉積岩與斷層 → <strong>切穿者最新（截切定律）</strong>！', tilt: 0.16, glow: 1.0 }
  ];

  let activeIdx = 0;
  const magmaLight = new THREE.PointLight(0xFF5722, 0, 5);
  magmaLight.position.set(0, 0.9, 0.8);
  stage.overlayGroup.add(magmaLight);

  function applyStage(idx) {
    activeIdx = idx;
    const s = STAGES[idx];
    stage.loadGLB(s.glb, `地質階段 ${s.label} GLB`, 1.65);
    const ann = [
      { label: '地球內部構造（地殼／地函）', target: [-0.36, 0.58, 0.18], color: '#38BDF8', side: 'left', ySlot: 0.26 },
      { label: '地層剖面（下老上新）', target: [0.28, 0.44, 0.08], color: '#FACC15', side: 'right', ySlot: 0.42 }
    ];
    if (idx >= 4) ann.push({ label: '火成岩脈切穿（最新）', target: [0.36, 0.66, 0.12], color: '#FB7185', side: 'right', ySlot: 0.18 });
    stage.callouts.setAnnotations(ann);
    magmaLight.intensity = s.glow * 3.2;
    stage.readout.innerHTML =
      `<strong>🌋 階段 ${s.label}（GLB 實體地質模型）</strong>` +
      `<p style="margin:6px 0 0;">${s.note}</p>`;
  }

  const gStage = addToolbarGroup(stage.toolbar, '演化步驟：');
  makeToggleButtons(gStage, STAGES.map((s) => ({ key: s.key, label: s.label })), '1', (k) => {
    applyStage(Number(k) - 1);
  });

  applyStage(0);

  stage.start((dt, t) => {
    const s = STAGES[activeIdx];
    stage.modelAnchor.rotation.z += (s.tilt - stage.modelAnchor.rotation.z) * Math.min(1, dt * 4);
    stage.modelAnchor.rotation.y += dt * 0.18;
    if (s.glow > 0) {
      magmaLight.intensity = s.glow * (2.6 + Math.sin(t * 5) * 0.7);
    }
  });

  return stage.cleanup;
}

/* =========================================================================
 * 7. SCI_9_3_5：3D 日地月 23.5° 傾斜公轉與潮汐儀（GLB: NAT-EAR-007 / 009）
 * ========================================================================= */
function mountAstronomyModel(containerEl, meta) {
  const stage = createInteractiveGLBStage(containerEl, meta, {
    bgColor: 0x0E1525,
    cameraPos: [2.5, 1.85, 2.85],
    target: [0, 0.8, 0]
  });
  if (stage.failed) return stage.cleanup;

  stage.loadGLB('assets/models/NAT-EAR-007.glb', 'NAT-EAR-007 日地月運動 GLB', 1.68);

  const state = { season: 'summer', moon: 'full' };

  const SEASON_INFO = {
    spring: { angle: 0, lat: '赤道（0°）', note: '春分：陽光直射赤道，全球晝夜等長（各 12 小時）。' },
    summer: { angle: Math.PI * 0.5, lat: '北回歸線（23.5°N）', note: '夏至：陽光直射北回歸線（嘉義／花蓮），台灣晝最長、夜最短！' },
    autumn: { angle: Math.PI, lat: '赤道（0°）', note: '秋分：陽光再次直射赤道，全球晝夜等長。' },
    winter: { angle: Math.PI * 1.5, lat: '南回歸線（23.5°S）', note: '冬至：陽光直射南回歸線，台灣太陽仰角最低、夜最長。' }
  };

  const MOON_INFO = {
    new: { angle: 0, spring: true, note: '初一朔（日地月成一直線）：太陽與月球引力疊加 → <strong>大潮</strong>（潮差最大）！' },
    first: { angle: Math.PI * 0.5, spring: false, note: '初七上弦（日地月呈 90°）：引力互相抵銷 → <strong>小潮</strong>（潮差最小）。' },
    full: { angle: Math.PI, spring: true, note: '十五望（日地月成一直線）：太陽與月球引力疊加 → <strong>大潮</strong>（潮差最大）！' },
    last: { angle: Math.PI * 1.5, spring: false, note: '廿二下弦（日地月呈 90°）：引力互相抵銷 → <strong>小潮</strong>（潮差最小）。' }
  };

  // 貼合地球儀座的潮汐引力橢圓環與直射太陽光指標
  const tideRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.016, 10, 48),
    new THREE.MeshStandardMaterial({ color: 0x38BDF8, emissive: 0x0284C7, emissiveIntensity: 0.75, transparent: true, opacity: 0.85 })
  );
  tideRing.rotation.x = Math.PI / 2;
  tideRing.position.set(-0.20, 0.68, 0.02);
  stage.overlayGroup.add(tideRing);

  const sunOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xFDE047 })
  );
  stage.overlayGroup.add(sunOrb);

  function updateAstro() {
    const s = SEASON_INFO[state.season];
    const m = MOON_INFO[state.moon];
    stage.callouts.setAnnotations([
      { label: '地球（23.5° 傾斜地軸）', target: [-0.20, 0.70, 0.05], color: '#38BDF8', side: 'left', ySlot: 0.22 },
      { label: m.spring ? '潮汐隆起（大潮最大）' : '潮汐隆起（小潮較平）', target: [-0.20, 0.68, 0.46], color: '#60A5FA', side: 'left', ySlot: 0.56 },
      { label: '月球公轉與滿／新月相', target: [0.34, 0.64, 0.02], color: '#FDE047', side: 'right', ySlot: 0.30 }
    ]);
    stage.readout.innerHTML =
      `<strong>🌙 NAT-EAR-007 日地月天文 GLB｜直射緯度：${s.lat}｜${m.spring ? '🌊 大潮' : '〰 小潮'}</strong>` +
      `<p style="margin:6px 0 0;">${s.note}<br/>${m.note}</p>`;
  }

  const gSeason = addToolbarGroup(stage.toolbar, '四季節氣：');
  makeToggleButtons(gSeason, [
    { key: 'spring', label: '🌸 春分' },
    { key: 'summer', label: '☀ 夏至' },
    { key: 'autumn', label: '🍁 秋分' },
    { key: 'winter', label: '❄ 冬至' }
  ], state.season, (k) => { state.season = k; updateAstro(); });

  const gMoon = addToolbarGroup(stage.toolbar, '月相潮汐：');
  makeToggleButtons(gMoon, [
    { key: 'new', label: '🌑 初一朔 (大潮)' },
    { key: 'first', label: '🌓 初七上弦 (小潮)' },
    { key: 'full', label: '🌕 十五望 (大潮)' },
    { key: 'last', label: '🌗 廿二下弦 (小潮)' }
  ], state.moon, (k) => { state.moon = k; updateAstro(); });

  updateAstro();

  let curSun = SEASON_INFO[state.season].angle;
  let curScaleX = 1.25;
  stage.start((dt) => {
    const s = SEASON_INFO[state.season];
    const m = MOON_INFO[state.moon];
    curSun += (s.angle - curSun) * Math.min(1, dt * 4);
    const sx = Math.cos(curSun) * 2.15;
    const sz = -Math.sin(curSun) * 2.15;
    sunOrb.position.set(sx, 1.15, sz);
    stage.keyLight.position.set(sx * 2.2, 3.2, sz * 2.2);

    const targetScaleX = m.spring ? 1.28 : 1.04;
    curScaleX += (targetScaleX - curScaleX) * Math.min(1, dt * 5);
    tideRing.scale.set(curScaleX, m.spring ? 0.86 : 1.0, 1);
    tideRing.rotation.z = curSun + m.angle;
    stage.modelAnchor.rotation.y += dt * 0.22;
  });

  return stage.cleanup;
}

/* =========================================================================
 * 模型登錄表與全域匯出 API (window.JuniorLab3D)
 * ========================================================================= */
const MODEL_BUILDERS = {
  SCI_7_1_1: mountCellModel,
  SCI_7_1_3: mountHeartModel,
  SCI_8_2_2: mountLensModel,
  SCI_9_3_3: mountCircuitModel,
  SOC_G1_C3: mountFoehnModel,
  SCI_9_3_4: mountGeologyModel,
  SCI_9_3_5: mountAstronomyModel
};

const JuniorLab3D = {
  hasModel(unitId) {
    return Object.prototype.hasOwnProperty.call(MODEL_BUILDERS, unitId) ||
      JuniorGLBViewer.hasUnitModels(unitId);
  },

  getMeta(unitId) {
    if (MODEL_META[unitId]) {
      return { ...MODEL_META[unitId] };
    }
    if (JuniorGLBViewer.hasUnitModels(unitId)) {
      const ids = JuniorGLBViewer.UNIT_MODEL_MAP[unitId] || [];
      return {
        title: `Three.js 3D 實體教學模型（${ids.join(' / ')}）`,
        subtitle: '拖曳 360° 旋轉、縮放檢視高解析 PBR 立體模型細節',
        hint: '左鍵拖曳旋轉・右鍵平移・滾輪縮放'
      };
    }
    return null;
  },

  mount(unitId, containerEl) {
    const builder = MODEL_BUILDERS[unitId];
    const meta = this.getMeta(unitId);
    const hasGlb = JuniorGLBViewer.hasUnitModels(unitId);
    if ((!builder && !hasGlb) || !containerEl) {
      return function noop() {};
    }

    // 7 大旗艦單元：直接提供「🧪 互動參數 3D (GLB)」與「🧊 本單元多模型切換 (GLB)」皆使用真實 GLB！
    if (builder && hasGlb) {
      containerEl.innerHTML =
        '<div class="glb-submode-bar">' +
          '<button type="button" class="btn-light active" data-sub="sim">🧪 互動參數 3D 實驗台 (GLB)</button>' +
          '<button type="button" class="btn-light" data-sub="glb">🧊 本單元全部 GLB 檢視</button>' +
        '</div>' +
        '<div class="glb-submode-host"></div>';
      const host = containerEl.querySelector('.glb-submode-host');
      const btns = containerEl.querySelectorAll('.glb-submode-bar button');
      let activeCleanup = null;

      function switchSub(mode) {
        if (typeof activeCleanup === 'function') {
          activeCleanup();
          activeCleanup = null;
        }
        host.innerHTML = '';
        btns.forEach((b) => b.classList.toggle('active', b.dataset.sub === mode));
        if (mode === 'sim') {
          try {
            const c = builder(host, MODEL_META[unitId]);
            activeCleanup = typeof c === 'function' ? c : null;
          } catch (err) {
            activeCleanup = createFallbackUI(host, meta, err && err.message ? err.message : '初始化例外');
          }
        } else {
          activeCleanup = JuniorGLBViewer.mountUnitModels(unitId, host);
        }
      }

      btns.forEach((b) => b.addEventListener('click', () => switchSub(b.dataset.sub)));
      switchSub('sim');

      return function cleanup() {
        if (typeof activeCleanup === 'function') {
          activeCleanup();
          activeCleanup = null;
        }
      };
    }

    if (hasGlb) {
      return JuniorGLBViewer.mountUnitModels(unitId, containerEl);
    }

    try {
      const cleanup = builder(containerEl, meta);
      return typeof cleanup === 'function' ? cleanup : function noop() {};
    } catch (err) {
      return createFallbackUI(containerEl, meta, err && err.message ? err.message : '初始化例外');
    }
  }
};

window.JuniorLab3D = JuniorLab3D;
export default JuniorLab3D;
