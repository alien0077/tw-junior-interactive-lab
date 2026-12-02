/* ==========================================================================
   sim-engines-sci-soc.js — 自然科 (14個) & 社會科 (8個) 互動視覺引擎庫
   自動註冊至 window.JuniorSimEngines.RENDERERS
   ========================================================================== */
(function (global) {
  'use strict';

  var R = global.JuniorSimEngines.RENDERERS;

  /* ========================================================================
     自然科互動視覺引擎 (14 個)
     ======================================================================== */

  // 16. 細胞滲透作用（紅血球 vs 植物細胞壁）
  R.s_cell_osmosis = function (p) {
    var salt = 0.9; // 0 (純水) | 0.9 (生理食鹽水) | 5 (濃鹽水)
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      // 左邊：紅血球
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#0f172a';
      ctx.fillText('動物紅血球（無細胞壁）', 140, 40);
      if (salt === 0) {
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.arc(140, 165, 76, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#dc2626'; ctx.fillText('💥 吸水過度脹破！', 140, 170);
      } else {
        var rRbc = salt === 0.9 ? 54 : 34;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(140, 165, rRbc, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillText(salt === 0.9 ? '正常雙凹' : '脫水皺縮', 140, 170);
      }

      // 右邊：植物細胞（堅硬細胞壁）
      ctx.fillStyle = '#0f172a';
      ctx.fillText('植物細胞（有硬細胞壁）', 395, 40);
      ctx.strokeStyle = '#15803d'; ctx.lineWidth = 6;
      ctx.strokeRect(320, 95, 150, 140);
      var shrink = salt === 5 ? 26 : (salt === 0.9 ? 8 : 2);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(320 + shrink, 95 + shrink, 150 - shrink * 2, 140 - shrink * 2);
      ctx.fillStyle = '#14532d';
      ctx.fillText(salt === 0 ? '飽滿膨壓不破！' : (salt === 0.9 ? '正常平衡' : '細胞膜萎縮(質離)'), 395, 170);
    }
    p.controlsEl.innerHTML =
      '<button class="btn-light sco-b" data-s="0">💧 泡入純水 (0%)</button>' +
      '<button class="btn-light sco-b active" data-s="0.9">🏥 生理食鹽水 (0.9%)</button>' +
      '<button class="btn-light sco-b" data-s="5">🧂 濃鹽水 (5%)</button>';
    function update() {
      p.readoutEl.innerHTML = salt === 0
        ? '🚨 <strong>純水（低張）：</strong>水大量衝進細胞！紅血球無硬殼護體會脹破，植物靠<strong>細胞壁</strong>頂住只會變飽滿！'
        : (salt === 0.9
          ? '✅ <strong>0.9% 生理食鹽水（等張）：</strong>水進水出一樣多，達到動態平衡！'
          : '🧂 <strong>濃鹽水（高張）：</strong>鹽進不去細胞膜，細胞內的水大量往外衝，導致紅血球皺縮、植物質離！');
      draw();
    }
    p.controlsEl.querySelectorAll('.sco-b').forEach(function (b) {
      b.addEventListener('click', function () {
        p.controlsEl.querySelectorAll('.sco-b').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active'); salt = parseFloat(b.getAttribute('data-s')); p.onInteract(); update();
      });
    });
    update();
  };

  // 17. 光合作用 CO2 成長與酵素溫度變性曲線
  R.s_photo_enzyme = function (p) {
    var temp = 37;
    var cooked = false;
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      var ox = 65, oy = 260;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ox, 35); ctx.lineTo(ox, oy); ctx.lineTo(495, oy); ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('溫度 (°C) 0 → 70°C', 280, 290);
      ctx.fillText('酵素活性', ox, 24);

      // 鐘形曲線 (高峰在 37°C)
      ctx.strokeStyle = cooked ? '#94a3b8' : '#16a34a'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (var t = 0; t <= 70; t += 2) {
        var act = cooked ? 0 : Math.max(0, 100 * Math.exp(-Math.pow((t - 37) / 14, 2)) * (t > 58 ? 0 : 1));
        var x = ox + t * 5.8, y = oy - act * 2.0;
        if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      var curAct = cooked ? 0 : (temp > 58 ? 0 : 100 * Math.exp(-Math.pow((temp - 37) / 14, 2)));
      var cx = ox + temp * 5.8, cy = oy - curAct * 2.0;
      ctx.fillStyle = cooked ? '#dc2626' : '#2563eb';
      ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillText(cooked ? '🍳 蛋白質已煮熟變形(永久歸零！)' : temp + '°C (活性 ' + curAct.toFixed(0) + '%)', Math.min(400, Math.max(150, cx)), cy - 14);
    }
    p.controlsEl.innerHTML =
      '<div class="slider-group"><label>調整酵素溫度：<strong id="spe-t">37°C</strong>（試試先拉到 65°C 再降回 37°C！）</label><input id="spe-s" type="range" min="0" max="70" step="1" value="37"></div>' +
      '<button id="spe-res" class="btn-light">↺ 換一組全新酵素</button>';
    function update() {
      if (temp >= 60) cooked = true;
      p.controlsEl.querySelector('#spe-t').textContent = temp + '°C';
      p.readoutEl.innerHTML = cooked
        ? '🚨 <strong>不可逆破壞！</strong>高溫已經把蛋白質酵素像煮雞蛋一樣燙熟變形，現在就算降回 37°C 活性也永遠是 <strong>0%</strong>！'
        : (temp < 12
          ? '❄️ <strong>低溫休眠：</strong>酵素只是被凍僵動作變慢，結構完好，拉回 37°C 馬上復活！'
          : '✅ <strong>37°C 黃金活性區！</strong>別忘了：植物 24 小時都在呼吸，光合作用主要是抓空氣中的 CO₂ 與水長大！');
      draw();
    }
    p.controlsEl.querySelector('#spe-s').addEventListener('input', function (e) { temp = parseInt(e.target.value, 10); p.onInteract(); update(); });
    p.controlsEl.querySelector('#spe-res').addEventListener('click', function () { cooked = false; temp = 37; p.controlsEl.querySelector('#spe-s').value = 37; update(); });
    update();
  };

  // 18. 體循環與肺循環
  R.s_circulation = function (p) {
    var loop = 'pulmonary'; // pulmonary | systemic
    var rafId = null;
    var phase = 0;
    function draw() {
      phase = (phase + 0.008) % 1;
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      // 心臟四腔室簡圖
      ctx.fillStyle = '#dbeafe'; ctx.fillRect(190, 95, 78, 70); ctx.fillRect(190, 165, 78, 80); // 右心(減氧藍)
      ctx.fillStyle = '#fee2e2'; ctx.fillRect(268, 95, 78, 70); ctx.fillRect(268, 165, 78, 80); // 左心(充氧紅)
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2;
      ctx.strokeRect(190, 95, 156, 150);
      ctx.beginPath(); ctx.moveTo(268, 95); ctx.lineTo(268, 245); ctx.moveTo(190, 165); ctx.lineTo(346, 165); ctx.stroke();

      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('右心房', 229, 134); ctx.fillText('右心室', 229, 208);
      ctx.fillText('左心房', 307, 134); ctx.fillText('左心室(最厚)', 307, 208);

      // 上方肺部，下方全身組織
      ctx.fillStyle = '#e0f2fe'; ctx.fillRect(205, 18, 126, 40); ctx.strokeRect(205, 18, 126, 40);
      ctx.fillStyle = '#0369a1'; ctx.fillText('🫁 肺部微血管(換氧)', 268, 43);
      ctx.fillStyle = '#fef3c7'; ctx.fillRect(185, 270, 166, 38); ctx.strokeRect(185, 270, 166, 38);
      ctx.fillStyle = '#92400e'; ctx.fillText('🏃 全身組織微血管', 268, 294);

      // 流動血球
      if (loop === 'pulmonary') {
        var isOut = phase < 0.5;
        var x = isOut ? 140 : 395;
        var y = isOut ? (210 - (phase / 0.5) * 170) : (40 + ((phase - 0.5) / 0.5) * 95);
        ctx.fillStyle = isOut ? '#1d4ed8' : '#dc2626';
        ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillText('肺動脈(藍・減氧!)', 95, 135);
        ctx.fillText('肺靜脈(紅・充氧!)', 445, 135);
      } else {
        var isSysOut = phase < 0.5;
        var sx = isSysOut ? 395 : 140;
        var sy = isSysOut ? (205 + (phase / 0.5) * 85) : (290 - ((phase - 0.5) / 0.5) * 165);
        ctx.fillStyle = isSysOut ? '#dc2626' : '#1d4ed8';
        ctx.beginPath(); ctx.arc(sx, sy, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillText('主動脈(紅・充氧)', 445, 250);
        ctx.fillText('大靜脈(藍・減氧)', 95, 250);
      }
      rafId = global.requestAnimationFrame(draw);
    }
    p.controlsEl.innerHTML =
      '<button id="scir-p" class="btn-light active">🫁 觀察肺循環（破解肺動脈迷思！）</button>' +
      '<button id="scir-s" class="btn-light">🏃 觀察體循環（左心室打全身）</button>';
    function update() {
      p.readoutEl.innerHTML = loop === 'pulmonary'
        ? '🔵 <strong>肺循環：</strong>右心室推出「<strong>肺動脈（暗藍減氧血！）</strong>」去肺部換氣 → 吸飽氧變成「<strong>肺靜脈（鮮紅充氧血！）</strong>」回左心房！'
        : '🔴 <strong>體循環：</strong>肌肉最厚的左心室把鮮紅充氧血打進主動脈送往全身 → 耗完氧由上下大靜脈流回右心房！';
    }
    p.controlsEl.querySelector('#scir-p').addEventListener('click', function () {
      loop = 'pulmonary';
      p.controlsEl.querySelector('#scir-p').classList.add('active'); p.controlsEl.querySelector('#scir-s').classList.remove('active');
      p.onInteract(); update();
    });
    p.controlsEl.querySelector('#scir-s').addEventListener('click', function () {
      loop = 'systemic';
      p.controlsEl.querySelector('#scir-s').classList.add('active'); p.controlsEl.querySelector('#scir-p').classList.remove('active');
      p.onInteract(); update();
    });
    update(); draw();
    return function () { if (rafId) global.cancelAnimationFrame(rafId); };
  };

  // 19. 神經反射時間差賽跑
  R.s_nerve_reflex = function (p) {
    var mode = 'pin'; // pin(脊髓反射) | ball(大腦意識)
    var prog = 0;
    var running = false;
    var rafId = null;
    function draw() {
      if (running) {
        prog += 0.014;
        if (prog >= 1) { prog = 1; running = false; }
      }
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      // 畫三個節點：手指(90,230)、脊髓(270,180)、大腦(270,55)、肌肉(450,230)
      var nodes = [
        { x: 90, y: 230, lbl: '受器(手/眼)', col: '#f59e0b' },
        { x: 270, y: 180, lbl: '脊髓(急煞中心)', col: '#2563eb' },
        { x: 270, y: 55, lbl: '大腦(感覺痛/思考)', col: '#7c3aed' },
        { x: 450, y: 230, lbl: '動器(手部肌肉)', col: '#16a34a' }
      ];
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(90, 230); ctx.lineTo(270, 180); ctx.lineTo(450, 230);
      ctx.moveTo(270, 180); ctx.lineTo(270, 55); ctx.lineTo(450, 230);
      ctx.stroke();

      nodes.forEach(function (nd) {
        ctx.fillStyle = nd.col;
        ctx.beginPath(); ctx.arc(nd.x, nd.y, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(nd.lbl, nd.x, nd.y + 32);
      });

      if (prog > 0) {
        if (mode === 'pin') {
          // 藍光走捷徑：手 -> 脊髓 -> 肌肉（0.5就縮手！）
          var rProg = Math.min(1, prog * 1.8);
          var rx = rProg < 0.5 ? 90 + (rProg / 0.5) * 180 : 270 + ((rProg - 0.5) / 0.5) * 180;
          var ry = rProg < 0.5 ? 230 - (rProg / 0.5) * 50 : 180 + ((rProg - 0.5) / 0.5) * 50;
          ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.arc(rx, ry, 8, 0, Math.PI * 2); ctx.fill();
          // 紅光往大腦跑（較慢才喊痛）
          var bProg = prog;
          var bx = bProg < 0.4 ? 90 + (bProg / 0.4) * 180 : 270;
          var by = bProg < 0.4 ? 230 - (bProg / 0.4) * 50 : 180 - ((bProg - 0.4) / 0.6) * 125;
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill();
          if (rProg >= 1) { ctx.fillStyle = '#16a34a'; ctx.fillText('⚡ 0.05s 已縮手！', 450, 195); }
          if (bProg >= 1) { ctx.fillStyle = '#dc2626'; ctx.fillText('💥 0.30s 才覺得痛！', 270, 26); }
        } else {
          var sx = prog < 0.5 ? 90 + (prog / 0.5) * 180 : 270 + ((prog - 0.5) / 0.5) * 180;
          var sy = prog < 0.5 ? 230 - (prog / 0.5) * 175 : 55 + ((prog - 0.5) / 0.5) * 175;
          ctx.fillStyle = '#7c3aed'; ctx.beginPath(); ctx.arc(sx, sy, 8, 0, Math.PI * 2); ctx.fill();
        }
      }
      rafId = global.requestAnimationFrame(draw);
    }
    p.controlsEl.innerHTML =
      '<button id="snr-pin" class="btn-primary">📌 模擬「手被針扎」（脊髓反射）</button>' +
      '<button id="snr-ball" class="btn-light">⚾ 模擬「看見球伸手接住」（大腦意識）</button>';
    function run(m) {
      mode = m; prog = 0; running = true; p.onInteract();
      p.readoutEl.innerHTML = m === 'pin'
        ? '⚡ <strong>先縮手、後喊痛！</strong>藍光訊號在<strong>脊髓</strong>直接迴轉令肌肉急煞（0.05秒），紅光訊號慢半拍爬到大腦皮層時才感覺痛（0.30秒）！'
        : '🧠 <strong>意識隨意運動：</strong>必須一路傳上大腦分析球速位置，再下令運動神經去接球，時間較長！';
    }
    p.controlsEl.querySelector('#snr-pin').addEventListener('click', function () { run('pin'); });
    p.controlsEl.querySelector('#snr-ball').addEventListener('click', function () { run('ball'); });
    p.readoutEl.innerHTML = '👆 點選下方按鈕，觀察「被針扎」與「接球」的神經訊號賽跑！';
    draw();
    return function () { if (rafId) global.cancelAnimationFrame(rafId); };
  };

  // 20. 遺傳與減數分裂棋盤
  R.s_genetics = function (p) {
    var parent1 = 'Tt', parent2 = 'Tt';
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      var a = [parent1[0], parent1[1]], b = [parent2[0], parent2[1]];
      var ox = 175, oy = 75, cell = 90;
      ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#1d4ed8';
      ctx.fillText(a[0], ox + cell * 0.5, oy - 14); ctx.fillText(a[1], ox + cell * 1.5, oy - 14);
      ctx.fillStyle = '#dc2626';
      ctx.fillText(b[0], ox - 24, oy + cell * 0.5 + 6); ctx.fillText(b[1], ox - 24, oy + cell * 1.5 + 6);

      var tall = 0;
      for (var r = 0; r < 2; r++) {
        for (var c = 0; c < 2; c++) {
          var pair = [a[c], b[r]].sort().join('');
          var isTall = pair.indexOf('T') !== -1;
          if (isTall) tall += 1;
          ctx.fillStyle = isTall ? '#dcfce7' : '#fef3c7';
          ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
          ctx.fillRect(ox + c * cell, oy + r * cell, cell, cell);
          ctx.strokeRect(ox + c * cell, oy + r * cell, cell, cell);
          ctx.fillStyle = '#0f172a';
          ctx.fillText(pair, ox + c * cell + cell / 2, oy + r * cell + 38);
          ctx.font = '12px sans-serif';
          ctx.fillText(isTall ? '🌱 高莖' : '🌿 矮莖(隱性)', ox + c * cell + cell / 2, oy + r * cell + 64);
          ctx.font = 'bold 16px sans-serif';
        }
      }
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText('高莖機率：' + (tall * 25) + '% ｜ 矮莖機率：' + ((4 - tall) * 25) + '%', 270, 290);
    }
    p.controlsEl.innerHTML =
      '<button class="btn-light sgen-b active" data-p="Tt,Tt">親代 Tt × Tt（無中生有生矮莖！）</button>' +
      '<button class="btn-light sgen-b" data-p="Tt,tt">親代 Tt × tt（高矮 1:1）</button>' +
      '<button class="btn-light sgen-b" data-p="TT,tt">親代 TT × tt（100% 高莖）</button>';
    function update() {
      p.readoutEl.innerHTML =
        '🧬 減數分裂把親代成對染色體拆散成單套精卵（如 ' + parent1[0] + ' 與 ' + parent1[1] + '），再隨機組合！<br><br>' +
        (parent1 === 'Tt' && parent2 === 'Tt'
          ? '⭐ <strong>會考口訣「無中生有定隱性」：</strong>兩個都是高莖的父母 (Tt × Tt)，竟有 25% 機率生出隱性矮莖 (tt)！'
          : '💡 每一胎受精都是獨立事件，生男生女或性狀機率永遠重新計算！');
      draw();
    }
    p.controlsEl.querySelectorAll('.sgen-b').forEach(function (b) {
      b.addEventListener('click', function () {
        p.controlsEl.querySelectorAll('.sgen-b').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        var parts = b.getAttribute('data-p').split(',');
        parent1 = parts[0]; parent2 = parts[1]; p.onInteract(); update();
      });
    });
    update();
  };

  // 21. 10% 能量金字塔 vs 毒物濃縮
  R.s_food_pyramid = function (p) {
    var mode = 'energy'; // energy | toxin
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      var levels = [
        { name: '🦅 老鷹(三級)', e: '10 J', t: '1000 ppm', wE: 70, wT: 320, col: '#ef4444' },
        { name: '🐸 青蛙(二級)', e: '100 J', t: '100 ppm', wE: 150, wT: 230, col: '#f59e0b' },
        { name: '🦗 蝗蟲(初級)', e: '1000 J', t: '10 ppm', wE: 240, wT: 140, col: '#3b82f6' },
        { name: '🌿 草地(生產者)', e: '10000 J', t: '1 ppm', wE: 340, wT: 70, col: '#16a34a' }
      ];
      levels.forEach(function (lv, idx) {
        var y = 45 + idx * 62;
        var w = mode === 'energy' ? lv.wE : lv.wT;
        ctx.fillStyle = mode === 'energy' ? lv.col : '#7c3aed';
        ctx.fillRect(270 - w / 2, y, w, 46);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(lv.name + '：' + (mode === 'energy' ? lv.e : lv.t), 270, y + 28);
      });
    }
    p.controlsEl.innerHTML =
      '<button id="sfp-e" class="btn-light active">☀️ 能量金字塔（每層遞減剩 10%）</button>' +
      '<button id="sfp-t" class="btn-light">☠️ 重金屬毒物（生物放大倒金字塔！）</button>';
    function update() {
      p.readoutEl.innerHTML = mode === 'energy'
        ? '☀️ <strong>能量單向散熱：</strong>每一階層呼吸維持體溫消耗掉 90% 能量，所以底座草地能量最多，頂端老鷹最少！'
        : '☠️ <strong>毒物剛好相反！</strong>重金屬排不出去會累積在脂肪中，大魚吃小魚一路往頂端老鷹大濃縮 1000 倍！';
      draw();
    }
    p.controlsEl.querySelector('#sfp-e').addEventListener('click', function () { mode = 'energy'; p.controlsEl.querySelector('#sfp-e').classList.add('active'); p.controlsEl.querySelector('#sfp-t').classList.remove('active'); p.onInteract(); update(); });
    p.controlsEl.querySelector('#sfp-t').addEventListener('click', function () { mode = 'toxin'; p.controlsEl.querySelector('#sfp-t').classList.add('active'); p.controlsEl.querySelector('#sfp-e').classList.remove('active'); p.onInteract(); update(); });
    update();
  };

  // 22. 凸透鏡兩條光線成像
  // 22. 聲波山谷雙回聲 & 光學五大成像動態實驗室
  R.s_optics_lens = function (p) {
    var mode = (p.config && p.config.defaultMode) ? p.config.defaultMode : 'valley_echo'; // valley_echo | convex_lens | concave_lens | concave_mirror | convex_mirror | horizontal_obj
    var preset = 'gt2f';      // inf | gt2f | eq2f | between | eqf | ltf
    var objDist = 145;        // F = 62 -> 2F = 124
    var F = 62;
    var animProg = 1;         // 0..1 progressive ray-draw animation
    var photonPhase = 0;
    var echoT = 0;            // 0..7.00 s for valley_echo mode
    var echoPlaying = true;
    var echoSoundOn = true;
    var echoCueFlags = { c0: false, c1: false, c2: false, c3: false };
    var audioCtx = null;
    var rafId = null;

    function playEchoTone(freq, dur, dual) {
      if (!echoSoundOn) return;
      try {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var now = audioCtx.currentTime;
        var freqs = dual ? [freq, freq * 1.25] : [freq];
        freqs.forEach(function (fr) {
          var osc = audioCtx.createOscillator();
          var g = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(fr, now);
          g.gain.setValueAtTime(0.001, now);
          g.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, now + dur);
          osc.connect(g); g.connect(audioCtx.destination);
          osc.start(now); osc.stop(now + dur + 0.02);
        });
      } catch (e) {}
    }

    var MODE_LIST = [
      { id: 'valley_echo', label: '🔊 山谷雙峭壁回聲' },
      { id: 'convex_lens', label: '凸透鏡(聚光)' },
      { id: 'concave_lens', label: '凹透鏡(散光)' },
      { id: 'concave_mirror', label: '凹面鏡(聚光)' },
      { id: 'convex_mirror', label: '凸面鏡(散光)' },
      { id: 'horizontal_obj', label: '進階:平躺與3D方向' }
    ];

    var PRESETS_6 = [
      { id: 'inf', label: '1.無窮遠', u: 999 },
      { id: 'gt2f', label: '2. 2F外', u: 162 },
      { id: 'eq2f', label: '3. 2F上', u: 124 },
      { id: 'between', label: '4. F~2F', u: 90 },
      { id: 'eqf', label: '5. F上', u: 62 },
      { id: 'ltf', label: '6. F內', u: 38 }
    ];

    var PRESETS_2 = [
      { id: 'inf', label: '1.無窮遠(點虛像)', u: 999 },
      { id: 'any', label: '2.透鏡一側', u: 135 }
    ];

    function drawArrow(ctx, x1, y1, x2, y2, color, width, dashed) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width || 2;
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.setLineDash([]);
      var ang = Math.atan2(y2 - y1, x2 - x1);
      var sz = Math.max(6, (width || 2) * 2.4);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - sz * Math.cos(ang - 0.42), y2 - sz * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - sz * Math.cos(ang + 0.42), y2 - sz * Math.sin(ang + 0.42));
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    function drawRayPath(ctx, pts, color, prog, dashed, withPhoton) {
      if (pts.length < 2) return;
      var segs = [], total = 0;
      for (var i = 0; i < pts.length - 1; i++) {
        var dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1];
        var len = Math.hypot(dx, dy);
        segs.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], len: len });
        total += len;
      }
      var targetLen = total * Math.max(0, Math.min(1, prog));
      var acc = 0;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = dashed ? 1.6 : 2.1;
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      for (var j = 0; j < segs.length; j++) {
        var s = segs[j];
        if (acc >= targetLen) break;
        var remain = targetLen - acc;
        var t = remain >= s.len ? 1 : (remain / (s.len || 1));
        if (j === 0) ctx.moveTo(s.x1, s.y1);
        ctx.lineTo(s.x1 + (s.x2 - s.x1) * t, s.y1 + (s.y2 - s.y1) * t);
        acc += s.len;
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Animated light photon moving along real rays
      if (withPhoton && !dashed && prog >= 0.99 && total > 5) {
        var d = ((photonPhase * 115) % total);
        var a2 = 0;
        for (var k = 0; k < segs.length; k++) {
          var sg = segs[k];
          if (d <= a2 + sg.len) {
            var r = (d - a2) / (sg.len || 1);
            var px = sg.x1 + (sg.x2 - sg.x1) * r;
            var py = sg.y1 + (sg.y2 - sg.y1) * r;
            ctx.fillStyle = '#fff';
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            break;
          }
          a2 += sg.len;
        }
      }
      ctx.restore();
    }

    function drawOpticElement(ctx, cx, cy) {
      ctx.save();
      if (mode === 'convex_lens' || mode === 'horizontal_obj') {
        ctx.fillStyle = 'rgba(120, 178, 184, 0.25)';
        ctx.strokeStyle = '#2B4C7E'; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 102);
        ctx.quadraticCurveTo(cx + 18, cy, cx, cy + 102);
        ctx.quadraticCurveTo(cx - 18, cy, cx, cy - 102);
        ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(cx, cy - 106); ctx.lineTo(cx, cy + 106); ctx.stroke();
      } else if (mode === 'concave_lens') {
        ctx.fillStyle = 'rgba(120, 178, 184, 0.25)';
        ctx.strokeStyle = '#2B4C7E'; ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx - 15, cy - 100);
        ctx.lineTo(cx + 15, cy - 100);
        ctx.quadraticCurveTo(cx + 3, cy, cx + 15, cy + 100);
        ctx.lineTo(cx - 15, cy + 100);
        ctx.quadraticCurveTo(cx - 3, cy, cx - 15, cy - 100);
        ctx.fill(); ctx.stroke();
      } else if (mode === 'concave_mirror') {
        // Concave mirror facing LEFT (silvered hatched back on RIGHT)
        ctx.strokeStyle = '#4A5568'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 14, cy - 100);
        ctx.quadraticCurveTo(cx + 12, cy, cx - 14, cy + 100);
        ctx.stroke();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.4;
        for (var y = -90; y <= 90; y += 14) {
          var mx = cx + (1 - (y * y) / (100 * 100)) * 12 - 14 * ((y * y) / (100 * 100));
          ctx.beginPath(); ctx.moveTo(mx + 1, cy + y); ctx.lineTo(mx + 10, cy + y + 7); ctx.stroke();
        }
      } else if (mode === 'convex_mirror') {
        // Convex mirror facing LEFT (bulging left, hatched back on RIGHT)
        ctx.strokeStyle = '#4A5568'; ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx + 14, cy - 100);
        ctx.quadraticCurveTo(cx - 12, cy, cx + 14, cy + 100);
        ctx.stroke();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.4;
        for (var y2 = -90; y2 <= 90; y2 += 14) {
          var mx2 = cx - (1 - (y2 * y2) / (100 * 100)) * 12 + 14 * ((y2 * y2) / (100 * 100));
          ctx.beginPath(); ctx.moveTo(mx2 + 2, cy + y2); ctx.lineTo(mx2 + 11, cy + y2 + 7); ctx.stroke();
        }
      }
      ctx.restore();
    }

    function draw() {
      var ctx = p.ctx;
      var W = p.width, H = p.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#FCFBF7';
      ctx.fillRect(0, 0, W, H);

      var cx = (mode === 'concave_mirror') ? 348 : (mode === 'convex_mirror' ? 285 : 270);
      var cy = 165;
      var oh = 48;

      // Principal axis (skip in valley_echo mode)
      if (mode !== 'valley_echo') {
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(16, cy); ctx.lineTo(W - 16, cy); ctx.stroke();

        // Draw optic element
        drawOpticElement(ctx, cx, cy);

        // Draw F, 2F ticks
        var marks = (mode === 'concave_mirror')
          ? [{ x: cx - F, t: 'F' }, { x: cx - 2 * F, t: '2F' }]
          : (mode === 'convex_mirror'
            ? [{ x: cx - F, t: 'F' }, { x: cx + F, t: "F'" }]
            : [{ x: cx - 2 * F, t: '2F' }, { x: cx - F, t: 'F' }, { x: cx + F, t: "F'" }, { x: cx + 2 * F, t: "2F'" }]);
        ctx.fillStyle = '#1E242B'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
        marks.forEach(function (m) {
          ctx.beginPath(); ctx.arc(m.x, cy, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillText(m.t, m.x, cy + 16);
        });
        ctx.fillStyle = '#555E67'; ctx.fillText('O', cx + 10, cy + 16);
      }

      var ray1Prog = Math.min(1, animProg * 1.5);
      var ray2Prog = Math.max(0, Math.min(1, (animProg - 0.25) * 1.5));
      var extProg = Math.max(0, Math.min(1, (animProg - 0.55) * 2.2));

      if (mode === 'convex_lens') {
        if (preset === 'inf') {
          [-56, -28, 0, 28, 56].forEach(function (dy) {
            var y0 = cy + dy;
            var slope = (cy - y0) / F;
            var endX = W - 26;
            drawRayPath(ctx, [[24, y0], [cx, y0], [endX, y0 + slope * (endX - cx)]], '#2c6e49', ray1Prog, false, true);
          });
          if (animProg > 0.7) {
            ctx.fillStyle = '#B24C3E'; ctx.beginPath(); ctx.arc(cx + F, cy, 5.5, 0, Math.PI * 2); ctx.fill();
            ctx.font = 'bold 12px sans-serif'; ctx.fillText('聚焦點實像 (F\')', cx + F, cy - 12);
          }
        } else {
          var ox = cx - objDist, oy = cy - oh;
          drawArrow(ctx, ox, cy, ox, oy, '#2B4C7E', 3.5, false);
          if (Math.abs(objDist - F) < 2) {
            var sl = oh / F;
            drawRayPath(ctx, [[ox, oy], [cx, oy], [W - 22, oy + sl * (W - 22 - cx)]], '#2c6e49', ray1Prog, false, true);
            drawRayPath(ctx, [[ox, oy], [W - 22, cy + sl * (W - 22 - cx)]], '#B24C3E', ray2Prog, false, true);
            ctx.fillStyle = '#B24C3E'; ctx.font = 'bold 12px sans-serif';
            ctx.fillText('平行光 → 無法成像', cx + 125, 44);
          } else {
            var v = (objDist * F) / (objDist - F);
            var ix = cx + v, iy = cy + oh * (v / objDist);
            if (v > 0) {
              var endX1 = Math.min(W - 18, Math.max(ix + 24, cx + 190));
              var sl1 = (iy - oy) / (ix - cx);
              var sl2 = (iy - cy) / (ix - cx);
              drawRayPath(ctx, [[ox, oy], [cx, oy], [endX1, oy + sl1 * (endX1 - cx)]], '#2c6e49', ray1Prog, false, true);
              drawRayPath(ctx, [[ox, oy], [endX1, cy + sl2 * (endX1 - cx)]], '#B24C3E', ray2Prog, false, true);
              if (animProg > 0.75) drawArrow(ctx, ix, cy, ix, iy, '#B24C3E', 3.5, false);
            } else {
              var ex = W - 24;
              var sl1v = (cy - oy) / F;
              var sl2v = (cy - oy) / objDist;
              drawRayPath(ctx, [[ox, oy], [cx, oy], [ex, oy + sl1v * (ex - cx)]], '#2c6e49', ray1Prog, false, true);
              drawRayPath(ctx, [[ox, oy], [ex, cy + sl2v * (ex - cx)]], '#B24C3E', ray2Prog, false, true);
              drawRayPath(ctx, [[cx, oy], [ix, iy]], '#2c6e49', extProg, true, false);
              drawRayPath(ctx, [[cx, cy], [ix, iy]], '#B24C3E', extProg, true, false);
              if (animProg > 0.8) {
                drawArrow(ctx, ix, cy, ix, iy, '#B24C3E', 3.2, true);
                ctx.fillStyle = '#B24C3E'; ctx.font = 'bold 11px sans-serif';
                ctx.fillText('放大正立虛像', ix, Math.max(24, iy - 10));
              }
            }
          }
        }
      } else if (mode === 'concave_lens') {
        if (preset === 'inf') {
          [-52, 52].forEach(function (dy) {
            var y0 = cy + dy;
            var sl = (y0 - cy) / F;
            var ex = W - 36;
            drawRayPath(ctx, [[24, y0], [cx, y0], [ex, y0 + sl * (ex - cx)]], '#2c6e49', ray1Prog, false, true);
            drawRayPath(ctx, [[cx, y0], [cx - F, cy]], '#2c6e49', extProg, true, false);
          });
          if (animProg > 0.75) {
            ctx.fillStyle = '#B24C3E'; ctx.beginPath(); ctx.arc(cx - F, cy, 5.5, 0, Math.PI * 2); ctx.fill();
            ctx.font = 'bold 12px sans-serif'; ctx.fillText('點虛像 (同側 F)', cx - F, cy - 14);
          }
        } else {
          var ox2 = cx - objDist, oy2 = cy - oh;
          drawArrow(ctx, ox2, cy, ox2, oy2, '#2B4C7E', 3.5, false);
          var v2 = -(objDist * F) / (objDist + F); // negative (same side)
          var ix2 = cx + v2, iy2 = cy - oh * (-v2 / objDist);
          var slDiv = (oy2 - cy) / F;
          drawRayPath(ctx, [[ox2, oy2], [cx, oy2], [W - 40, oy2 + slDiv * (W - 40 - cx)]], '#2c6e49', ray1Prog, false, true);
          drawRayPath(ctx, [[cx, oy2], [cx - F, cy]], '#2c6e49', extProg, true, false);
          drawRayPath(ctx, [[ox2, oy2], [W - 40, cy + ((cy - oy2) / objDist) * (W - 40 - cx)]], '#B24C3E', ray2Prog, false, true);
          if (animProg > 0.8) {
            drawArrow(ctx, ix2, cy, ix2, iy2, '#B24C3E', 3.2, true);
            ctx.fillStyle = '#B24C3E'; ctx.font = 'bold 11px sans-serif';
            ctx.fillText('正立縮小虛像', ix2, iy2 - 10);
          }
        }
      } else if (mode === 'concave_mirror') {
        if (preset === 'inf') {
          [-54, -24, 54].forEach(function (dy) {
            var y0 = cy + dy;
            var sl = (cy - y0) / (-F);
            var endX = 48;
            drawRayPath(ctx, [[34, y0], [cx, y0], [endX, y0 + sl * (endX - cx)]], '#2c6e49', ray1Prog, false, true);
          });
          if (animProg > 0.75) {
            ctx.fillStyle = '#B24C3E'; ctx.beginPath(); ctx.arc(cx - F, cy, 5.5, 0, Math.PI * 2); ctx.fill();
            ctx.font = 'bold 12px sans-serif'; ctx.fillText('點實像 (同側 F)', cx - F, cy - 14);
          }
        } else {
          var ox3 = cx - objDist, oy3 = cy - oh;
          drawArrow(ctx, ox3, cy, ox3, oy3, '#2B4C7E', 3.5, false);
          if (Math.abs(objDist - F) < 2) {
            var sl3 = -oh / F;
            drawRayPath(ctx, [[ox3, oy3], [cx, oy3], [36, oy3 + sl3 * (36 - cx)]], '#2c6e49', ray1Prog, false, true);
            drawRayPath(ctx, [[ox3, oy3], [cx, cy], [36, cy + sl3 * (36 - cx)]], '#B24C3E', ray2Prog, false, true);
            ctx.fillStyle = '#B24C3E'; ctx.font = 'bold 12px sans-serif';
            ctx.fillText('平行光 → 無法成像', 110, 42);
          } else {
            var v3 = (objDist * F) / (objDist - F); // >0 same side (left), <0 behind mirror (right)
            var ix3 = cx - v3;
            var iy3 = cy + oh * (v3 / objDist);
            if (v3 > 0) {
              var ex3 = Math.max(24, Math.min(ix3 - 26, cx - 195));
              var s1 = (iy3 - oy3) / (ix3 - cx);
              var s2 = (iy3 - cy) / (ix3 - cx);
              drawRayPath(ctx, [[ox3, oy3], [cx, oy3], [ex3, oy3 + s1 * (ex3 - cx)]], '#2c6e49', ray1Prog, false, true);
              drawRayPath(ctx, [[ox3, oy3], [cx, cy], [ex3, cy + s2 * (ex3 - cx)]], '#B24C3E', ray2Prog, false, true);
              if (animProg > 0.78) drawArrow(ctx, ix3, cy, ix3, iy3, '#B24C3E', 3.5, false);
            } else {
              var s1v = (cy - oy3) / (-F);
              var s2v = -(cy - oy3) / objDist;
              drawRayPath(ctx, [[ox3, oy3], [cx, oy3], [40, oy3 + s1v * (40 - cx)]], '#2c6e49', ray1Prog, false, true);
              drawRayPath(ctx, [[ox3, oy3], [cx, cy], [40, cy + s2v * (40 - cx)]], '#B24C3E', ray2Prog, false, true);
              drawRayPath(ctx, [[cx, oy3], [ix3, iy3]], '#2c6e49', extProg, true, false);
              drawRayPath(ctx, [[cx, cy], [ix3, iy3]], '#B24C3E', extProg, true, false);
              if (animProg > 0.82) {
                drawArrow(ctx, ix3, cy, ix3, iy3, '#B24C3E', 3.2, true);
                ctx.fillStyle = '#B24C3E'; ctx.font = 'bold 11px sans-serif';
                ctx.fillText('鏡後正立放大虛像', Math.min(W - 60, ix3), Math.max(24, iy3 - 10));
              }
            }
          }
        }
      } else if (mode === 'convex_mirror') {
        var ox4 = cx - objDist, oy4 = cy - oh;
        drawArrow(ctx, ox4, cy, ox4, oy4, '#2B4C7E', 3.5, false);
        var v4 = (objDist * F) / (objDist + F); // behind mirror (to the right of cx)
        var ix4 = cx + v4, iy4 = cy - oh * (v4 / objDist);
        var sl4 = (oy4 - cy) / (-F); // rising to the left
        drawRayPath(ctx, [[ox4, oy4], [cx, oy4], [115, oy4 + sl4 * (115 - cx)]], '#2c6e49', ray1Prog, false, true);
        drawRayPath(ctx, [[cx, oy4], [cx + F, cy]], '#2c6e49', extProg, true, false);
        var slRef = -(cy - oy4) / objDist; // going down-left symmetrically
        drawRayPath(ctx, [[ox4, oy4], [cx, cy], [45, cy + slRef * (45 - cx)]], '#B24C3E', ray2Prog, false, true);
        drawRayPath(ctx, [[cx, cy], [ix4, iy4]], '#B24C3E', extProg, true, false);
        if (animProg > 0.8) {
          drawArrow(ctx, ix4, cy, ix4, iy4, '#B24C3E', 3.2, true);
          ctx.fillStyle = '#B24C3E'; ctx.font = 'bold 11px sans-serif';
          ctx.fillText('另一側 F\' 內正立縮小虛像', ix4 + 26, iy4 - 10);
        }
      } else if (mode === 'horizontal_obj') {
        // User Image 5: 平躺物體凸透鏡成像作圖（頭 1 在遠處、尾 2 在近處，皆在 2F 外/近，立輔助線求 1'、2'）
        var u1 = 195, u2 = 135; // 1 is farther (head pointing LEFT), 2 is closer (tail)
        var auxH = 44;
        var x1 = cx - u1, x2 = cx - u2;
        // Draw horizontal object arrow on axis pointing LEFT (2 -> 1)
        drawArrow(ctx, x2, cy, x1, cy, '#2B4C7E', 5, false);
        ctx.fillStyle = '#2B4C7E'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('平躺物體 (尾2→頭1)', (x1 + x2) / 2, cy + 28);
        // Auxiliary vertical posts 1 and 2
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(x1, cy); ctx.lineTo(x1, cy - auxH); ctx.moveTo(x2, cy); ctx.lineTo(x2, cy - auxH); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#1E242B'; ctx.fillText('輔助線1', x1, cy - auxH - 6); ctx.fillText('輔助線2', x2, cy - auxH - 6);

        var v1 = (u1 * F) / (u1 - F), v2 = (u2 * F) / (u2 - F);
        var ix1 = cx + v1, iy1 = cy + auxH * (v1 / u1);
        var ix2 = cx + v2, iy2 = cy + auxH * (v2 / u2);
        // Shared parallel ray from top of aux 1 -> aux 2 -> lens -> through F'
        var exH = Math.min(W - 18, ix2 + 28);
        var slPar = auxH / F;
        drawRayPath(ctx, [[x1, cy - auxH], [cx, cy - auxH], [exH, (cy - auxH) + slPar * (exH - cx)]], '#2c6e49', ray1Prog, false, true);
        // Center rays from 1 and 2
        drawRayPath(ctx, [[x1, cy - auxH], [ix1 + 18, cy + (auxH / u1) * (ix1 + 18 - cx)]], '#2B4C7E', ray2Prog, false, true);
        drawRayPath(ctx, [[x2, cy - auxH], [ix2 + 18, cy + (auxH / u2) * (ix2 + 18 - cx)]], '#B24C3E', ray2Prog, false, true);

        if (animProg > 0.78) {
          ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
          ctx.beginPath(); ctx.moveTo(ix1, cy); ctx.lineTo(ix1, iy1); ctx.moveTo(ix2, cy); ctx.lineTo(ix2, iy2); ctx.stroke();
          ctx.setLineDash([]);
          drawArrow(ctx, ix2, cy, ix1, cy, '#B24C3E', 5, false);
          ctx.fillStyle = '#B24C3E'; ctx.font = 'bold 11px sans-serif';
          ctx.fillText("1'", ix1, iy1 + 14); ctx.fillText("2'", ix2, iy2 + 14);
          ctx.fillText('像仍向左指！', (ix1 + ix2) / 2, cy - 12);
        }
        // 3D rule callout box
        ctx.fillStyle = '#FDF3DC'; ctx.strokeStyle = '#C48F36'; ctx.lineWidth = 1.5;
        ctx.fillRect(14, 10, 255, 48); ctx.strokeRect(14, 10, 255, 48);
        ctx.fillStyle = '#6B3A08'; ctx.font = 'bold 11.5px sans-serif'; ctx.textAlign = 'left';
        ctx.fillText('🔥 3D 倒立實像三軸結論（108考古題）：', 22, 28);
        ctx.fillText('上→下 ｜ 右→左 ｜ 前→還是前！(不顛倒)', 22, 48);
      } else if (mode === 'valley_echo') {
        // 山谷雙峭壁多重回聲動畫（聲速 340 m/s，2.5s 第1次乙、4.5s 第2次甲、7.0s 同時到達！）
        var xA = 56, xB = 504, groundY = 236;
        var span = xB - xA; // 448 px = 1190 m
        var xP = xA + span * (765 / 1190); // 344 px (距甲 765m, 距乙 425m)

        // 頂部標題與即時碼表
        ctx.fillStyle = '#1E242B'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
        ctx.fillText('聲速 340 m/s｜← 往甲(橘) ｜ 往乙(藍) →', 16, 22);
        ctx.fillStyle = '#C46838'; ctx.fillRect(W - 122, 7, 108, 22);
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
        ctx.fillText('計時 t=' + echoT.toFixed(2) + 's', W - 68, 22);

        // 甲峭壁（左）與乙峭壁（右）
        ctx.fillStyle = '#DDD6E8'; ctx.strokeStyle = '#5B5070'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(14, groundY); ctx.lineTo(14, 52); ctx.lineTo(xA - 12, 46); ctx.lineTo(xA, 78); ctx.lineTo(xA, groundY); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(W - 14, groundY); ctx.lineTo(W - 14, 52); ctx.lineTo(xB + 12, 46); ctx.lineTo(xB, 78); ctx.lineTo(xB, groundY); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#332C42'; ctx.font = 'bold 16px serif'; ctx.textAlign = 'center';
        ctx.fillText('甲', 34, 185); ctx.fillText('乙', W - 34, 185);

        // 地面與某人位置虛線
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(14, groundY); ctx.lineTo(W - 14, groundY); ctx.stroke();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(xP, 62); ctx.lineTo(xP, groundY - 40); ctx.stroke();
        ctx.setLineDash([]);

        // 畫某人（火柴人）
        ctx.fillStyle = '#EA580C'; ctx.beginPath(); ctx.arc(xP, groundY - 34, 7, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#3B2F4A'; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(xP, groundY - 27); ctx.lineTo(xP, groundY - 12);
        ctx.moveTo(xP - 9, groundY - 22); ctx.lineTo(xP + 9, groundY - 22);
        ctx.moveTo(xP, groundY - 12); ctx.lineTo(xP - 7, groundY);
        ctx.moveTo(xP, groundY - 12); ctx.lineTo(xP + 7, groundY);
        ctx.stroke();
        ctx.fillStyle = '#1E242B'; ctx.font = 'bold 11.5px sans-serif';
        ctx.fillText('某人', xP, groundY + 14);

        // 輔助函式：依目前時間 echoT 繪製折線聲波（三段時間制）
        function drawTimedWave(segs, color) {
          ctx.save();
          ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.4;
          var headX = xP, headY = segs[0].y, dir = 1, active = false;
          for (var i = 0; i < segs.length; i++) {
            var sg = segs[i];
            if (echoT <= sg.t0) break;
            active = true;
            var frac = Math.min(1, (echoT - sg.t0) / (sg.t1 - sg.t0));
            var curX = sg.x0 + (sg.x1 - sg.x0) * frac;
            ctx.beginPath(); ctx.moveTo(sg.x0, sg.y); ctx.lineTo(curX, sg.y); ctx.stroke();
            if (i > 0) {
              ctx.beginPath(); ctx.moveTo(sg.x0, segs[i - 1].y); ctx.lineTo(sg.x0, sg.y); ctx.stroke();
            }
            headX = curX; headY = sg.y; dir = sg.x1 >= sg.x0 ? 1 : -1;
          }
          if (active) {
            // 箭頭波前
            ctx.beginPath();
            ctx.moveTo(headX, headY);
            ctx.lineTo(headX - dir * 8, headY - 4.5);
            ctx.lineTo(headX - dir * 8, headY + 4.5);
            ctx.closePath(); ctx.fill();
          }
          ctx.restore();
        }

        // 藍路（往乙）：0~1.25s 到乙 → 1.25~4.75s 反彈過人(2.5s)到甲 → 4.75~7.0s 反彈回人(7.0s)
        drawTimedWave([
          { t0: 0, t1: 1.25, x0: xP, x1: xB, y: 120 },
          { t0: 1.25, t1: 4.75, x0: xB, x1: xA, y: 134 },
          { t0: 4.75, t1: 7.0, x0: xA, x1: xP, y: 148 }
        ], '#2563EB');

        // 橘路（往甲）：0~2.25s 到甲 → 2.25~5.75s 反彈過人(4.5s)到乙 → 5.75~7.0s 反彈回人(7.0s)
        drawTimedWave([
          { t0: 0, t1: 2.25, x0: xP, x1: xA, y: 74 },
          { t0: 2.25, t1: 5.75, x0: xA, x1: xB, y: 88 },
          { t0: 5.75, t1: 7.0, x0: xB, x1: xP, y: 102 }
        ], '#D97706');

        // 關鍵回聲時刻亮點
        if (Math.abs(echoT - 2.5) < 0.25 || Math.abs(echoT - 4.5) < 0.25 || echoT >= 6.9) {
          ctx.strokeStyle = echoT >= 6.9 ? '#7C3AED' : (Math.abs(echoT - 2.5) < 0.25 ? '#2563EB' : '#D97706');
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(xP, groundY - 34, 14, 0, Math.PI * 2); ctx.stroke();
        }

        // 距離標註逐步浮現
        if (echoT >= 2.5) {
          ctx.strokeStyle = '#2563EB'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(xP, groundY + 26); ctx.lineTo(xB, groundY + 26); ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect((xP + xB) / 2 - 26, groundY + 17, 52, 16);
          ctx.strokeRect((xP + xB) / 2 - 26, groundY + 17, 52, 16);
          ctx.fillStyle = '#1D4ED8'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
          ctx.fillText('425 m', (xP + xB) / 2, groundY + 29);
        }
        if (echoT >= 4.5) {
          ctx.strokeStyle = '#D97706'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(xA, groundY + 26); ctx.lineTo(xP, groundY + 26); ctx.stroke();
          ctx.fillStyle = '#FFFFFF'; ctx.fillRect((xA + xP) / 2 - 26, groundY + 17, 52, 16);
          ctx.strokeRect((xA + xP) / 2 - 26, groundY + 17, 52, 16);
          ctx.fillStyle = '#B45309'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
          ctx.fillText('765 m', (xA + xP) / 2, groundY + 29);
        }
        if (echoT >= 6.95) {
          ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(xA, groundY + 46); ctx.lineTo(xB, groundY + 46); ctx.stroke();
          ctx.fillStyle = '#FDF3DC'; ctx.fillRect((xA + xB) / 2 - 34, groundY + 37, 68, 16);
          ctx.strokeRect((xA + xB) / 2 - 34, groundY + 37, 68, 16);
          ctx.fillStyle = '#6B21A8'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center';
          ctx.fillText('1190 m', (xA + xB) / 2, groundY + 49);
          ctx.fillStyle = '#7C3AED'; ctx.font = 'bold 12px sans-serif';
          ctx.fillText('★ 7s 兩路同時到達！', xP, 174);
        }
      }
    }

    function updateReadout() {
      var html = '';
      if (mode === 'convex_lens') {
        var desc = preset === 'inf' ? '物體在無窮遠 → 平行光聚焦於異側 <strong>F\' 成一點（點實像）</strong>'
          : (objDist > 2 * F ? '物距 > 2F → 異側 F\'~2F\' <strong>倒立縮小實像</strong>（相機）'
          : (Math.abs(objDist - 2 * F) < 2 ? '物距 = 2F → 異側 2F\' <strong>倒立相等實像</strong>'
          : (objDist > F ? '物距在 F~2F → 異側 2F\' 外 <strong>倒立放大實像</strong>（投影機）'
          : (Math.abs(objDist - F) < 2 ? '物距 = F → 折射光互相平行，<strong>無法成像</strong>'
          : '物距 < F → 折射光往後延伸交點，同側 <strong>放大正立虛像</strong>（放大鏡，大腦誤以為光直線前進！）'))));
        html = '<strong>🔍 凸透鏡（聚光）</strong>：' + desc + '<br>兩條黃金線：① 平行光→過異側 F\'；② 過鏡心 O 不折射。';
      } else if (mode === 'concave_lens') {
        html = '<strong>👓 凹透鏡（散光・近視眼鏡）</strong>：' +
          (preset === 'inf' ? '平行光折射發散，反向延長過同側 F 成 <strong>點虛像</strong>。' : '不論物體放哪裡，永遠在同側 F 內形成 <strong>正立縮小虛像</strong>（物距 > 像距）。');
      } else if (mode === 'concave_mirror') {
        var descM = preset === 'inf' ? '平行光反射聚焦於同側 <strong>F 成點實像</strong>（太陽爐）'
          : (objDist > 2 * F ? '物距 > 2F → 同側 F~2F <strong>倒立縮小實像</strong>'
          : (Math.abs(objDist - 2 * F) < 2 ? '物距 = 2F → 同側 2F <strong>倒立相等實像</strong>'
          : (objDist > F ? '物距在 F~2F → 同側 2F 外 <strong>倒立放大實像</strong>'
          : (Math.abs(objDist - F) < 2 ? '物距 = F → 反射光平行，<strong>無法成像</strong>（手電筒燈罩）'
          : '物距 < F → 反射光向鏡後延伸交點，面鏡另一側 <strong>正立放大虛像</strong>（化妝鏡）'))));
        html = '<strong>🪞 凹面鏡（聚光，與凸透鏡是雙胞胎！）</strong>：' + descM + '<br>兩條線：① 平行光反射過同側 F；② 射向鏡心 O 遵守反射定律。';
      } else if (mode === 'convex_mirror') {
        html = '<strong>🚗 凸面鏡（散光・轉角廣角鏡／後照鏡）</strong>：不論物體在何處，平行光反射發散（延長線過另一側 F\'）＋鏡心反射，永遠在面鏡另一側 F\' 內形成 <strong>正立縮小虛像</strong>（視野更廣！）。';
      } else if (mode === 'valley_echo') {
        var cardStyle = 'background:#FFF;border-radius:5px;padding:8px 10px;line-height:1.65;font-size:0.86rem;';
        var s1 = echoT >= 2.5
          ? '<div style="' + cardStyle + 'border:1.5px solid #2563EB;margin-top:6px;"><strong style="color:#1D4ED8;">步驟 1｜第 1 次回聲（2.5 s）→ (1) 來自較近的「乙峭壁」（人距乙 425 m）</strong><br>' +
            '<strong>為什麼？</strong>同一空氣中聲速固定（340 m/s），距離越近來回越快，因此先聽到的必是較近的乙峭壁。又因聲音「去撞壁＋反彈回耳朵」走了<strong>一去一回共 2 趟</strong>，單程距離須除以 2：<code>340 × 2.5 ÷ 2 = 425 m</code>（單程 1.25 s）。</div>'
          : '<div style="color:#64748b;margin-top:4px;">⏳ 0 ~ 2.5 s：原聲同時向左右出發，藍路先撞到較近的乙峭壁反彈…</div>';

        var s2 = echoT >= 4.5
          ? '<div style="' + cardStyle + 'border:1.5px solid #D97706;margin-top:6px;"><strong style="color:#B45309;">步驟 2｜第 2 次回聲（共經 4.5 s）→ 來自較遠的「甲峭壁」（人距甲 765 m）</strong><br>' +
            '<strong>為什麼不是 2 秒？</strong>題目寫「2.5 秒聽到第 1 次，<strong>再經</strong> 2 秒聽到第 2 次」，代表必須把前面已過的 2.5 秒加上去：<code>2.5 + 2 = 4.5 秒</code>！這才是聲音從喊叫起算、撞甲再回耳朵的完整來回時間，故人距甲 = <code>340 × 4.5 ÷ 2 = 765 m</code>（單程 2.25 s）。</div>'
          : '<div style="color:#94a3b8;margin-top:4px;">⏳ 等待 4.5 s：橘路撞到較遠的甲峭壁後折返中…</div>';

        var s3 = echoT >= 6.95
          ? '<div style="' + cardStyle + 'border:1.5px solid #2C6E49;margin-top:6px;"><strong style="color:#166534;">步驟 3｜(2) 甲→乙單程時間 ＝ 3.5 秒 ｜ (3) 甲、乙山谷寬度 ＝ 1190 m</strong><br>' +
            '<strong>為什麼把兩次時間相加再除以 2？</strong>因為某人站在甲、乙之間，整段山谷寬度＝「人到甲單程」＋「人到乙單程」。已知兩次來回分別是 4.5 s 與 2.5 s，各自除以 2 得單程 <code>2.25 + 1.25 = 3.5 秒</code>，乘上聲速即得總距離 <code>340 × 3.5 = 1190 m</code>（剛好等於 <code>765 + 425</code>）。</div>' +
            '<div style="' + cardStyle + 'border:1.5px solid #7C3AED;margin-top:6px;"><strong style="color:#6B21A8;">步驟 4｜(4) 同時聽到兩回聲 ＝ 7 秒（第 3 次回聲產生的時間）</strong><br>' +
            '<strong>為什麼兩路聲音會在第 7 秒「完全同時」到達？</strong>聲波傳到人耳後不會停住！藍路（人→乙→人→甲→人）與橘路（人→甲→人→乙→人）雖然先後撞的峭壁相反，但<strong>兩路總共都剛好走完 2 倍山谷寬度</strong>（<code>2 × 1190 = 2380 m</code>）。速率相同、總路程完全一樣，故必同時在 <code>2380 ÷ 340 = 7 秒</code>（即 <code>2.5 + 4.5</code>）一起回到某人！</div>'
          : '<div style="color:#94a3b8;margin-top:4px;">⏳ 4.5 ~ 7.0 s：兩路聲波穿過某人後繼續撞向對面峭壁折返，點「7.0s 同時到達！」看完整四題原因解析…</div>';

        html = '<strong>🔊 聲音必考題｜山谷甲、乙兩峭壁雙回聲「逐步原因詳解」（聲速 340 m/s）</strong>' + s1 + s2 + s3;
      } else {
        html = '<strong>🎯 進階考古題：平躺物體為何「前後不顛倒」？</strong><br>' +
          '在物體頭(1)尾(2)立輔助線作圖：較遠的箭頭 1 成像 1\' 較靠近透鏡，較近的箭尾 2 成像 2\' 較遠離透鏡 → 連線 2\'→1\' <strong>箭頭依然指向原本的「前」方向</strong>！故凸透鏡實像：<strong>上→下、右→左、前→還是前</strong>！';
      }
      p.readoutEl.innerHTML = html;
    }

    function renderControls() {
      var mBtns = MODE_LIST.map(function (m) {
        return '<button type="button" class="btn-light sol-mode' + (mode === m.id ? ' active' : '') + '" data-m="' + m.id + '">' + m.label + '</button>';
      }).join('');

      var subHtml = '';
      if (mode === 'convex_lens' || mode === 'concave_mirror') {
        subHtml = '<div style="display:flex;gap:5px;flex-wrap:wrap;width:100%;margin-top:4px;">' +
          PRESETS_6.map(function (pr) {
            return '<button type="button" class="btn-light sol-pre' + (preset === pr.id ? ' active' : '') + '" data-pre="' + pr.id + '" data-u="' + pr.u + '">' + pr.label + '</button>';
          }).join('') + '</div>' +
          (preset !== 'inf' ? '<div class="slider-group" style="margin-top:4px;"><label>微調物距 u：<strong id="sol-u">' + objDist + '</strong>（F=' + F + ', 2F=' + (2 * F) + '）</label><input id="sol-s" type="range" min="34" max="190" step="2" value="' + objDist + '"></div>' : '');
      } else if (mode === 'concave_lens') {
        subHtml = '<div style="display:flex;gap:5px;flex-wrap:wrap;width:100%;margin-top:4px;">' +
          PRESETS_2.map(function (pr) {
            return '<button type="button" class="btn-light sol-pre' + (preset === pr.id ? ' active' : '') + '" data-pre="' + pr.id + '" data-u="' + pr.u + '">' + pr.label + '</button>';
          }).join('') + '</div>' +
          (preset !== 'inf' ? '<div class="slider-group" style="margin-top:4px;"><label>微調物距 u：<strong id="sol-u">' + objDist + '</strong></label><input id="sol-s" type="range" min="40" max="195" step="5" value="' + objDist + '"></div>' : '');
      } else if (mode === 'convex_mirror') {
        subHtml = '<div class="slider-group" style="margin-top:4px;"><label>移動物體位置 u：<strong id="sol-u">' + objDist + '</strong>（不論遠近皆在另一側 F\' 內成正立縮小虛像）</label><input id="sol-s" type="range" min="40" max="200" step="5" value="' + objDist + '"></div>';
      } else if (mode === 'valley_echo') {
        subHtml =
          '<div style="display:flex;gap:5px;flex-wrap:wrap;width:100%;margin-top:4px;">' +
            '<button type="button" class="btn-light echo-jump" data-t="0">0s 喊叫</button>' +
            '<button type="button" class="btn-light echo-jump" data-t="2.5">2.5s 第1次回聲(乙)</button>' +
            '<button type="button" class="btn-light echo-jump" data-t="4.5">4.5s 第2次回聲(甲)</button>' +
            '<button type="button" class="btn-light echo-jump" data-t="7.0">7.0s 同時到達！</button>' +
            '<button type="button" id="echo-toggle" class="btn-light">' + (echoPlaying ? '⏸ 暫停' : '▶ 繼續播放') + '</button>' +
          '</div>' +
          '<div class="slider-group" style="margin-top:4px;"><label>拖曳時間軸 t：<strong id="echo-t-lbl">' + echoT.toFixed(2) + ' s</strong>（0 ~ 7.00 s）</label><input id="echo-s" type="range" min="0" max="7" step="0.05" value="' + echoT.toFixed(2) + '"></div>';
      }

      p.controlsEl.innerHTML =
        '<div style="display:flex;gap:5px;flex-wrap:wrap;width:100%;align-items:center;">' + mBtns +
          '<button type="button" id="sol-replay" class="btn-primary" style="padding:5px 10px;font-size:0.8rem;">▶ 重播光線動畫</button>' +
        '</div>' + subHtml;

      p.controlsEl.querySelectorAll('.sol-mode').forEach(function (b) {
        b.addEventListener('click', function () {
          mode = b.getAttribute('data-m');
          preset = (mode === 'concave_lens') ? 'any' : 'gt2f';
          objDist = (mode === 'convex_mirror') ? 135 : 155;
          animProg = 0;
          p.onInteract();
          renderControls();
          updateReadout();
        });
      });
      p.controlsEl.querySelectorAll('.sol-pre').forEach(function (b) {
        b.addEventListener('click', function () {
          preset = b.getAttribute('data-pre');
          var uVal = parseInt(b.getAttribute('data-u'), 10);
          if (uVal < 500) objDist = uVal;
          animProg = 0;
          p.onInteract();
          renderControls();
          updateReadout();
        });
      });
      var slider = p.controlsEl.querySelector('#sol-s');
      if (slider) {
        slider.addEventListener('input', function (e) {
          objDist = parseInt(e.target.value, 10);
          var lbl = p.controlsEl.querySelector('#sol-u');
          if (lbl) lbl.textContent = objDist;
          p.onInteract();
          updateReadout();
        });
      }
      var rep = p.controlsEl.querySelector('#sol-replay');
      if (rep) {
        rep.addEventListener('click', function () {
          if (mode === 'valley_echo') {
            echoT = 0; echoPlaying = true;
            echoCueFlags = { c0: false, c1: false, c2: false, c3: false };
            renderControls(); updateReadout();
          } else { animProg = 0; }
          p.onInteract();
        });
      }
      p.controlsEl.querySelectorAll('.echo-jump').forEach(function (jb) {
        jb.addEventListener('click', function () {
          echoT = parseFloat(jb.getAttribute('data-t'));
          echoPlaying = false;
          echoCueFlags = { c0: echoT >= 0.02, c1: echoT >= 2.5, c2: echoT >= 4.5, c3: echoT >= 6.95 };
          var es = p.controlsEl.querySelector('#echo-s');
          var elbl = p.controlsEl.querySelector('#echo-t-lbl');
          if (es) es.value = echoT.toFixed(2);
          if (elbl) elbl.textContent = echoT.toFixed(2) + ' s';
          var tg = p.controlsEl.querySelector('#echo-toggle');
          if (tg) tg.textContent = '▶ 繼續播放';
          updateReadout();
          p.onInteract();
        });
      });
      var echoToggle = p.controlsEl.querySelector('#echo-toggle');
      if (echoToggle) {
        echoToggle.addEventListener('click', function () {
          if (echoT >= 7) {
            echoT = 0;
            echoCueFlags = { c0: false, c1: false, c2: false, c3: false };
            updateReadout();
          }
          echoPlaying = !echoPlaying;
          echoToggle.textContent = echoPlaying ? '⏸ 暫停' : '▶ 繼續播放';
        });
      }
      var echoSlider = p.controlsEl.querySelector('#echo-s');
      if (echoSlider) {
        echoSlider.addEventListener('input', function (e) {
          echoT = parseFloat(e.target.value);
          echoPlaying = false;
          var elbl = p.controlsEl.querySelector('#echo-t-lbl');
          if (elbl) elbl.textContent = echoT.toFixed(2) + ' s';
          var tg = p.controlsEl.querySelector('#echo-toggle');
          if (tg) tg.textContent = '▶ 繼續播放';
          updateReadout();
          p.onInteract();
        });
      }
    }

    function loop() {
      photonPhase += 0.014;
      if (animProg < 1) animProg = Math.min(1, animProg + 0.028);
      if (mode === 'valley_echo' && echoPlaying) {
        var prevT = echoT;
        echoT = Math.min(7.0, echoT + 0.022);
        if (!echoCueFlags.c0 && echoT >= 0.02) { echoCueFlags.c0 = true; playEchoTone(440, 0.14, false); }
        if (!echoCueFlags.c1 && echoT >= 2.5) { echoCueFlags.c1 = true; playEchoTone(523, 0.16, false); updateReadout(); }
        if (!echoCueFlags.c2 && echoT >= 4.5) { echoCueFlags.c2 = true; playEchoTone(587, 0.16, false); updateReadout(); }
        if (!echoCueFlags.c3 && echoT >= 6.95) { echoCueFlags.c3 = true; playEchoTone(659, 0.28, true); updateReadout(); }
        var es = p.controlsEl.querySelector('#echo-s');
        var elbl = p.controlsEl.querySelector('#echo-t-lbl');
        if (es) es.value = echoT.toFixed(2);
        if (elbl) elbl.textContent = echoT.toFixed(2) + ' s';
        if (echoT >= 7.0 && prevT < 7.0) {
          echoPlaying = false;
          var tg = p.controlsEl.querySelector('#echo-toggle');
          if (tg) tg.textContent = '▶ 重播';
        }
      }
      draw();
      rafId = global.requestAnimationFrame(loop);
    }

    renderControls();
    updateReadout();
    animProg = 0;
    loop();

    return function cleanup() {
      if (rafId) global.cancelAnimationFrame(rafId);
    };
  };

  // 23. 熱學比熱與 0°C/100°C 狀態平台期
  R.s_heat_curve = function (p) {
    var heatTime = 10; // 0 ~ 30 分鐘
    function tempAt(t) {
      if (t <= 4) return -20 + t * 5;        // 冰升溫到 0
      if (t <= 10) return 0;                  // 0°C 融化平台期
      if (t <= 22) return ((t - 10) / 12) * 100; // 水升溫
      return 100;                             // 100°C 沸騰平台期
    }
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      var ox = 65, oy = 250;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ox, 30); ctx.lineTo(ox, oy); ctx.lineTo(500, oy); ctx.stroke();
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (var t = 0; t <= heatTime; t += 0.5) {
        var x = ox + t * 13.5, y = oy - (tempAt(t) + 20) * 1.65;
        if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      var curT = tempAt(heatTime);
      var cx = ox + heatTime * 13.5, cy = oy - (curT + 20) * 1.65;
      ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(curT.toFixed(0) + '°C', cx, cy - 12);
      ctx.fillText('加熱時間 (分)', 280, 285);
    }
    p.controlsEl.innerHTML =
      '<div class="slider-group"><label>持續加熱時間：<strong id="shc-t">10 分鐘</strong></label><input id="shc-s" type="range" min="1" max="30" step="1" value="10"></div>';
    function update() {
      var curT = tempAt(heatTime);
      p.controlsEl.querySelector('#shc-t').textContent = heatTime + ' 分鐘';
      var note = (heatTime >= 4 && heatTime <= 10)
        ? '🧊 <strong>0°C 融化平台期！</strong>一直在加熱但溫度停住不動，因為熱量全部拿去拆散冰塊分子的牽手（潛熱）！'
        : (heatTime >= 22
          ? '💨 <strong>100°C 沸騰平台期！</strong>轉大火也不會變 110°C，熱量全拿去把液態水掙脫成水蒸氣！'
          : '🔥 單一狀態吸熱升溫中（遵守 H = m · s · ΔT）！');
      p.readoutEl.innerHTML = '目前溫度：<strong>' + curT.toFixed(1) + ' °C</strong><br><br>' + note;
      draw();
    }
    p.controlsEl.querySelector('#shc-s').addEventListener('input', function (e) { heatTime = parseInt(e.target.value, 10); p.onInteract(); update(); });
    update();
  };

  // 24. 質量守恆（開放 vs 密閉玻璃罩）
  R.s_mass_conserv = function (p) {
    var sealed = false;
    var reacted = false;
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      var mass = !reacted ? 250 : (sealed ? 250 : 238);
      // 磅秤
      ctx.fillStyle = '#1e293b'; ctx.fillRect(150, 240, 240, 48);
      ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center';
      ctx.fillText('電子秤：' + mass + '.0 g', 270, 270);

      // 燒杯
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
      ctx.strokeRect(215, 130, 110, 108);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.fillRect(217, 175, 106, 61);

      if (sealed) {
        ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(270, 140, 95, Math.PI, 0); ctx.lineTo(365, 240); ctx.lineTo(175, 240); ctx.closePath(); ctx.stroke();
      }
      if (reacted) {
        ctx.fillStyle = '#64748b'; ctx.font = 'bold 12px sans-serif';
        ctx.fillText(sealed ? '☁️ 12g CO₂ 氣體全部被罩在裡面！' : '💨 12g CO₂ 氣體逃出燒杯飛走了！', 270, sealed ? 105 : 65);
      }
    }
    p.controlsEl.innerHTML =
      '<button id="smc-seal" class="btn-light">🔔 切換「開放燒杯 / 蓋密閉玻璃罩」</button>' +
      '<button id="smc-go" class="btn-primary">🧪 加入鹽酸＋大理石開始反應！</button>';
    function update() {
      p.readoutEl.innerHTML = !reacted
        ? '反應前總重：<strong>250 g</strong>。點按「開始反應」並比較有無密閉罩的磅秤讀數！'
        : (sealed
          ? '✅ <strong>密閉罩內始終 250 g！</strong>原子樂高只是重組，沒有一顆消失，完美證明質量守恆！'
          : '🚨 <strong>開放燒杯掉到 238 g！</strong>不是違反質量守恆，而是少掉的 12 g 變成看不見的 CO₂ 飛走了！');
      draw();
    }
    p.controlsEl.querySelector('#smc-seal').addEventListener('click', function () { sealed = !sealed; p.onInteract(); update(); });
    p.controlsEl.querySelector('#smc-go').addEventListener('click', function () { reacted = true; p.onInteract(); update(); });
    update();
  };

  // 25. 酸鹼滴定離子舞池
  R.s_redox_titration = function (p) {
    var drops = 0; // 0 ~ 12，當量點在第 6 滴
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      var isBasic = drops > 6;
      var isExact = drops === 6;
      // 錐形瓶
      ctx.fillStyle = isBasic ? 'rgba(244, 114, 182, 0.55)' : 'rgba(226, 232, 240, 0.5)';
      ctx.beginPath(); ctx.moveTo(190, 120); ctx.lineTo(140, 265); ctx.lineTo(310, 265); ctx.lineTo(260, 120); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = '#334155'; ctx.lineWidth = 2.5; ctx.stroke();

      var hLeft = Math.max(0, 6 - drops);
      var ohExtra = Math.max(0, drops - 6);
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      for (var i = 0; i < hLeft; i++) {
        ctx.fillStyle = '#dc2626'; ctx.fillText('H⁺', 175 + i * 22, 240);
      }
      for (var j = 0; j < ohExtra; j++) {
        ctx.fillStyle = '#2563eb'; ctx.fillText('OH⁻', 175 + j * 26, 240);
      }
      ctx.fillStyle = '#0f172a';
      ctx.fillText('已滴入 NaOH：' + drops + ' 滴', 225, 90);
      ctx.fillText(isExact ? '⚖️ 剛好當量點 (pH=7)' : (isBasic ? '🌸 過量 1 滴瞬間變粉紅！' : '💧 仍有 H⁺ (酚酞無色)'), 225, 295);

      // 右側 pH 讀數條
      var ph = drops < 6 ? (1.5 + drops * 0.4) : (drops === 6 ? 7.0 : (11.2 + (drops - 6) * 0.3));
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(390, 60, 44, 210);
      ctx.fillStyle = ph < 7 ? '#ef4444' : (ph === 7 ? '#16a34a' : '#db2777');
      var hBar = (ph / 14) * 210;
      ctx.fillRect(390, 270 - hBar, 44, hBar);
      ctx.strokeRect(390, 60, 44, 210);
      ctx.fillStyle = '#0f172a'; ctx.fillText('pH ' + ph.toFixed(1), 412, 48);
    }
    p.controlsEl.innerHTML =
      '<div class="slider-group"><label>控制滴定管滴入 NaOH 滴數：<strong id="srt-d">0 滴</strong></label><input id="srt-s" type="range" min="0" max="10" step="1" value="0"></div>';
    function update() {
      p.controlsEl.querySelector('#srt-d').textContent = drops + ' 滴';
      p.readoutEl.innerHTML =
        '酸鹼中和本質：<span class="math-expr">H⁺ + OH⁻ → H₂O（放熱）</span><br><br>' +
        (drops < 6 ? '目前還有 ' + (6 - drops) + ' 顆 H⁺ 沒配對完，維持酸性無色。' : (drops === 6 ? '✅ <strong>當量點！</strong>H⁺ 與 OH⁻ 剛好 1:1 全部配對變水！' : '🌸 <strong>瞬間變粉紅！</strong>只要多滴 1 滴孤單的 OH⁻，pH 就從 7 垂直跳到 11+！'));
      draw();
    }
    p.controlsEl.querySelector('#srt-s').addEventListener('input', function (e) { drops = parseInt(e.target.value, 10); p.onInteract(); update(); });
    update();
  };

  // 26. 推箱子靜摩擦反制 + v-t 面積位移
  R.s_newton_vt = function (p) {
    var push = 30; // 最大靜摩擦 50N，動摩擦 30N
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      var moving = push > 50;
      var fric = moving ? 30 : push;
      var net = push - fric;

      // 地板與箱子
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(30, 225, 480, 14);
      ctx.fillStyle = '#b45309'; ctx.fillRect(210, 155, 110, 70);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(moving ? '🚀 加速中!' : '🧱 紋絲不動', 265, 195);

      // 推力紅箭頭（向右）與摩擦力藍箭頭（向左）
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(320, 190); ctx.lineTo(320 + push * 1.8, 190); ctx.stroke();
      ctx.fillStyle = '#dc2626'; ctx.fillText('推力 ' + push + 'N →', 350 + push * 0.9, 175);

      ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(210, 190); ctx.lineTo(210 - fric * 1.8, 190); ctx.stroke();
      ctx.fillStyle = '#2563eb'; ctx.fillText('← 摩擦 ' + fric + 'N', 180 - fric * 0.9, 175);

      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px sans-serif';
      ctx.fillText('合力 F合 = ' + net + ' N（最大靜摩擦力 = 50 N）', 270, 60);
    }
    p.controlsEl.innerHTML =
      '<div class="slider-group"><label>調整推箱子力氣：<strong id="snv-p">30 N</strong></label><input id="snv-s" type="range" min="0" max="80" step="5" value="30"></div>';
    function update() {
      p.controlsEl.querySelector('#snv-p').textContent = push + ' N';
      var moving = push > 50;
      p.readoutEl.innerHTML = moving
        ? '🚀 <strong>突破 50N 門檻開始加速！</strong>一滑動後改受固定 30N 動摩擦力，合力 = ' + (push - 30) + ' N！'
        : '🧱 <strong>推不動（靜止合力 = 0）！</strong>注意看藍箭頭：你推 <strong>' + push + ' N</strong>，靜摩擦力就剛好等於 <strong>' + push + ' N</strong>（絕對不是大於推力！）。';
      draw();
    }
    p.controlsEl.querySelector('#snv-s').addEventListener('input', function (e) { push = parseInt(e.target.value, 10); p.onInteract(); update(); });
    update();
  };

  // 27. 雲霄飛車位能動能熱能轉換
  R.s_coaster_energy = function (p) {
    var pos = 0; // 0(高點) -> 50(谷底) -> 100(第二峰)
    var friction = false;
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      // 軌道 y(t)
      function trackY(t) { return 165 - 75 * Math.cos((t / 50) * Math.PI); }
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
      ctx.beginPath();
      for (var t = 0; t <= 100; t += 2) {
        var x = 40 + t * 2.8, y = trackY(t);
        if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      var cx = 40 + pos * 2.8, cy = trackY(pos);
      ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(cx, cy - 10, 10, 0, Math.PI * 2); ctx.fill();

      // 能量計算 (總能 = 100)
      var thermal = friction ? pos * 0.35 : 0;
      var pe = Math.max(0, ((240 - cy) / 150) * 100);
      var ke = Math.max(0, 100 - pe - thermal);

      var bars = [
        { lbl: '位能', v: pe, col: '#2563eb' },
        { lbl: '動能', v: ke, col: '#f97316' },
        { lbl: '熱能', v: thermal, col: '#dc2626' }
      ];
      bars.forEach(function (b, idx) {
        var bx = 365 + idx * 52;
        ctx.fillStyle = b.col; ctx.fillRect(bx, 255 - b.v * 1.7, 36, b.v * 1.7);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(b.lbl, bx + 18, 272);
        ctx.fillText(b.v.toFixed(0), bx + 18, 250 - b.v * 1.7);
      });
    }
    p.controlsEl.innerHTML =
      '<div class="slider-group"><label>拖動雲霄飛車位置：<strong id="sce-p">0%</strong></label><input id="sce-s" type="range" min="0" max="100" step="5" value="0"></div>' +
      '<button id="sce-f" class="btn-light">🔥 開啟真實摩擦力</button>';
    function update() {
      p.controlsEl.querySelector('#sce-p').textContent = pos + '%';
      p.readoutEl.innerHTML = friction
        ? '🔥 <strong>含摩擦力：</strong>部分機械能轉成「紅色熱能」散失，台車爬不到原本一樣高的第二峰！但「位＋動＋熱」總能量依然守恆！'
        : '🎢 <strong>理想無摩擦：</strong>越低動能越大、越高位能越大，總力學能永遠維持 100 不變！';
      draw();
    }
    p.controlsEl.querySelector('#sce-s').addEventListener('input', function (e) { pos = parseInt(e.target.value, 10); p.onInteract(); update(); });
    p.controlsEl.querySelector('#sce-f').addEventListener('click', function (e) { friction = !friction; e.target.classList.toggle('active', friction); p.onInteract(); update(); });
    update();
  };

  // 28. 板塊聚合與冷暖鋒面
  R.s_plate_front = function (p) {
    var front = 'cold'; // cold | warm | stationary
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(20, 265, 500, 30);
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      if (front === 'cold') {
        ctx.fillStyle = 'rgba(37, 99, 235, 0.35)';
        ctx.beginPath(); ctx.moveTo(20, 265); ctx.lineTo(290, 265); ctx.lineTo(200, 140); ctx.lineTo(20, 140); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.beginPath(); ctx.moveTo(290, 265); ctx.lineTo(520, 265); ctx.lineTo(520, 60); ctx.lineTo(200, 140); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#1e3a8a'; ctx.fillText('❄️ 冷氣團推土機猛衝 →', 130, 235);
        ctx.fillStyle = '#b91c1c'; ctx.fillText('⬆️ 暖氣團被猛力抬升成雷雨雲！', 345, 110);
      } else if (front === 'warm') {
        ctx.fillStyle = 'rgba(37, 99, 235, 0.3)';
        ctx.beginPath(); ctx.moveTo(240, 265); ctx.lineTo(520, 265); ctx.lineTo(520, 190); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
        ctx.beginPath(); ctx.moveTo(20, 265); ctx.lineTo(240, 265); ctx.lineTo(520, 190); ctx.lineTo(520, 100); ctx.lineTo(20, 100); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#b91c1c'; ctx.fillText('暖氣團輕輕斜爬上冷空氣背 → 綿延小雨', 260, 140);
      } else {
        ctx.fillStyle = 'rgba(37, 99, 235, 0.35)'; ctx.fillRect(20, 175, 250, 90);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.3)'; ctx.fillRect(270, 145, 250, 120);
        ctx.fillStyle = '#0f172a'; ctx.fillText('🌧️ 冷暖勢均力敵卡在台灣上空＝5-6月梅雨季！', 270, 95);
      }
    }
    p.controlsEl.innerHTML =
      '<button class="btn-light spf-b active" data-f="cold">❄️ 冷鋒（驟雨降溫）</button>' +
      '<button class="btn-light spf-b" data-f="warm">☀️ 暖鋒（溫和連雨）</button>' +
      '<button class="btn-light spf-b" data-f="stationary">🌧️ 滯留鋒（台灣梅雨）</button>';
    function update() {
      p.readoutEl.innerHTML =
        '氣象鐵則：<strong>空氣上升冷卻才成雲下雨；下沉增溫就放晴！</strong><br>' +
        '地質鐵則：板塊包含地殼＋上部地函（海底也有板塊），台灣是菲律賓海與歐亞板塊聚合擠出的！';
      draw();
    }
    p.controlsEl.querySelectorAll('.spf-b').forEach(function (b) {
      b.addEventListener('click', function () {
        p.controlsEl.querySelectorAll('.spf-b').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active'); front = b.getAttribute('data-f'); p.onInteract(); update();
      });
    });
    update();
  };

  // 29. 天文四季直射斜射網格與月相
  R.s_astro_seasons = function (p) {
    var season = 'summer'; // summer | winter
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      var isSum = season === 'summer';
      // 畫太陽手電筒光束照在地面
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(isSum ? 270 : 120, 55, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
      ctx.beginPath();
      if (isSum) {
        ctx.moveTo(245, 75); ctx.lineTo(295, 75); ctx.lineTo(300, 245); ctx.lineTo(240, 245);
      } else {
        ctx.moveTo(105, 75); ctx.lineTo(145, 75); ctx.lineTo(445, 245); ctx.lineTo(270, 245);
      }
      ctx.closePath(); ctx.fill();

      // 地面受熱區
      ctx.fillStyle = '#334155'; ctx.fillRect(40, 245, 460, 20);
      ctx.fillStyle = isSum ? '#dc2626' : '#fb923c';
      ctx.fillRect(isSum ? 240 : 270, 242, isSum ? 60 : 175, 10);

      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(isSum ? '☀️ 夏至直射：能量高度集中小小一塊 → 酷熱！' : '❄️ 冬至斜射：同把光攤平大片土地 → 寒冷！', 270, 295);
    }
    p.controlsEl.innerHTML =
      '<button id="sas-s" class="btn-light active">☀️ 北半球夏至（地軸朝太陽傾斜 23.5°）</button>' +
      '<button id="sas-w" class="btn-light">❄️ 北半球冬至（地軸背離太陽傾斜 23.5°）</button>';
    function update() {
      p.readoutEl.innerHTML = season === 'summer'
        ? '☀️ <strong>夏天不是因為離太陽近！</strong>事實上 7 月地球反而離太陽最遠！只是北半球朝太陽傾倒，陽光直射能量集中且晝長夜短！'
        : '❄️ <strong>冬天陽光斜射！</strong>同一束能量被迫攤平照在 3 倍大的土地上，單位面積熱量大幅稀釋！同時南半球澳洲正值盛夏！';
      draw();
    }
    p.controlsEl.querySelector('#sas-s').addEventListener('click', function () { season = 'summer'; p.controlsEl.querySelector('#sas-s').classList.add('active'); p.controlsEl.querySelector('#sas-w').classList.remove('active'); p.onInteract(); update(); });
    p.controlsEl.querySelector('#sas-w').addEventListener('click', function () { season = 'winter'; p.controlsEl.querySelector('#sas-w').classList.add('active'); p.controlsEl.querySelector('#sas-s').classList.remove('active'); p.onInteract(); update(); });
    update();
  };

  /* ========================================================================
     社會科互動視覺引擎 (8 個)
     ======================================================================== */

  // 30. 中國三級階梯水力落差
  R.soc_china_step = function (p) {
    var damPos = 1; // 1(階梯交界三峽) | 2(上海平坦入海口)
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      // 西高東低三級階梯
      ctx.fillStyle = '#a16207'; ctx.fillRect(30, 80, 140, 195);
      ctx.fillStyle = '#ca8a04'; ctx.fillRect(170, 155, 160, 120);
      ctx.fillStyle = '#65a30d'; ctx.fillRect(330, 225, 140, 50);
      ctx.fillStyle = '#0284c7'; ctx.fillRect(470, 235, 55, 40);

      ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('一階 青藏高原', 100, 125);
      ctx.fillText('二階 高原盆地', 250, 200);
      ctx.fillText('三階 東部平原', 400, 255);

      // 發電廠標記
      var dx = damPos === 1 ? 330 : 445;
      var dy = damPos === 1 ? 190 : 215;
      ctx.fillStyle = damPos === 1 ? '#16a34a' : '#dc2626';
      ctx.beginPath(); ctx.arc(dx, dy, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillText(damPos === 1 ? '⚡ 落差大！水力發電爆表！' : '⚠️ 平原無落差，發電微弱(適合航運)', 270, 42);
    }
    p.controlsEl.innerHTML =
      '<button id="scs-1" class="btn-light active">⚡ 蓋在「二、三階梯交界（長江三峽）」</button>' +
      '<button id="scs-2" class="btn-light">🚢 改蓋在「上海第三階平坦入海口」</button>';
    function update() {
      p.readoutEl.innerHTML = damPos === 1
        ? '✅ <strong>黃金選址！</strong>西高東低讓大河一路向東流，階梯交界懸崖處水流重力落差最大，水力發電效率最高！'
        : '🚢 第三階平原地勢平坦水流溫和，發不了什麼電，但最適合巨型貨輪航運通商！';
      draw();
    }
    p.controlsEl.querySelector('#scs-1').addEventListener('click', function () { damPos = 1; p.controlsEl.querySelector('#scs-1').classList.add('active'); p.controlsEl.querySelector('#scs-2').classList.remove('active'); p.onInteract(); update(); });
    p.controlsEl.querySelector('#scs-2').addEventListener('click', function () { damPos = 2; p.controlsEl.querySelector('#scs-2').classList.add('active'); p.controlsEl.querySelector('#scs-1').classList.remove('active'); p.onInteract(); update(); });
    update();
  };

  // 31. 世界氣候：地中海夏乾冬雨
  R.soc_world_climate = function (p) {
    var zone = 'med'; // med(地中海) | marine(溫帶海洋) | rain(熱帶雨林)
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      var ox = 55, oy = 255;
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(ox, 35); ctx.lineTo(ox, oy); ctx.lineTo(495, oy); ctx.stroke();

      var rains = zone === 'med' ? [95,85,70,45,25,10,5,12,40,75,95,100] : (zone === 'marine' ? [70,65,68,65,70,72,70,74,72,78,76,75] : [180,175,190,185,180,170,165,175,180,190,185,190]);
      var temps = zone === 'med' ? [9,10,12,15,20,24,27,27,23,18,13,10] : (zone === 'marine' ? [5,5,7,10,13,16,18,18,15,12,8,6] : [27,27,28,28,28,27,27,27,28,28,27,27]);

      for (var m = 0; m < 12; m++) {
        var bx = ox + 15 + m * 35;
        ctx.fillStyle = '#60a5fa';
        ctx.fillRect(bx, oy - rains[m] * 0.9, 20, rains[m] * 0.9);
      }
      ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (var t = 0; t < 12; t++) {
        var tx = ox + 25 + t * 35, ty = oy - temps[t] * 6.5;
        if (t === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
      }
      ctx.stroke();
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('1月 → 7月(北半球最熱) → 12月（紅線＝氣溫、藍柱＝雨量）', 275, 285);
    }
    p.controlsEl.innerHTML =
      '<button class="btn-light swc-b active" data-z="med">🍇 地中海型（夏乾冬雨）</button>' +
      '<button class="btn-light swc-b" data-z="marine">☔ 溫帶海洋（全年有雨）</button>' +
      '<button class="btn-light swc-b" data-z="rain">🌴 熱帶雨林（終年高溫多雨）</button>';
    function update() {
      p.readoutEl.innerHTML = zone === 'med'
        ? '🍇 <strong>地中海型氣候秒認法：</strong>7月氣溫紅線爬到最高點時，藍色雨量柱卻掉到谷底（<strong>笑臉配哭臉反著長！</strong>）——因為夏天副高蓋頂不下雨，冬天西風移入才下雨！'
        : (zone === 'marine'
          ? '☔ <strong>溫帶海洋性氣候：</strong>終年吹西風加暖流調節，雨量平頭均勻、冬暖夏涼！'
          : '🌴 <strong>熱帶雨林氣候：</strong>赤道低壓終年對流旺盛，紅線平貼高溫(>25°C)且藍柱全年爆表！');
      draw();
    }
    p.controlsEl.querySelectorAll('.swc-b').forEach(function (b) {
      b.addEventListener('click', function () {
        p.controlsEl.querySelectorAll('.swc-b').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active'); zone = b.getAttribute('data-z'); p.onInteract(); update();
      });
    });
    update();
  };

  // 32. 台灣歷史朝代與經濟重心北移
  R.soc_tw_history = function (p) {
    var era = 0; // 0:荷西1624 | 1:清領初(一府) | 2:1860開港(茶葉樟腦北移)
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      // 簡化台灣蕃薯輪廓
      ctx.fillStyle = '#bbf7d0'; ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(270, 160, 48, 125, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      var hubY = era === 0 ? 220 : (era === 1 ? 185 : 85);
      var hubX = era === 0 ? 245 : (era === 1 ? 255 : 295);
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.arc(hubX, hubY, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
      var labels = ['大員(安平)：鹿皮蔗糖轉口站', '一府二鹿：嘉南稻米蔗糖重心', '三艋舺/大稻埕：茶葉樟腦帶動北移！'];
      ctx.fillText('★ ' + labels[era], hubX + 18, hubY + 5);
    }
    p.controlsEl.innerHTML =
      '<div class="slider-group"><label>拖動歷史時間軸：<strong id="sth-e">1624 荷西時期</strong></label><input id="sth-s" type="range" min="0" max="2" step="1" value="0"></div>';
    function update() {
      var names = ['1624 荷西時期', '1700s 清領初期（南重北輕）', '1860 開港通商（經濟北移台北！）'];
      var notes = [
        '⛵ <strong>大航海十字路口：</strong>荷蘭佔大員(安平)當轉運站，出口鹿皮蔗糖、轉賣中國絲綢與日本白銀！',
        '🌾 <strong>一府二鹿：</strong>早期移民從福建渡海，台南鹿耳門深水港與平坦嘉南平原種稻米蔗糖最繁榮。',
        '🍵 <strong>為何重心北移？</strong>南部港口淤積＋開港後外商狂買「北部山坡的茶葉與樟腦」，台北正式躍升政經心臟！'
      ];
      p.controlsEl.querySelector('#sth-e').textContent = names[era];
      p.readoutEl.innerHTML = notes[era];
      draw();
    }
    p.controlsEl.querySelector('#sth-s').addEventListener('input', function (e) { era = parseInt(e.target.value, 10); p.onInteract(); update(); });
    update();
  };

  // 33. 中國歷史 400mm 農牧拉鋸與白銀流動
  R.soc_china_history = function (p) {
    var theme = 'wall'; // wall | silver
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      if (theme === 'wall') {
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(30, 35, 480, 115);
        ctx.fillStyle = '#dcfce7'; ctx.fillRect(30, 150, 480, 130);
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 4; ctx.setLineDash([8, 5]);
        ctx.beginPath(); ctx.moveTo(30, 150); ctx.lineTo(510, 150); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🐎 北方游牧民族（雨量 < 400mm，天冷乾旱即南下搶糧／互市）', 270, 95);
        ctx.fillText('🧱 萬里長城 ＝ 400mm 等雨量線', 270, 144);
        ctx.fillText('🌾 南方定居農耕漢人（雨量 > 400mm，安史/靖康後重心移往江南）', 270, 220);
      } else {
        ctx.fillStyle = '#e0f2fe'; ctx.fillRect(30, 35, 480, 245);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🪙 美洲白銀 ──(馬尼拉大帆船)──▶ 明清中國（一條鞭法銀本位）', 270, 115);
        ctx.fillText('🪙 日本石見銀山 ─────────────────▶ 換購中國絲綢、茶葉、瓷器', 270, 175);
        ctx.fillStyle = '#15803d';
        ctx.fillText('🌍 明清並非孤島，而是大航海時代全球白銀貿易最大終點站！', 270, 235);
      }
    }
    p.controlsEl.innerHTML =
      '<button id="sch-w" class="btn-light active">🧱 400mm 農牧界線與長城</button>' +
      '<button id="sch-s" class="btn-light">🪙 明清全球白銀流動網</button>';
    function update() {
      p.readoutEl.innerHTML = theme === 'wall'
        ? '🧱 長城剛好蓋在年雨量 400mm 線上：氣候變冷草原枯萎時，游牧騎兵南下衝突，進而演變成北魏、元、清的民族大融合！'
        : '🪙 張居正一條鞭法改用白銀繳稅，剛好遇上美洲與日本挖出海量白銀買中國茶瓷，全球一半白銀流進東亞！';
      draw();
    }
    p.controlsEl.querySelector('#sch-w').addEventListener('click', function () { theme = 'wall'; p.controlsEl.querySelector('#sch-w').classList.add('active'); p.controlsEl.querySelector('#sch-s').classList.remove('active'); p.onInteract(); update(); });
    p.controlsEl.querySelector('#sch-s').addEventListener('click', function () { theme = 'silver'; p.controlsEl.querySelector('#sch-s').classList.add('active'); p.controlsEl.querySelector('#sch-w').classList.remove('active'); p.onInteract(); update(); });
    update();
  };

  // 34. 世界大戰因果骨牌鏈
  R.soc_world_wars = function (p) {
    var step = 0;
    var dominoes = [
      { title: '1. 工業革命', desc: '機器暴產缺原料與市場 → 列強出海搶殖民地（新帝國主義）。' },
      { title: '2. 結盟火藥庫 → 一戰', desc: '殖民地分完起衝突，三國同盟 vs 協約國因塞拉耶佛刺殺全面開戰！' },
      { title: '3. 凡爾賽條約＋大恐慌', desc: '德國被罰破產加上 1929 全球失業，絕望民眾把權力交給極權法西斯！' },
      { title: '4. 二戰 → 美蘇冷戰', desc: '同盟國打敗軸心國後，美蘇因意識形態與核武恐怖平衡進入冷戰對峙！' }
    ];
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      dominoes.forEach(function (d, idx) {
        var fallen = idx <= step;
        var x = 75 + idx * 120;
        ctx.save();
        ctx.translate(x, 220);
        ctx.rotate(fallen ? 0.42 : 0);
        ctx.fillStyle = fallen ? '#2563eb' : '#94a3b8';
        ctx.fillRect(-20, -110, 40, 110);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(String(idx + 1), 0, -50);
        ctx.restore();
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(d.title, x, 255);
      });
    }
    p.controlsEl.innerHTML =
      '<button id="sww-next" class="btn-primary">👉 推倒下一張歷史因果骨牌！</button>' +
      '<button id="sww-res" class="btn-light">↺ 重排骨牌</button>';
    function update() {
      p.readoutEl.innerHTML = '<strong>' + dominoes[step].title + '</strong><br><br>' + dominoes[step].desc;
      draw();
    }
    p.controlsEl.querySelector('#sww-next').addEventListener('click', function () { step = (step + 1) % dominoes.length; p.onInteract(); update(); });
    p.controlsEl.querySelector('#sww-res').addEventListener('click', function () { step = 0; update(); });
    update();
  };

  // 35. 社會規範與民刑行政三管分流
  R.soc_law_pipes = function (p) {
    var caseIdx = 0;
    var cases = [
      { title: '酒駕撞壞路邊超跑並撞傷車主', pipes: ['民法(賠修車醫藥)', '刑法(公共危險罰金/坐牢)', '行政法(吊銷駕照罰鍰)'], col: '#dc2626' },
      { title: '網購寄來瑕疵耳機賣家拒絕退貨', pipes: ['民法(解除契約退錢)'], col: '#16a34a' },
      { title: '騎機車闖紅燈未撞到人被警察攔下', pipes: ['行政法(開紅單繳罰鍰・無前科)'], col: '#2563eb' },
      { title: '搭捷運滑手機不讓博愛座', pipes: ['僅道德規範（無國家法律強制罰則）'], col: '#d97706' }
    ];
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      var c = cases[caseIdx];
      ctx.fillStyle = '#f1f5f9'; ctx.fillRect(60, 30, 420, 56);
      ctx.strokeStyle = '#334155'; ctx.strokeRect(60, 30, 420, 56);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('案例：' + c.title, 270, 64);

      c.pipes.forEach(function (txt, idx) {
        var y = 125 + idx * 55;
        ctx.fillStyle = c.col; ctx.fillRect(90, y, 360, 40);
        ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
        ctx.fillText('▶ ' + txt, 270, y + 25);
      });
    }
    p.controlsEl.innerHTML =
      '<button id="slp-next" class="btn-primary">🎲 切換下一個生活法律情境案例</button>';
    function update() {
      p.readoutEl.innerHTML =
        '⚖️ <strong>三秒分流口訣：</strong><br>' +
        '• <strong>民法：</strong>私人對私人賠錢<br>' +
        '• <strong>刑法：</strong>危害治安留前科（罰金／坐牢）<br>' +
        '• <strong>行政法：</strong>對政府違規（罰鍰，無刑事前科）<br>' +
        '👉 注意：酒駕撞人這種嚴重事件會<strong>同時觸發三種法律責任</strong>！';
      draw();
    }
    p.controlsEl.querySelector('#slp-next').addEventListener('click', function () { caseIdx = (caseIdx + 1) % cases.length; p.onInteract(); update(); });
    update();
  };

  // 36. 五權制衡齒輪 vs 獨裁模式
  R.soc_gov_gears = function (p) {
    var mode = 'checks'; // checks | dictator
    var angle = 0;
    var rafId = null;
    function draw() {
      angle += mode === 'checks' ? 0.02 : 0.08;
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      function gear(x, y, r, rot, col, lbl) {
        ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
        for (var i = 0; i < 6; i++) {
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * Math.PI / 3) * r, Math.sin(i * Math.PI / 3) * r); ctx.stroke();
        }
        ctx.restore();
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(lbl, x, y + r + 18);
      }
      if (mode === 'checks') {
        gear(155, 155, 48, angle, '#2563eb', '行政權(執行)');
        gear(270, 155, 48, -angle, '#16a34a', '立法權(審預算/倒閣)');
        gear(385, 155, 48, angle, '#d97706', '司法權(釋憲裁判)');
        ctx.fillStyle = '#15803d'; ctx.font = 'bold 13px sans-serif';
        ctx.fillText('⚖️ 權力互鎖互相牽制：防止單一權力腐化獨裁！', 270, 50);
      } else {
        gear(270, 155, 85, angle, '#dc2626', '單一獨裁大老闆(全包)');
        ctx.fillStyle = '#dc2626'; ctx.font = 'bold 13px sans-serif';
        ctx.fillText('🚨 無制衡：亂編預算與抓人無人能擋，人民基本權歸零！', 270, 42);
      }
      rafId = global.requestAnimationFrame(draw);
    }
    p.controlsEl.innerHTML =
      '<button id="sgg-c" class="btn-light active">⚖️ 權力分立制衡模式</button>' +
      '<button id="sgg-d" class="btn-light">🚨 獨裁合併模式（看看會怎樣）</button>';
    function update() {
      p.readoutEl.innerHTML = mode === 'checks'
        ? '✅ <strong>制衡機制：</strong>立法院可提「不信任案」逼行政院長下台；總統也能被動「解散立法院重選」；違憲法律由司法院大法官宣告無效！'
        : '🚨 <strong>獨裁警告：</strong>訂規矩、花錢、抓人全給同一個人管，效率雖高但一旦腐敗完全沒救！';
    }
    p.controlsEl.querySelector('#sgg-c').addEventListener('click', function () { mode = 'checks'; p.controlsEl.querySelector('#sgg-c').classList.add('active'); p.controlsEl.querySelector('#sgg-d').classList.remove('active'); p.onInteract(); update(); });
    p.controlsEl.querySelector('#sgg-d').addEventListener('click', function () { mode = 'dictator'; p.controlsEl.querySelector('#sgg-d').classList.add('active'); p.controlsEl.querySelector('#sgg-c').classList.remove('active'); p.onInteract(); update(); });
    update(); draw();
    return function () { if (rafId) global.cancelAnimationFrame(rafId); };
  };

  // 37. 九年級社會跨科素養模擬儀
  R.soc_cross_review = function (p) {
    var lens = 'geo'; // geo | hist | civ
    function draw() {
      var ctx = p.ctx;
      ctx.clearRect(0, 0, p.width, p.height);
      ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🌏 核心案例：台灣半導體產業與全球供應鏈', 270, 46);

      var cards = [
        { k: 'geo', x: 95, col: '#0284c7', t: '地理視角', sub: '位居東亞航運樞紐\n須防缺水與地震防災' },
        { k: 'hist', x: 270, col: '#d97706', t: '歷史視角', sub: '冷戰美援→加工出口\n→竹科科技轉型脈絡' },
        { k: 'civ', x: 445, col: '#16a34a', t: '公民視角', sub: '比較利益國際分工\n兼顧環境外部成本' }
      ];
      cards.forEach(function (c) {
        var active = c.k === lens;
        ctx.fillStyle = active ? c.col : '#e2e8f0';
        ctx.fillRect(c.x - 75, 95, 150, 150);
        ctx.fillStyle = active ? '#fff' : '#334155';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText(c.t, c.x, 130);
        ctx.font = '12px sans-serif';
        c.sub.split('\n').forEach(function (line, i) { ctx.fillText(line, c.x, 168 + i * 24); });
      });
    }
    p.controlsEl.innerHTML =
      '<button class="btn-light scr-b active" data-l="geo">🏔️ 地理視角</button>' +
      '<button class="btn-light scr-b" data-l="hist">📜 歷史視角</button>' +
      '<button class="btn-light scr-b" data-l="civ">⚖️ 公民視角</button>';
    function update() {
      var map = {
        geo: '🏔️ <strong>地理素養：</strong>分析空間區位（群聚效應、交通樞紐）與自然環境限制（乾旱水庫、斷層防災）。',
        hist: '📜 <strong>歷史素養：</strong>理解從戰後農轉工、十大建設到新竹科學園區的時代背景與全球冷戰脈絡。',
        civ: '⚖️ <strong>公民素養：</strong>運用比較利益、國際貿易組織與企業社會責任（ESG／內部化外部成本）做理性思辨。'
      };
      p.readoutEl.innerHTML = map[lens];
      draw();
    }
    p.controlsEl.querySelectorAll('.scr-b').forEach(function (b) {
      b.addEventListener('click', function () {
        p.controlsEl.querySelectorAll('.scr-b').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active'); lens = b.getAttribute('data-l'); p.onInteract(); update();
      });
    });
    update();
  };
})(window);
