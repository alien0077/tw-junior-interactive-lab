/* ==========================================================================
   extended-39-pack.js — 國文(12)、英文(10)、科技(5)、藝術(4)、健體(4)、綜合(4)
   共 39 個延伸學科單元，直接掛載各自的 Three.js GLB 3D 實體模型
   ========================================================================== */
(function (global) {
  'use strict';

  var EXTENDED_UNITS = [
    // 國文 (12)
    { id: 'CHI-001', subject: 'chinese', subjectLabel: '國文', grade: '7', code: '國 01', title: '字音、字形、字義與語境', summary: '以 3D 教學模型搭配語境辨析多音字、形近字與一詞多義。', tags: ['形音義', '語境推敲'] },
    { id: 'CHI-002', subject: 'chinese', subjectLabel: '國文', grade: '7', code: '國 02', title: '詞語、成語、慣用語', summary: '掌握成語典故、褒貶色彩與慣用語在句中的精準搭配。', tags: ['成語典故', '詞性搭配'] },
    { id: 'CHI-003', subject: 'chinese', subjectLabel: '國文', grade: '7', code: '國 03', title: '句法、標點與語病', summary: '解析主謂賓句構、標點停頓功能與常見語病診斷。', tags: ['句構分析', '語病修正'] },
    { id: 'CHI-004', subject: 'chinese', subjectLabel: '國文', grade: '7', code: '國 04', title: '修辭與文學表現', summary: '辨識譬喻、轉化、誇飾、排比與對偶的表達效果。', tags: ['修辭技法', '文學意趣'] },
    { id: 'CHI-005', subject: 'chinese', subjectLabel: '國文', grade: '8', code: '國 05', title: '段落主旨、文章結構', summary: '拆解總分總、起承轉合與段落核心句的脈絡組織。', tags: ['文章結構', '主旨提煉'] },
    { id: 'CHI-006', subject: 'chinese', subjectLabel: '國文', grade: '8', code: '國 06', title: '推論、觀點、證據與閱讀策略', summary: '運用文本證據進行合理推論，區分事實陳述與作者觀點。', tags: ['閱讀推論', '證據檢驗'] },
    { id: 'CHI-007', subject: 'chinese', subjectLabel: '國文', grade: '8', code: '國 07', title: '文言語詞、句式與語譯', summary: '掌握古今異義、虛詞用法、倒裝省略與精準白話語譯。', tags: ['文言實虛詞', '句式語譯'] },
    { id: 'CHI-008', subject: 'chinese', subjectLabel: '國文', grade: '8', code: '國 08', title: '古典詩詞與意象', summary: '從格律對仗與意象符號體會近體詩、樂府與詞曲情感。', tags: ['詩詞格律', '意象鑑賞'] },
    { id: 'CHI-009', subject: 'chinese', subjectLabel: '國文', grade: '9', code: '國 09', title: '現代散文、小說與敘事', summary: '分析敘事視角、人物塑造、情節張力與象徵意涵。', tags: ['敘事視角', '人物情節'] },
    { id: 'CHI-010', subject: 'chinese', subjectLabel: '國文', grade: '9', code: '國 10', title: '說明、議論與論證', summary: '檢視論點、論據與論證邏輯，辨識舉例、對比與因果推論。', tags: ['論點論據', '說明方法'] },
    { id: 'CHI-011', subject: 'chinese', subjectLabel: '國文', grade: '9', code: '國 11', title: '實用閱讀、圖表與媒體識讀', summary: '整合非連續文本圖表、公告資訊與媒體立場查證能力。', tags: ['非連續文本', '媒體識讀'] },
    { id: 'CHI-012', subject: 'chinese', subjectLabel: '國文', grade: '9', code: '國 12', title: '寫作構思、修訂與表達', summary: '從審題立意、選材鋪排到段落潤飾的完整寫作實戰。', tags: ['審題立意', '修訂潤飾'] },

    // 英文 (10)
    { id: 'ENG-001', subject: 'english', subjectLabel: '英文', grade: '7', code: '英 01', title: '字母、拼讀與發音', summary: '建立自然發音規則、母音子音辨識與基本拼讀架構。', tags: ['Phonics', '發音拼讀'] },
    { id: 'ENG-002', subject: 'english', subjectLabel: '英文', grade: '7', code: '英 02', title: '核心詞彙、搭配詞與語境', summary: '透過高頻搭配詞與語境線索高效記憶國中核心 1200 字。', tags: ['搭配詞', '語境猜義'] },
    { id: 'ENG-003', subject: 'english', subjectLabel: '英文', grade: '7', code: '英 03', title: '句型、語序與基本文法', summary: '熟悉五大基本句型、詞性位置與主詞動詞一致性。', tags: ['基本句型', '主詞一致'] },
    { id: 'ENG-004', subject: 'english', subjectLabel: '英文', grade: '8', code: '英 04', title: '時態、時間線與動詞形式', summary: '用時間軸視覺化現在、過去、未來與完成式的語意差別。', tags: ['時態時間軸', '動詞變化'] },
    { id: 'ENG-005', subject: 'english', subjectLabel: '英文', grade: '8', code: '英 05', title: '疑問、否定、比較與情態', summary: '活用助動詞問答、比較級最高級與情態助動詞語氣。', tags: ['比較級', '情態助動詞'] },
    { id: 'ENG-006', subject: 'english', subjectLabel: '英文', grade: '8', code: '英 06', title: '聽力抓重點與推論', summary: '辨識關鍵字、轉折語氣與對話情境中的隱含意義。', tags: ['聽力策略', '情境推論'] },
    { id: 'ENG-007', subject: 'english', subjectLabel: '英文', grade: '8', code: '英 07', title: '口說、重音與情境對話', summary: '掌握句重音、語調升降與日常情境功能性對話表達。', tags: ['重音語調', '情境會話'] },
    { id: 'ENG-008', subject: 'english', subjectLabel: '英文', grade: '9', code: '英 08', title: '短文閱讀、資訊檢索與推論', summary: '快速略讀抓主旨、掃讀定位細節並完成會考閱讀推論。', tags: ['略讀掃讀', '閱讀理解'] },
    { id: 'ENG-009', subject: 'english', subjectLabel: '英文', grade: '9', code: '英 09', title: '圖表、公告、信件與實用英語', summary: '判讀時刻表、海報公告、電子郵件與跨文化實用訊息。', tags: ['圖表判讀', '實用英文'] },
    { id: 'ENG-010', subject: 'english', subjectLabel: '英文', grade: '9', code: '英 10', title: '寫句、短文及修訂', summary: '運用連接詞串聯段落，檢查時態拼字完成清晰英文短文。', tags: ['句子合併', '短文修訂'] },

    // 科技 (5)
    { id: 'TEC-001', subject: 'tech', subjectLabel: '科技', grade: '7', code: '科 01', title: '資訊科技與演算法', summary: '理解問題拆解、流程圖、排序搜尋與演算思維核心。', tags: ['運算思維', '演算法'] },
    { id: 'TEC-002', subject: 'tech', subjectLabel: '科技', grade: '8', code: '科 02', title: '程式設計與資料結構', summary: '認識變數、迴圈、條件分支、陣列與模組化程式設計。', tags: ['程式邏輯', '資料結構'] },
    { id: 'TEC-003', subject: 'tech', subjectLabel: '科技', grade: '8', code: '科 03', title: '網路安全與數位公民', summary: '建立帳號防護、加密觀念、著作權與數位足跡素養。', tags: ['資訊安全', '數位公民'] },
    { id: 'TEC-004', subject: 'tech', subjectLabel: '科技', grade: '9', code: '科 04', title: '生活科技與設計製作', summary: '從需求定義、草圖建模、材料加工到原型測試的工程流程。', tags: ['設計流程', '原型實作'] },
    { id: 'TEC-005', subject: 'tech', subjectLabel: '科技', grade: '9', code: '科 05', title: '能源、機構與工程設計', summary: '探索齒輪連桿傳動機構、再生能源轉換與結構受力分析。', tags: ['機構傳動', '能源工程'] },

    // 藝術 (4)
    { id: 'ART-001', subject: 'art', subjectLabel: '藝術', grade: '7', code: '藝 01', title: '視覺藝術與色彩', summary: '探索色相明度彩度、構圖比例與立體造型光影表現。', tags: ['色彩學', '構圖光影'] },
    { id: 'ART-002', subject: 'art', subjectLabel: '藝術', grade: '7', code: '藝 02', title: '音樂節奏與聽覺', summary: '理解節拍律動、音階和聲、樂器音色與曲式結構。', tags: ['節奏律動', '音色曲式'] },
    { id: 'ART-003', subject: 'art', subjectLabel: '藝術', grade: '8', code: '藝 03', title: '表演藝術與舞臺', summary: '認識舞臺空間調度、燈光音效設計與戲劇肢體表現。', tags: ['舞臺設計', '戲劇表現'] },
    { id: 'ART-004', subject: 'art', subjectLabel: '藝術', grade: '9', code: '藝 04', title: '美感、文化與創作', summary: '連結在地文化美學、當代設計語彙與跨領域藝術創作。', tags: ['文化美學', '創意實踐'] },

    // 健康與體育 (4)
    { id: 'HPE-001', subject: 'hpe', subjectLabel: '健康與體育', grade: '7', code: '健 01', title: '身體系統與運動安全', summary: '認識骨骼肌肉協調、暖身伸展原則與運動傷害急救處理。', tags: ['運動安全', '傷害防護'] },
    { id: 'HPE-002', subject: 'hpe', subjectLabel: '健康與體育', grade: '8', code: '健 02', title: '體適能與運動技能', summary: '掌握心肺耐力、肌力柔軟度訓練與球類動作力學要領。', tags: ['體適能', '運動力學'] },
    { id: 'HPE-003', subject: 'hpe', subjectLabel: '健康與體育', grade: '8', code: '健 03', title: '營養、疾病預防與健康生活', summary: '運用六大類食物均衡飲食、食品標示判讀與傳染病預防。', tags: ['均衡營養', '疾病預防'] },
    { id: 'HPE-004', subject: 'hpe', subjectLabel: '健康與體育', grade: '9', code: '健 04', title: '心理健康與人際關係', summary: '培養情緒覺察、壓力調適、同理溝通與友善界線建立。', tags: ['情緒管理', '人際溝通'] },

    // 綜合活動 (4)
    { id: 'INT-001', subject: 'integrated', subjectLabel: '綜合活動', grade: '7', code: '綜 01', title: '自主學習與專題探究', summary: '學習目標拆解、時間規劃、筆記整理與專題探究發表。', tags: ['自主學習', '專題探究'] },
    { id: 'INT-002', subject: 'integrated', subjectLabel: '綜合活動', grade: '8', code: '綜 02', title: '生活管理與生涯探索', summary: '結合興趣能力盤點、資源規劃與升學進路探索。', tags: ['生涯探索', '生活管理'] },
    { id: 'INT-003', subject: 'integrated', subjectLabel: '綜合活動', grade: '8', code: '綜 03', title: '團隊合作、服務與戶外教育', summary: '透過分工協作、戶外風險評估與社區服務培養領導力。', tags: ['團隊協作', '戶外探索'] },
    { id: 'INT-004', subject: 'integrated', subjectLabel: '綜合活動', grade: '9', code: '綜 04', title: '環境永續與生活實踐', summary: '從碳足跡、循環經濟到校園減塑行動落實永續發展目標。', tags: ['永續發展', '綠色行動'] }
  ];

  global.JuniorUnits = global.JuniorUnits || {};

  EXTENDED_UNITS.forEach(function (spec) {
    global.JuniorUnits[spec.id] = {
      mount: function (containerEl) {
        var cleanupViewer = null;
        containerEl.innerHTML =
          '<div class="unit-shell" style="max-width:1080px;margin:0 auto;">' +
            '<div class="unit-header-card" style="background:#fcfbf7;border:1px solid #d4cbb8;border-radius:10px;padding:18px 20px;margin-bottom:16px;">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;">' +
                '<div>' +
                  '<div class="world-hud-kicker">' + spec.subjectLabel + '・' + spec.code + '・' + spec.id + '</div>' +
                  '<h2 style="margin:6px 0 6px;font-family:\'Noto Serif TC\',serif;">' + spec.title + '</h2>' +
                  '<p style="margin:0;color:#49525c;font-size:0.94rem;">' + spec.summary + '</p>' +
                '</div>' +
                '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                  '<button type="button" class="btn-light" id="ext-btn-complete">✔ 標記完成本單元 (+35 XP)</button>' +
                  '<button type="button" class="btn-secondary" id="ext-btn-gallery">🏛 前往 145 模型館</button>' +
                '</div>' +
              '</div>' +
              '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">' +
                spec.tags.map(function (t) {
                  return '<span class="badge-status status-ready">#' + t + '</span>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div style="background:#fcfbf7;border:1px solid #d4cbb8;border-radius:10px;padding:16px 18px;">' +
              '<div style="margin-bottom:10px;"><strong>🧊 Three.js 3D 立體教學模型（' + spec.id + '）</strong></div>' +
              '<div id="ext-glb-host"></div>' +
            '</div>' +
          '</div>';

        var host = containerEl.querySelector('#ext-glb-host');
        if (global.JuniorGLBViewer && typeof global.JuniorGLBViewer.mountUnitModels === 'function') {
          cleanupViewer = global.JuniorGLBViewer.mountUnitModels(spec.id, host);
        } else if (global.JuniorLab3D && typeof global.JuniorLab3D.mount === 'function') {
          cleanupViewer = global.JuniorLab3D.mount(spec.id, host);
        }

        if (global.JuniorStore) {
          global.JuniorStore.touchInteraction(spec.id);
        }

        var btnComplete = containerEl.querySelector('#ext-btn-complete');
        if (btnComplete) {
          btnComplete.addEventListener('click', function () {
            if (global.JuniorStore) {
              global.JuniorStore.completeStage(spec.id, 'EXPLORE', 35);
              global.JuniorStore.completeStage(spec.id, 'CHALLENGE', 50);
            }
            if (global.JuniorSolverUI && global.JuniorSolverUI.showToast) {
              global.JuniorSolverUI.showToast('✔ 已記錄完成「' + spec.title + '」3D 模型探索！');
            }
            btnComplete.textContent = '🏆 已完成探索';
            btnComplete.disabled = true;
          });
        }

        var btnGallery = containerEl.querySelector('#ext-btn-gallery');
        if (btnGallery) {
          btnGallery.addEventListener('click', function () {
            if (global.JuniorApp && typeof global.JuniorApp.showGallery === 'function') {
              global.JuniorApp.showGallery();
            }
          });
        }

        return function unmount() {
          if (typeof cleanupViewer === 'function') {
            cleanupViewer();
            cleanupViewer = null;
          }
        };
      }
    };
  });

  // 同步將 39 個延伸單元註冊進 JuniorCatalog.UNITS（避免重複）
  if (global.JuniorCatalog && Array.isArray(global.JuniorCatalog.UNITS)) {
    var existing = new Set(global.JuniorCatalog.UNITS.map(function (u) { return u.id; }));
    EXTENDED_UNITS.forEach(function (spec) {
      if (!existing.has(spec.id)) {
        global.JuniorCatalog.UNITS.push({
          id: spec.id,
          subject: spec.subject,
          subjectLabel: spec.subjectLabel,
          grade: spec.grade,
          code: spec.code,
          title: spec.title,
          summary: spec.summary,
          tags: spec.tags,
          implemented: true,
          phase: '3D GLB'
        });
      }
    });
  }
})(window);
