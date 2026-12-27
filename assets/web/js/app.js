// التطبيق الرئيسي لصانع الأسئلة الامتحانية (ExamMaker Mobile v9)
(function () {
  const state = {
    view: 'history', // history | editor | preview | settings
    editorTab: 'header', // header | questions
    exams: [],
    settings: {},
    currentExamId: null,
    filterSubject: 'الكل',
    searchQuery: '',
    sortDesc: true,
    zoomMode: 'fit', // fit | number (0.35 .. 1.4)
    previewScope: 'current', // current | all
    editingQuestionId: null,
    editingSectionId: null,
    secResetNumbering: false,
    modalQuestionImage: '',
    modalBlocks: [],
    modalDynItems: [],
    activeSymbolCat: 'math',
    activeEqMain: 'build',
    activeEqTab: 'math',
    activeEqIraqCat: 'math',
    activeEqBuilder: 'fraction',
    eqPowMode: 'sup',
    eqCalcMode: 'int',
    eqSpecMode: 'log',
    eqMatMode: 'matrix',
    eqMatSize: '2x2',
    eqSysMode: 'eq',
    eqSysRows: 2,
    eqChemMode: 'arrow',
    eqTokens: [],
    eqHistory: [],
    eqActiveSlotInput: null,
    eqTarget: { mode: 'cursor', blockIdx: null, blockType: 'equation', targetEl: null, onSave: null }, // cursor | newBlock | editBlock | subEq
    geoTarget: { blockIdx: null }, // null => add new geometry block, number => edit existing block
    geoScene: null,
    geoDragging: null,
    pendingImageBlockIdx: null,
    lastFocusedInput: null,
    sigMode: 'draw',
    sigInkColor: '#111827'
  };

  const paperColors = [
    { name: 'أسود رسمي', hex: '#111827' },
    { name: 'أزرق نيلي', hex: '#1E3A8A' },
    { name: 'أخضر داكن', hex: '#065F46' },
    { name: 'بنفسجي', hex: '#4C1D95' },
    { name: 'عنابي', hex: '#881337' },
    { name: 'بني كلاسيكي', hex: '#78350F' }
  ];

  const blockLabels = {
    equation: '∑ معادلة رياضية',
    points: '1.2 نقاط مرقمة',
    branches: 'أ.ب فروع',
    definitions: '↔ تعاريف (نقاط أفقية)',
    table: '⊞ جدول بيانات',
    lines: '≡ أسطر إجابة',
    geometry: '📐 رسم هندسي',
    chemistry: '⚗ معادلة كيميائية',
    mcq: '☑ اختيارات متعددة',
    passage: '📄 قطعة خارجية',
    poetry: '✒ أبيات شعرية',
    quran: '﴿﴾ آية قرآنية / حديث',
    image: '🖼 صورة توضيحية',
    matching: '⇄ مطابقة / توصيل'
  };

  const $ = (id) => document.getElementById(id);
  const esc = (s) => window.ExamSymbols.escapeHtml(s);

  // ==================== محرك التوقيع وتنظيف الخلفية والرسم (v8) ====================
  const SignatureEngine = {
    trimCanvas(canvas) {
      const ctx = canvas.getContext('2d');
      const w = canvas.width;
      const h = canvas.height;
      const d = ctx.getImageData(0, 0, w, h).data;
      let minX = w, minY = h, maxX = 0, maxY = 0, hasInk = false;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const alpha = d[(y * w + x) * 4 + 3];
          if (alpha > 15) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
            hasInk = true;
          }
        }
      }
      if (!hasInk || maxX <= minX || maxY <= minY) return null;
      const pad = 10;
      const cx = Math.max(0, minX - pad);
      const cy = Math.max(0, minY - pad);
      const cw = Math.min(w - cx, maxX - minX + pad * 2);
      const ch = Math.min(h - cy, maxY - minY + pad * 2);
      const out = document.createElement('canvas');
      out.width = cw;
      out.height = ch;
      out.getContext('2d').drawImage(canvas, cx, cy, cw, ch, 0, 0, cw, ch);
      return out.toDataURL('image/png');
    },

    cleanWhiteBackground(dataUrl, callback) {
      const img = new Image();
      img.onload = () => {
        const maxW = 640;
        const scale = img.width > maxW ? maxW / img.width : 1;
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);

        const imgData = ctx.getImageData(0, 0, w, h);
        const d = imgData.data;

        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2];
          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC - minC;

          // إزالة الخلفية البيضاء والظل الرمادي للورق مع الإبقاء على حبر التوقيع
          if (luma > 205 && sat < 36) {
            d[i + 3] = 0;
          } else if (luma > 165 && sat < 32) {
            const alpha = Math.round(((205 - luma) / 40) * 255);
            d[i + 3] = Math.min(d[i + 3], Math.max(0, alpha));
          }
        }
        ctx.putImageData(imgData, 0, 0);
        const trimmed = this.trimCanvas(canvas);
        callback(trimmed || canvas.toDataURL('image/png'));
      };
      img.src = dataUrl;
    },

    generateFromName(name, style = 'ruqaa', inkColor = '#1E3A8A') {
      const cleanName = (name || 'توقيع').trim();
      const canvas = document.createElement('canvas');
      canvas.width = 500;
      canvas.height = 170;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const fontMap = {
        ruqaa: "700 44px 'Aref Ruqaa', 'Amiri', serif",
        amiri: "italic 700 42px 'Amiri', serif",
        script: "400 54px 'Great Vibes', cursive"
      };
      ctx.font = fontMap[style] || fontMap.ruqaa;
      ctx.fillStyle = inkColor;
      ctx.strokeStyle = inkColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.save();
      ctx.translate(250, 76);
      ctx.rotate(-0.045);
      ctx.fillText(cleanName, 0, 0);

      const textW = Math.min(350, Math.max(120, ctx.measureText(cleanName).width * 0.85));
      ctx.lineWidth = 2.3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-textW / 2, 34);
      ctx.quadraticCurveTo(0, 22, textW / 2, 31);
      ctx.stroke();
      ctx.restore();

      return this.trimCanvas(canvas) || canvas.toDataURL('image/png');
    },

    bindPad(canvas, getColor) {
      if (!canvas || canvas._padBound) return;
      canvas._padBound = true;
      canvas._undoStack = [];
      const ctx = canvas.getContext('2d');
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3.2;
      let drawing = false;
      let lastPt = null;
      let midPt = null;

      const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        const pt = e.touches ? e.touches[0] : e;
        return {
          x: (pt.clientX - rect.left) * (canvas.width / rect.width),
          y: (pt.clientY - rect.top) * (canvas.height / rect.height)
        };
      };

      const start = (e) => {
        e.preventDefault();
        try {
          if (canvas._undoStack.length >= 25) canvas._undoStack.shift();
          canvas._undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
        } catch (_e) {}
        drawing = true;
        const p = getPos(e);
        lastPt = p;
        midPt = p;
        ctx.strokeStyle = getColor();
        ctx.fillStyle = getColor();
        ctx.beginPath();
        ctx.arc(p.x, p.y, ctx.lineWidth * 0.45, 0, Math.PI * 2);
        ctx.fill();
      };
      const move = (e) => {
        if (!drawing) return;
        e.preventDefault();
        const p = getPos(e);
        const newMid = { x: (lastPt.x + p.x) / 2, y: (lastPt.y + p.y) / 2 };
        ctx.beginPath();
        ctx.moveTo(midPt.x, midPt.y);
        ctx.quadraticCurveTo(lastPt.x, lastPt.y, newMid.x, newMid.y);
        ctx.stroke();
        lastPt = p;
        midPt = newMid;
      };
      const end = () => {
        if (!drawing) return;
        drawing = false;
        if (lastPt && midPt) {
          ctx.beginPath();
          ctx.moveTo(midPt.x, midPt.y);
          ctx.lineTo(lastPt.x, lastPt.y);
          ctx.stroke();
        }
        lastPt = null;
        midPt = null;
      };

      canvas.addEventListener('mousedown', start);
      canvas.addEventListener('mousemove', move);
      window.addEventListener('mouseup', end);
      canvas.addEventListener('touchstart', start, { passive: false });
      canvas.addEventListener('touchmove', move, { passive: false });
      canvas.addEventListener('touchend', end);
    },

    undoPad(canvas) {
      if (!canvas || !canvas._undoStack || !canvas._undoStack.length) return false;
      const snap = canvas._undoStack.pop();
      canvas.getContext('2d').putImageData(snap, 0, 0);
      return true;
    }
  };

  function uid(prefix = 'id') {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.add('hidden'), 2400);
  }

  function showConfirm(msg, onConfirm) {
    const modal = $('confirmModal');
    if (!modal) {
      if (window.confirm(msg)) onConfirm();
      return;
    }
    $('confirmMessage').textContent = msg;
    modal.classList.remove('hidden');
    const close = () => modal.classList.add('hidden');
    $('btnConfirmCancel').onclick = close;
    $('btnConfirmOk').onclick = () => {
      close();
      onConfirm();
    };
  }

  function insertAtCursor(target, text) {
    if (!target) return;
    const start = typeof target.selectionStart === 'number' ? target.selectionStart : target.value.length;
    const end = typeof target.selectionEnd === 'number' ? target.selectionEnd : target.value.length;
    target.value = target.value.slice(0, start) + text + target.value.slice(end);
    target.focus();
    const pos = start + text.length;
    if (typeof target.setSelectionRange === 'function') {
      target.setSelectionRange(pos, pos);
    }
    target.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function autoGrowTextarea(el) {
    if (!el) return;
    el.style.height = 'auto';
    const minH = el.classList.contains('cell-ta') ? 32 : 38;
    const h = el.scrollHeight || minH;
    el.style.height = `${Math.max(minH, h)}px`;
  }

  function refreshAutoGrowTextareas(root = document) {
    requestAnimationFrame(() => {
      root.querySelectorAll('textarea.auto-grow-ta').forEach(autoGrowTextarea);
    });
  }

  function itemToObj(it) {
    if (it && typeof it === 'object') {
      return {
        label: String(it.label || ''),
        text: String(it.text || ''),
        afterText: String(it.afterText || ''),
        marks: String(it.marks || ''),
        subLayout: it.subLayout || 'cols-2',
        subOptions: Array.isArray(it.subOptions) ? it.subOptions.map((s) => String(s || '')) : [],
        subPointsLayout: it.subPointsLayout || 'vertical',
        subPoints: Array.isArray(it.subPoints) ? it.subPoints.map((s) => String(s || '')) : [],
        subPoetry: Array.isArray(it.subPoetry)
          ? it.subPoetry.map((l) => ({ sadr: String((l && l.sadr) || ''), ajuz: String((l && l.ajuz) || '') }))
          : [],
        subQuran: typeof it.subQuran === 'string' ? it.subQuran : null,
        subEquations: Array.isArray(it.subEquations) ? it.subEquations.map((s) => String(s || '')) : []
      };
    }
    return { label: '', text: String(it || ''), afterText: '', marks: '', subLayout: 'cols-2', subOptions: [], subPointsLayout: 'vertical', subPoints: [], subPoetry: [], subQuran: null, subEquations: [] };
  }

  function freezeBranchLabels(items, branchLetters) {
    (items || []).forEach((it, idx) => {
      if (it && typeof it === 'object' && (!it.label || !it.label.trim())) {
        it.label = String(branchLetters[idx] || (idx + 1));
      }
    });
  }

  function getNextBranchLabel(items, branchLetters) {
    if (!items || !items.length) return '';
    const hasExplicit = items.some((it) => it && it.label && it.label.trim());
    if (!hasExplicit) return '';
    const used = new Set(items.map((it) => (it && it.label ? it.label.trim() : '')).filter(Boolean));
    const lastLbl = (items[items.length - 1].label || '').trim();
    const lastIdx = branchLetters.indexOf(lastLbl);
    if (lastIdx >= 0) {
      for (let k = lastIdx + 1; k < branchLetters.length; k++) {
        if (!used.has(branchLetters[k])) return branchLetters[k];
      }
    }
    for (let k = 0; k < branchLetters.length; k++) {
      if (!used.has(branchLetters[k])) return branchLetters[k];
    }
    return String(items.length + 1);
  }

  function compactItemForSave(it) {
    const obj = itemToObj(it);
    const cleanLabel = obj.label.trim();
    const cleanText = obj.text.trim();
    const cleanAfterText = obj.afterText.trim();
    const cleanMarks = obj.marks.trim();
    const cleanSubs = obj.subOptions.map((s) => s.trim()).filter(Boolean);
    const cleanSubPoints = obj.subPoints.map((s) => s.trim()).filter(Boolean);
    const cleanPoetry = obj.subPoetry
      .map((l) => ({ sadr: String(l.sadr || '').trim(), ajuz: String(l.ajuz || '').trim() }))
      .filter((l) => l.sadr || l.ajuz);
    const cleanQuran = typeof obj.subQuran === 'string' ? obj.subQuran.trim() : '';
    const cleanSubEqs = obj.subEquations.map((s) => s.trim()).filter(Boolean);
    if (!cleanText && !cleanAfterText && !cleanSubPoints.length && !cleanSubs.length && !cleanPoetry.length && !cleanQuran && !cleanSubEqs.length) return null;
    if (!cleanLabel && !cleanAfterText && !cleanSubPoints.length && !cleanSubs.length && !cleanPoetry.length && !cleanQuran && !cleanSubEqs.length && !cleanMarks) return cleanText;
    const res = { text: cleanText };
    if (cleanLabel) res.label = cleanLabel;
    if (cleanAfterText) res.afterText = cleanAfterText;
    if (cleanMarks) res.marks = cleanMarks;
    if (cleanSubPoints.length) {
      res.subPointsLayout = obj.subPointsLayout || 'vertical';
      res.subPoints = cleanSubPoints;
    }
    if (cleanSubs.length) {
      res.subLayout = obj.subLayout || 'cols-2';
      res.subOptions = cleanSubs;
    }
    if (cleanPoetry.length) res.subPoetry = cleanPoetry;
    if (cleanQuran) res.subQuran = cleanQuran;
    if (cleanSubEqs.length) res.subEquations = cleanSubEqs;
    return res;
  }

  function createAutoGrowTa(value, placeholder, extraClass = '') {
    const ta = document.createElement('textarea');
    ta.className = `textarea auto-grow-ta${extraClass ? ' ' + extraClass : ''}`;
    ta.rows = 1;
    ta.setAttribute('enterkeyhint', 'enter');
    ta.placeholder = placeholder || '';
    ta.value = value || '';
    ta.onfocus = () => {
      state.lastFocusedInput = ta;
      autoGrowTextarea(ta);
    };
    return ta;
  }

  const FORMULA_SYNTAX_RE = /\[(frac|sqrt|nthroot|vec|bar|abs|log|comb|perm|iso|int|sum|lim|matrix|det|sys|arrow|rev):|\^\[|_\[/;

  function hasFormulaSyntax(text) {
    return !!(text && FORMULA_SYNTAX_RE.test(String(text)));
  }

  function createInlineEqPreview(initialText) {
    const strip = document.createElement('div');
    strip.className = 'sub-eq-preview-strip hidden';
    const curExam = getCurrentExam();
    strip.setAttribute('dir', (curExam && curExam.dir === 'ltr') ? 'ltr' : 'rtl');
    const update = (val) => {
      if (hasFormulaSyntax(val)) {
        strip.innerHTML = window.ExamSymbols.formatRichText(val);
        strip.classList.remove('hidden');
      } else {
        strip.innerHTML = '';
        strip.classList.add('hidden');
      }
    };
    update(initialText || '');
    return { el: strip, update };
  }

  function createInlineEqBtn(targetEl, titleTxt) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'q-ctrl-btn eq-inline-btn';
    btn.title = titleTxt || 'إدراج معادلة في النص';
    btn.setAttribute('aria-label', titleTxt || 'إدراج معادلة في النص');
    btn.textContent = '∑';
    btn.onclick = () => {
      state.lastFocusedInput = targetEl;
      openEquationModal({
        mode: 'cursor',
        targetEl,
        blockType: 'equation'
      });
    };
    return btn;
  }

  function buildEditableItemCard({
    label,
    editableLabel = false,
    itemObj,
    placeholder,
    allowSubOptions = true,
    extraTaClass = '',
    onChange,
    onDelete,
    onRerender
  }) {
    const card = document.createElement('div');
    card.className = 'dyn-item-card';

    const row = document.createElement('div');
    row.className = 'dyn-row';

    let lblEl;
    if (editableLabel) {
      lblEl = document.createElement('input');
      lblEl.type = 'text';
      lblEl.className = 'dyn-label-input';
      lblEl.value = label;
      lblEl.title = 'رمز الفرع (يمكنك تعديله يدوياً)';
      lblEl.setAttribute('aria-label', 'رمز الفرع');
      lblEl.oninput = () => {
        itemObj.label = lblEl.value.trim();
        if (onChange) onChange();
      };
    } else {
      lblEl = document.createElement('span');
      lblEl.className = 'dyn-label';
      lblEl.textContent = label;
    }

    const mainPreview = createInlineEqPreview(itemObj.text);
    const ta = createAutoGrowTa(itemObj.text, placeholder, extraTaClass);
    ta.oninput = () => {
      itemObj.text = ta.value;
      autoGrowTextarea(ta);
      mainPreview.update(ta.value);
      if (onChange) onChange();
    };

    const mainEqBtn = createInlineEqBtn(ta, 'إدراج معادلة داخل نص الفرع / النقطة');

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'q-ctrl-btn danger';
    delBtn.title = 'حذف';
    delBtn.textContent = '✕';
    delBtn.onclick = () => {
      if (onDelete) onDelete();
    };

    const marksInp = document.createElement('input');
    marksInp.type = 'text';
    marksInp.className = 'input item-marks-inp';
    marksInp.placeholder = 'درجة';
    marksInp.title = 'درجة هذا الفرع أو النقطة (اختياري)';
    marksInp.value = itemObj.marks || '';
    marksInp.oninput = () => {
      itemObj.marks = marksInp.value;
      if (onChange) onChange();
    };

    row.appendChild(lblEl);
    row.appendChild(ta);
    row.appendChild(mainEqBtn);
    row.appendChild(marksInp);
    row.appendChild(delBtn);
    card.appendChild(row);
    card.appendChild(mainPreview.el);

    if (allowSubOptions) {
      if (!Array.isArray(itemObj.subOptions)) itemObj.subOptions = [];
      if (!Array.isArray(itemObj.subPoints)) itemObj.subPoints = [];
      if (!Array.isArray(itemObj.subPoetry)) itemObj.subPoetry = [];
      if (!Array.isArray(itemObj.subEquations)) itemObj.subEquations = [];
      if (typeof itemObj.subQuran !== 'string') itemObj.subQuran = null;
      if (!itemObj.subLayout) itemObj.subLayout = 'cols-2';
      if (!itemObj.subPointsLayout) itemObj.subPointsLayout = 'vertical';

      const hasQuranBox = typeof itemObj.subQuran === 'string';
      const hasAfterBox = hasQuranBox || itemObj.subPoetry.length > 0 || !!itemObj.showAfterText || !!(itemObj.afterText && itemObj.afterText.trim());
      if (itemObj.subEquations.length === 0 || !hasQuranBox || itemObj.subPoetry.length === 0 || itemObj.subPoints.length === 0 || itemObj.subOptions.length === 0 || !hasAfterBox) {
        const toggleWrap = document.createElement('div');
        toggleWrap.className = 'sub-opt-toggle-wrap';

        if (itemObj.subEquations.length === 0) {
          const addSubEqBtn = document.createElement('button');
          addSubEqBtn.type = 'button';
          addSubEqBtn.className = 'sub-opt-toggle-btn sub-eq-toggle-btn';
          addSubEqBtn.textContent = '+ إضافة معادلة';
          addSubEqBtn.onclick = () => {
            itemObj.subEquations = [''];
            if (onChange) onChange();
            if (onRerender) onRerender();
          };
          toggleWrap.appendChild(addSubEqBtn);
        }

        if (!hasQuranBox) {
          const addQuranBtn = document.createElement('button');
          addQuranBtn.type = 'button';
          addQuranBtn.className = 'sub-opt-toggle-btn';
          addQuranBtn.textContent = '+ إضافة آية / حديث';
          addQuranBtn.onclick = () => {
            itemObj.subQuran = '';
            if (onChange) onChange();
            if (onRerender) onRerender();
          };
          toggleWrap.appendChild(addQuranBtn);
        }

        if (itemObj.subPoetry.length === 0) {
          const addPoetryBtn = document.createElement('button');
          addPoetryBtn.type = 'button';
          addPoetryBtn.className = 'sub-opt-toggle-btn';
          addPoetryBtn.textContent = '+ إضافة بيت شعري';
          addPoetryBtn.onclick = () => {
            itemObj.subPoetry = [{ sadr: '', ajuz: '' }];
            if (onChange) onChange();
            if (onRerender) onRerender();
          };
          toggleWrap.appendChild(addPoetryBtn);
        }

        if (itemObj.subPoints.length === 0) {
          const addPtsBtn = document.createElement('button');
          addPtsBtn.type = 'button';
          addPtsBtn.className = 'sub-opt-toggle-btn';
          addPtsBtn.textContent = '+ إضافة نقاط (1، 2...)';
          addPtsBtn.onclick = () => {
            itemObj.subPoints = ['', ''];
            if (onChange) onChange();
            if (onRerender) onRerender();
          };
          toggleWrap.appendChild(addPtsBtn);
        }

        if (itemObj.subOptions.length === 0) {
          const addSubBtn = document.createElement('button');
          addSubBtn.type = 'button';
          addSubBtn.className = 'sub-opt-toggle-btn';
          addSubBtn.textContent = '+ إضافة خيارات';
          addSubBtn.onclick = () => {
            itemObj.subOptions = ['', ''];
            if (onChange) onChange();
            if (onRerender) onRerender();
          };
          toggleWrap.appendChild(addSubBtn);
        }

        if (!hasAfterBox) {
          const addAfterBtn = document.createElement('button');
          addAfterBtn.type = 'button';
          addAfterBtn.className = 'sub-opt-toggle-btn';
          addAfterBtn.textContent = '+ نص أسفل الفرع';
          addAfterBtn.onclick = () => {
            itemObj.showAfterText = true;
            if (onChange) onChange();
            if (onRerender) onRerender();
          };
          toggleWrap.appendChild(addAfterBtn);
        }

        card.appendChild(toggleWrap);
      }

      if (itemObj.subEquations.length > 0) {
        const eqBox = document.createElement('div');
        eqBox.className = 'sub-opts-box sub-eq-box';

        const eqHead = document.createElement('div');
        eqHead.className = 'sub-opts-head';
        eqHead.innerHTML = `
          <span class="field-label" style="font-size:11.5px;">∑ معادلات داخل الفرع / النقطة:</span>
          <button type="button" class="q-ctrl-btn danger" data-eqact="clearSubEqs" title="إزالة جميع المعادلات">✕</button>
        `;
        eqHead.querySelector('[data-eqact="clearSubEqs"]').onclick = () => {
          itemObj.subEquations = [];
          if (onChange) onChange();
          if (onRerender) onRerender();
        };
        eqBox.appendChild(eqHead);

        const eqList = document.createElement('div');
        eqList.className = 'sub-opts-list';
        itemObj.subEquations.forEach((eqVal, eIdx) => {
          const eqItem = document.createElement('div');
          eqItem.className = 'sub-eq-item-card';

          const eqPrev = document.createElement('div');
          eqPrev.className = 'eq-preview-box sub-eq-preview-box';
          eqPrev.innerHTML = eqVal && eqVal.trim()
            ? window.ExamSymbols.formatRichText(eqVal)
            : '<span style="color:#9CA3AF;font-size:12px;">معادلة فارغة — اضغط «محرر بصري» أو اكتب الصيغة</span>';

          const eqRow = document.createElement('div');
          eqRow.className = 'q-block-inline-row';

          const eqInp = document.createElement('input');
          eqInp.type = 'text';
          eqInp.className = 'input';
          eqInp.dir = 'ltr';
          eqInp.style.flex = '1';
          eqInp.value = eqVal || '';
          eqInp.placeholder = 'اكتب صيغة المعادلة...';
          eqInp.onfocus = () => { state.lastFocusedInput = eqInp; };
          eqInp.oninput = () => {
            itemObj.subEquations[eIdx] = eqInp.value;
            eqPrev.innerHTML = eqInp.value.trim()
              ? window.ExamSymbols.formatRichText(eqInp.value)
              : '<span style="color:#9CA3AF;font-size:12px;">معادلة فارغة — اضغط «محرر بصري» أو اكتب الصيغة</span>';
            if (onChange) onChange();
          };

          const eqEditBtn = document.createElement('button');
          eqEditBtn.type = 'button';
          eqEditBtn.className = 'btn-outline-sm';
          eqEditBtn.textContent = 'محرر بصري';
          eqEditBtn.onclick = () => {
            openEquationModal({
              mode: 'subEq',
              blockType: 'equation',
              initialText: itemObj.subEquations[eIdx] || '',
              subEqActionLabel: 'حفظ المعادلة في الفرع',
              onSave: (newEq) => {
                itemObj.subEquations[eIdx] = newEq;
                if (onChange) onChange();
                if (onRerender) onRerender();
              }
            });
          };

          const eqDel = document.createElement('button');
          eqDel.type = 'button';
          eqDel.className = 'q-ctrl-btn danger';
          eqDel.title = 'حذف المعادلة';
          eqDel.textContent = '✕';
          eqDel.onclick = () => {
            itemObj.subEquations.splice(eIdx, 1);
            if (onChange) onChange();
            if (onRerender) onRerender();
          };

          eqRow.appendChild(eqInp);
          eqRow.appendChild(eqEditBtn);
          eqRow.appendChild(eqDel);
          eqItem.appendChild(eqPrev);
          eqItem.appendChild(eqRow);
          eqList.appendChild(eqItem);
        });
        eqBox.appendChild(eqList);

        const addMoreEqBtn = document.createElement('button');
        addMoreEqBtn.type = 'button';
        addMoreEqBtn.className = 'btn-outline-sm';
        addMoreEqBtn.style.alignSelf = 'flex-start';
        addMoreEqBtn.textContent = '+ إضافة معادلة أخرى';
        addMoreEqBtn.onclick = () => {
          itemObj.subEquations.push('');
          if (onChange) onChange();
          if (onRerender) onRerender();
        };
        eqBox.appendChild(addMoreEqBtn);

        card.appendChild(eqBox);
      }

      if (hasQuranBox) {
        const qBox = document.createElement('div');
        qBox.className = 'sub-opts-box';

        const qHead = document.createElement('div');
        qHead.className = 'sub-opts-head';
        qHead.innerHTML = `
          <div class="sub-opts-pills">
            <span class="field-label" style="font-size:11.5px;">﴿﴾ آية قرآنية / حديث شريف:</span>
            <button type="button" class="mini-pill" data-qwrap="quran" title="إحاطة النص بقوسَي الآية">﴿ ﴾</button>
            <button type="button" class="mini-pill" data-qwrap="hadith" title="إحاطة النص بعلامتَي تنصيص الحديث">« »</button>
          </div>
          <button type="button" class="q-ctrl-btn danger" data-qact-sub="clearQuran" title="إزالة الآية / الحديث">✕</button>
        `;
        qHead.querySelector('[data-qact-sub="clearQuran"]').onclick = () => {
          itemObj.subQuran = null;
          if (onChange) onChange();
          if (onRerender) onRerender();
        };
        qBox.appendChild(qHead);

        const qTa = createAutoGrowTa(itemObj.subQuran || '', 'اكتب الآية القرآنية أو الحديث الشريف هنا...', 'sub-opt-ta');
        qTa.oninput = () => {
          itemObj.subQuran = qTa.value;
          autoGrowTextarea(qTa);
          if (onChange) onChange();
        };
        qHead.querySelectorAll('[data-qwrap]').forEach((wb) => {
          wb.onclick = () => {
            const cur = qTa.value.trim();
            const isQ = wb.dataset.qwrap === 'quran';
            const openC = isQ ? '﴿ ' : '« ';
            const closeC = isQ ? ' ﴾' : ' »';
            qTa.value = cur ? `${openC}${cur.replace(/^[﴿«\s]+|[﴾»\s]+$/g, '')}${closeC}` : `${openC}${closeC}`;
            itemObj.subQuran = qTa.value;
            autoGrowTextarea(qTa);
            qTa.focus();
            if (onChange) onChange();
          };
        });
        qBox.appendChild(qTa);
        card.appendChild(qBox);
      }

      if (itemObj.subPoetry.length > 0) {
        const pBox = document.createElement('div');
        pBox.className = 'sub-opts-box';

        const pHead = document.createElement('div');
        pHead.className = 'sub-opts-head';
        pHead.innerHTML = `
          <span class="field-label" style="font-size:11.5px;">📜 بيت شعري (صدر / عجز):</span>
          <button type="button" class="q-ctrl-btn danger" data-pact="clearPoetry" title="إزالة الأبيات الشعرية">✕</button>
        `;
        pHead.querySelector('[data-pact="clearPoetry"]').onclick = () => {
          itemObj.subPoetry = [];
          if (onChange) onChange();
          if (onRerender) onRerender();
        };
        pBox.appendChild(pHead);

        const pList = document.createElement('div');
        pList.className = 'sub-opts-list';
        itemObj.subPoetry.forEach((ln, lIdx) => {
          const pRow = document.createElement('div');
          pRow.className = 'poetry-row';

          const taSadr = createAutoGrowTa(ln.sadr || '', 'صدر البيت', 'sub-opt-ta');
          const taAjuz = createAutoGrowTa(ln.ajuz || '', 'عجز البيت', 'sub-opt-ta');
          taSadr.oninput = () => {
            ln.sadr = taSadr.value;
            autoGrowTextarea(taSadr);
            if (onChange) onChange();
          };
          taAjuz.oninput = () => {
            ln.ajuz = taAjuz.value;
            autoGrowTextarea(taAjuz);
            if (onChange) onChange();
          };

          const pDel = document.createElement('button');
          pDel.type = 'button';
          pDel.className = 'q-ctrl-btn danger';
          pDel.textContent = '✕';
          pDel.onclick = () => {
            itemObj.subPoetry.splice(lIdx, 1);
            if (onChange) onChange();
            if (onRerender) onRerender();
          };

          pRow.appendChild(taSadr);
          pRow.appendChild(taAjuz);
          pRow.appendChild(pDel);
          pList.appendChild(pRow);
        });
        pBox.appendChild(pList);

        const addVerseBtn = document.createElement('button');
        addVerseBtn.type = 'button';
        addVerseBtn.className = 'btn-outline-sm';
        addVerseBtn.style.alignSelf = 'flex-start';
        addVerseBtn.textContent = '+ إضافة بيت آخر';
        addVerseBtn.onclick = () => {
          itemObj.subPoetry.push({ sadr: '', ajuz: '' });
          if (onChange) onChange();
          if (onRerender) onRerender();
        };
        pBox.appendChild(addVerseBtn);

        card.appendChild(pBox);
      }

      if (hasAfterBox) {
        const afterBox = document.createElement('div');
        afterBox.className = 'sub-opts-box after-text-box';

        const afterHead = document.createElement('div');
        afterHead.className = 'sub-opts-head';
        afterHead.innerHTML = `
          <span class="field-label" style="font-size:11.5px;">📝 نص أسفل الأبيات / الآية (اختياري):</span>
          ${(!hasQuranBox && itemObj.subPoetry.length === 0) ? '<button type="button" class="q-ctrl-btn danger" data-aact="clearAfter" title="إزالة">✕</button>' : ''}
        `;
        const clrAfterBtn = afterHead.querySelector('[data-aact="clearAfter"]');
        if (clrAfterBtn) {
          clrAfterBtn.onclick = () => {
            itemObj.afterText = '';
            itemObj.showAfterText = false;
            if (onChange) onChange();
            if (onRerender) onRerender();
          };
        }
        afterBox.appendChild(afterHead);

        const afterPreview = createInlineEqPreview(itemObj.afterText || '');
        const afterRow = document.createElement('div');
        afterRow.className = 'dyn-row sub-opt-row';
        const afterTa = createAutoGrowTa(
          itemObj.afterText || '',
          'مثال: انطلق من قول الشاعر، واكتب بأسلوبك... أو أعرب ما تحته خط...',
          'sub-opt-ta'
        );
        afterTa.oninput = () => {
          itemObj.afterText = afterTa.value;
          autoGrowTextarea(afterTa);
          afterPreview.update(afterTa.value);
          if (onChange) onChange();
        };
        afterRow.appendChild(afterTa);
        afterRow.appendChild(createInlineEqBtn(afterTa, 'إدراج معادلة في نص أسفل الفرع'));
        afterBox.appendChild(afterRow);
        afterBox.appendChild(afterPreview.el);
        card.appendChild(afterBox);
      }

      if (itemObj.subPoints.length > 0) {
        const spBox = document.createElement('div');
        spBox.className = 'sub-opts-box';

        const spHead = document.createElement('div');
        spHead.className = 'sub-opts-head';
        spHead.innerHTML = `
          <div class="sub-opts-pills">
            <span class="field-label" style="font-size:11.5px;">🔢 نقاط داخل الفرع:</span>
            <button type="button" class="mini-pill ${itemObj.subPointsLayout === 'vertical' ? 'active' : ''}" data-splay="vertical">عمودي (1، 2)</button>
            <button type="button" class="mini-pill ${itemObj.subPointsLayout === 'horizontal' ? 'active' : ''}" data-splay="horizontal">أفقي (سطر واحد)</button>
            <button type="button" class="mini-pill ${itemObj.subPointsLayout === 'cols-2' ? 'active' : ''}" data-splay="cols-2">عمودان</button>
            <button type="button" class="mini-pill ${itemObj.subPointsLayout === 'cols-3' ? 'active' : ''}" data-splay="cols-3">3 أعمدة</button>
          </div>
          <button type="button" class="q-ctrl-btn danger" data-spact="clearSubPts" title="إزالة جميع النقاط">✕</button>
        `;
        spHead.querySelectorAll('[data-splay]').forEach((pb) => {
          pb.onclick = () => {
            itemObj.subPointsLayout = pb.dataset.splay;
            if (onChange) onChange();
            if (onRerender) onRerender();
          };
        });
        spHead.querySelector('[data-spact="clearSubPts"]').onclick = () => {
          itemObj.subPoints = [];
          if (onChange) onChange();
          if (onRerender) onRerender();
        };
        spBox.appendChild(spHead);

        const spList = document.createElement('div');
        spList.className = 'sub-opts-list';
        itemObj.subPoints.forEach((pVal, pIdx) => {
          const pRow = document.createElement('div');
          pRow.className = 'dyn-row sub-opt-row';

          const pLbl = document.createElement('span');
          pLbl.className = 'dyn-label';
          pLbl.textContent = `${pIdx + 1}-`;

          const pPreview = createInlineEqPreview(pVal);
          const pTa = createAutoGrowTa(
            pVal,
            itemObj.subPointsLayout === 'horizontal' ? 'اكتب المصطلح أو النقطة هنا...' : 'اكتب نص النقطة هنا...',
            'sub-opt-ta'
          );
          pTa.oninput = () => {
            itemObj.subPoints[pIdx] = pTa.value;
            autoGrowTextarea(pTa);
            pPreview.update(pTa.value);
            if (onChange) onChange();
          };

          const pDel = document.createElement('button');
          pDel.type = 'button';
          pDel.className = 'q-ctrl-btn danger';
          pDel.textContent = '✕';
          pDel.onclick = () => {
            itemObj.subPoints.splice(pIdx, 1);
            if (onChange) onChange();
            if (onRerender) onRerender();
          };

          pRow.appendChild(pLbl);
          pRow.appendChild(pTa);
          pRow.appendChild(createInlineEqBtn(pTa, 'إدراج معادلة داخل النقطة الفرعية'));
          pRow.appendChild(pDel);
          spList.appendChild(pRow);
          spList.appendChild(pPreview.el);
        });
        spBox.appendChild(spList);

        const addMorePtBtn = document.createElement('button');
        addMorePtBtn.type = 'button';
        addMorePtBtn.className = 'btn-outline-sm';
        addMorePtBtn.style.alignSelf = 'flex-start';
        addMorePtBtn.textContent = '+ إضافة نقطة أخرى';
        addMorePtBtn.onclick = () => {
          itemObj.subPoints.push('');
          if (onChange) onChange();
          if (onRerender) onRerender();
        };
        spBox.appendChild(addMorePtBtn);

        card.appendChild(spBox);
      }

      if (itemObj.subOptions.length > 0) {
        const subBox = document.createElement('div');
        subBox.className = 'sub-opts-box';

        const subHead = document.createElement('div');
        subHead.className = 'sub-opts-head';
        subHead.innerHTML = `
          <div class="sub-opts-pills">
            <span class="field-label" style="font-size:11.5px;">خيارات فرعية:</span>
            <button type="button" class="mini-pill ${itemObj.subLayout === 'cols-2' ? 'active' : ''}" data-slay="cols-2">عمودان (أ، ب)</button>
            <button type="button" class="mini-pill ${itemObj.subLayout === 'cols-3' ? 'active' : ''}" data-slay="cols-3">3 أعمدة</button>
            <button type="button" class="mini-pill ${itemObj.subLayout === 'cols-4' ? 'active' : ''}" data-slay="cols-4">4 أعمدة</button>
            <button type="button" class="mini-pill ${itemObj.subLayout === 'list' ? 'active' : ''}" data-slay="list">نقاط (1، 2)</button>
          </div>
          <button type="button" class="q-ctrl-btn danger" data-sact="clearSubs" title="إزالة جميع الخيارات الفرعية">✕</button>
        `;
        subHead.querySelectorAll('[data-slay]').forEach((pb) => {
          pb.onclick = () => {
            itemObj.subLayout = pb.dataset.slay;
            if (onChange) onChange();
            if (onRerender) onRerender();
          };
        });
        subHead.querySelector('[data-sact="clearSubs"]').onclick = () => {
          itemObj.subOptions = [];
          if (onChange) onChange();
          if (onRerender) onRerender();
        };
        subBox.appendChild(subHead);

        const subList = document.createElement('div');
        subList.className = 'sub-opts-list';
        const isLTR = (getCurrentExam() && getCurrentExam().dir === 'ltr');
        const branchLetters = isLTR
          ? window.ExamTemplates.englishBranchLetters
          : window.ExamTemplates.arabicBranchLetters;

        itemObj.subOptions.forEach((sVal, sIdx) => {
          const sRow = document.createElement('div');
          sRow.className = 'dyn-row sub-opt-row';

          const sLbl = document.createElement('span');
          sLbl.className = 'dyn-label';
          sLbl.textContent = itemObj.subLayout === 'list'
            ? `${sIdx + 1}-`
            : `${branchLetters[sIdx] || (sIdx + 1)})`;

          const sPreview = createInlineEqPreview(sVal);
          const sTa = createAutoGrowTa(sVal, 'اكتب الخيار هنا...', 'sub-opt-ta');
          sTa.oninput = () => {
            itemObj.subOptions[sIdx] = sTa.value;
            autoGrowTextarea(sTa);
            sPreview.update(sTa.value);
            if (onChange) onChange();
          };

          const sDel = document.createElement('button');
          sDel.type = 'button';
          sDel.className = 'q-ctrl-btn danger';
          sDel.textContent = '✕';
          sDel.onclick = () => {
            itemObj.subOptions.splice(sIdx, 1);
            if (onChange) onChange();
            if (onRerender) onRerender();
          };

          sRow.appendChild(sLbl);
          sRow.appendChild(sTa);
          sRow.appendChild(createInlineEqBtn(sTa, 'إدراج معادلة داخل الخيار الفرعي'));
          sRow.appendChild(sDel);
          subList.appendChild(sRow);
          subList.appendChild(sPreview.el);
        });
        subBox.appendChild(subList);

        const addMoreBtn = document.createElement('button');
        addMoreBtn.type = 'button';
        addMoreBtn.className = 'btn-outline-sm';
        addMoreBtn.style.alignSelf = 'flex-start';
        addMoreBtn.textContent = '+ إضافة خيار آخر';
        addMoreBtn.onclick = () => {
          itemObj.subOptions.push('');
          if (onChange) onChange();
          if (onRerender) onRerender();
        };
        subBox.appendChild(addMoreBtn);

        card.appendChild(subBox);
      }
    }

    return card;
  }

  function applyInlineTagToActiveInput(tag) {
    const isBold = tag === 'b';
    const prefix = isBold ? '[b:' : '[u:';
    const msgAddedSel = isBold ? 'تم تغميق النص المحدد' : 'تم وضع خط تحت الكلمة المحددة';
    const msgRemoved = isBold ? 'تمت إزالة التغميق' : 'تمت إزالة الخط من تحت الكلمة';
    const msgAddedWord = (w) => (isBold ? `تم تغميق: ${w}` : `تم وضع خط تحت: ${w}`);

    const target = state.lastFocusedInput && document.body.contains(state.lastFocusedInput)
      ? state.lastFocusedInput
      : $('qText');
    if (!target || typeof target.value !== 'string') return;

    const val = target.value;
    let start = typeof target.selectionStart === 'number' ? target.selectionStart : val.length;
    let end = typeof target.selectionEnd === 'number' ? target.selectionEnd : val.length;
    const tagWrapRe = new RegExp(`^\\[${tag}:(.+)\\]$`);
    const tagFindRe = new RegExp(`\\[${tag}:([^\\[\\]]+)\\]`, 'g');

    // 1. إذا كان هناك نص مظلّل
    if (start !== end) {
      const selected = val.slice(start, end);
      const trimmed = selected.trim();
      const leadSpaces = selected.slice(0, selected.indexOf(trimmed));
      const trailSpaces = selected.slice(selected.indexOf(trimmed) + trimmed.length);

      const wrappedMatch = trimmed.match(tagWrapRe);
      if (wrappedMatch) {
        const unwrapped = leadSpaces + wrappedMatch[1] + trailSpaces;
        target.value = val.slice(0, start) + unwrapped + val.slice(end);
        target.focus();
        target.setSelectionRange(start, start + unwrapped.length);
        target.dispatchEvent(new Event('input', { bubbles: true }));
        showToast(msgRemoved);
        return;
      }

      if (trimmed) {
        const wrapped = `${leadSpaces}${prefix}${trimmed}]${trailSpaces}`;
        target.value = val.slice(0, start) + wrapped + val.slice(end);
        target.focus();
        target.setSelectionRange(start + wrapped.length, start + wrapped.length);
        target.dispatchEvent(new Event('input', { bubbles: true }));
        showToast(msgAddedSel);
        return;
      }
    }

    // 2. التحقق إذا كان المؤشر داخل الوسم لإزالته عند الضغط مرة ثانية
    let m;
    while ((m = tagFindRe.exec(val)) !== null) {
      const tStart = m.index;
      const tEnd = m.index + m[0].length;
      if (start >= tStart && start <= tEnd) {
        target.value = val.slice(0, tStart) + m[1] + val.slice(tEnd);
        target.focus();
        target.setSelectionRange(tStart + m[1].length, tStart + m[1].length);
        target.dispatchEvent(new Event('input', { bubbles: true }));
        showToast(msgRemoved);
        return;
      }
    }

    // 3. إذا لم يُظلّل المستخدم نصاً: اكتشاف الكلمة عند المؤشر أو قبله مباشرة
    const isBoundary = (ch) => !ch || /[\s\[\](){}:؛،.؟!«»﴿﴾"']/.test(ch);
    let wStart = start;
    let wEnd = start;

    if (isBoundary(val[wStart]) && wStart > 0 && isBoundary(val[wStart - 1])) {
      while (wStart > 0 && isBoundary(val[wStart - 1])) {
        wStart--;
      }
      wEnd = wStart;
    }

    while (wStart > 0 && !isBoundary(val[wStart - 1])) {
      wStart--;
    }
    while (wEnd < val.length && !isBoundary(val[wEnd])) {
      wEnd++;
    }

    if (wStart < wEnd) {
      const word = val.slice(wStart, wEnd);
      const wrapped = `${prefix}${word}]`;
      target.value = val.slice(0, wStart) + wrapped + val.slice(wEnd);
      target.focus();
      target.setSelectionRange(wStart + wrapped.length, wStart + wrapped.length);
      target.dispatchEvent(new Event('input', { bubbles: true }));
      showToast(msgAddedWord(word));
      return;
    }

    // 4. إذا كان الحقل فارغاً: إدراج قالب وتحديد الكلمة للكتابة الفورية
    const placeholderWord = 'الكلمة';
    const template = `${prefix}${placeholderWord}]`;
    target.value = val.slice(0, start) + template + val.slice(end);
    target.focus();
    target.setSelectionRange(start + 3, start + 3 + placeholderWord.length);
    target.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function applyUnderlineToActiveInput() {
    applyInlineTagToActiveInput('u');
  }

  function applyBoldToActiveInput() {
    applyInlineTagToActiveInput('b');
  }

  function getCurrentExam() {
    let ex = state.exams.find((e) => e.id === state.currentExamId);
    if (!ex && state.exams.length) {
      ex = state.exams[0];
      state.currentExamId = ex.id;
    }
    return ex;
  }

  function persistExams() {
    const res = window.ExamStorage.saveExams(state.exams);
    if (res && res.ok === false) {
      showToast('تنبيه: مساحة التخزين ممتلئة — يفضّل تصدير نسخة احتياطية أو تقليل حجم الصور');
    }
    scheduleInlinePreview();
  }

  function compressImageDataUrl(dataUrl, callback, maxDim = 1200, quality = 0.85) {
    if (!dataUrl || typeof dataUrl !== 'string' || dataUrl.indexOf('data:image/svg') === 0) {
      callback(dataUrl);
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth || img.width || 0;
        const h = img.naturalHeight || img.height || 0;
        if (!w || !h) {
          callback(dataUrl);
          return;
        }
        const isPng = dataUrl.indexOf('data:image/png') === 0 || dataUrl.indexOf('data:image/webp') === 0;
        if (w <= maxDim && h <= maxDim && dataUrl.length < 350000) {
          callback(dataUrl);
          return;
        }
        const ratio = Math.min(1, maxDim / Math.max(w, h));
        const nw = Math.max(1, Math.round(w * ratio));
        const nh = Math.max(1, Math.round(h * ratio));
        const canvas = document.createElement('canvas');
        canvas.width = nw;
        canvas.height = nh;
        const ctx = canvas.getContext('2d');
        if (!isPng) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, nw, nh);
        }
        ctx.drawImage(img, 0, 0, nw, nh);
        const outUrl = isPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', quality);
        callback(outUrl && outUrl.length < dataUrl.length ? outUrl : dataUrl);
      } catch (_e) {
        callback(dataUrl);
      }
    };
    img.onerror = () => callback(dataUrl);
    img.src = dataUrl;
  }

  function applyTheme() {
    document.body.classList.toggle('dark-mode', !!state.settings.darkMode);
  }

  // ==================== التنقل بين الشاشات ====================
  function navigate(view) {
    state.view = view;
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    $(`view-${view}`).classList.add('active');

    document.querySelectorAll('.nav-item, .top-quick-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === view);
    });

    const titles = {
      history: 'صانع الأسئلة الامتحانية',
      editor: 'إنشاء / تعديل الامتحان',
      preview: 'معاينة ورقة A4',
      settings: 'الإعدادات والتخصيص'
    };
    $('topBarTitle').textContent = titles[view] || 'الأسئلة الامتحانية';
    $('btnBack').classList.toggle('hidden', view === 'history');

    if (view === 'history') renderHistory();
    if (view === 'editor') {
      if (!getCurrentExam()) createNewExam();
      renderEditor();
    }
    if (view === 'preview') {
      if (state.previewScope !== 'all' && !getCurrentExam()) createNewExam();
      renderPreview();
    }
    if (view === 'settings') renderSettings();
  }

  // ==================== إنشاء امتحان جديد ====================
  function createNewExam(subject = 'الرياضيات') {
    const today = new Date().toISOString().slice(0, 10);
    const isLTR = subject === 'اللغة الإنكليزية';
    const s = state.settings;
    const exam = {
      id: uid('exam'),
      docName: isLTR ? 'New English Exam' : `امتحان ${subject} جديد`,
      subject,
      dir: isLTR ? 'ltr' : 'rtl',
      basmala: isLTR ? 'In the Name of Allah' : 'بسم الله الرحمن الرحيم',
      ministry: isLTR ? 'Republic of Iraq - Ministry of Education' : s.defMinistry,
      school: s.defSchool,
      examTitle: isLTR ? 'Monthly Examination' : 'أسئلة الامتحان الشهري',
      grade: s.defGrade,
      term: '2026 - 2027',
      date: today.replace(/-/g, ' / '),
      time: isLTR ? '1.5 Hours' : 'ساعة ونصف',
      teacher: s.defTeacher,
      teacherSignature: s.defSignature || '',
      teacherSignatureWidth: Number(s.defSignatureWidth) || 110,
      showTeacherSignature: s.defShowSignature !== false,
      showPrincipal: !!s.defShowPrincipal,
      principalName: s.defPrincipal || '',
      principalSignature: s.defPrincipalSignature || '',
      principalSignatureWidth: Number(s.defPrincipalSignatureWidth) || 110,
      showStudentName: false,
      note: isLTR ? 'Note: Answer all questions.' : 'ملاحظة: أجب عن جميع الأسئلة',
      footer: isLTR ? 'Good Luck' : 'مع تمنياتي لكم بالنجاح والتوفيق',
      logo: '',
      createdAt: today,
      updatedAt: today,
      questions: []
    };
    state.exams.unshift(exam);
    state.currentExamId = exam.id;
    persistExams();
    return exam;
  }

  // ==================== شاشة 1: السجل ====================
  function renderHistory() {
    const filterWrap = $('subjectFilters');
    const allSubjects = ['الكل', ...window.ExamTemplates.subjects.map((s) => s.id)];

    filterWrap.innerHTML = allSubjects.map((sub) => {
      const count = sub === 'الكل'
        ? state.exams.length
        : state.exams.filter((e) => e.subject === sub).length;
      return `<button type="button" class="filter-pill ${state.filterSubject === sub ? 'active' : ''}" data-filter="${esc(sub)}">${esc(sub)} (${count})</button>`;
    }).join('');

    filterWrap.querySelectorAll('.filter-pill').forEach((btn) => {
      btn.onclick = () => {
        state.filterSubject = btn.dataset.filter;
        renderHistory();
      };
    });

    let list = [...state.exams];
    if (state.filterSubject !== 'الكل') {
      list = list.filter((e) => e.subject === state.filterSubject);
    }
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.trim().toLowerCase();
      list = list.filter((e) =>
        (e.docName || '').toLowerCase().includes(q) ||
        (e.subject || '').toLowerCase().includes(q) ||
        (e.grade || '').toLowerCase().includes(q) ||
        (e.examTitle || '').toLowerCase().includes(q)
      );
    }
    if (!state.sortDesc) list.reverse();

    if ($('savedExamsBadge')) {
      $('savedExamsBadge').textContent = String(state.exams.length);
    }
    if ($('btnClearSearch')) {
      $('btnClearSearch').classList.toggle('hidden', !state.searchQuery.trim());
    }
    if ($('btnToggleHistorySearch')) {
      const hasActiveFilter = state.filterSubject !== 'الكل' || !!state.searchQuery.trim();
      $('btnToggleHistorySearch').classList.toggle('has-active-filter', hasActiveFilter);
    }
    const container = $('examsList');
    if (!list.length) {
      if (state.exams.length === 0) {
        container.innerHTML = `
          <div class="empty-state home-empty-state">
            <div class="empty-state-icon">📄</div>
            <div class="empty-state-title">لا توجد نماذج محفوظة بعد</div>
            <div class="empty-state-sub">اضغط على <strong>«إنشاء امتحان جديد»</strong> في الأعلى لبدء أول ورقة امتحانية، وستُحفظ هنا تلقائياً لفتحها في أي وقت.</div>
            <button type="button" id="btnHomeLoadSamples" class="btn-outline-sm" style="margin-top:12px;">تحميل نماذج تجريبية جاهزة</button>
          </div>`;
        if ($('btnHomeLoadSamples')) {
          $('btnHomeLoadSamples').onclick = function () {
            state.exams = window.ExamStorage.resetToSamples();
            renderHistory();
            showToast('تم تحميل النماذج الجاهزة');
          };
        }
      } else {
        container.innerHTML = `<div class="empty-state">لا توجد نماذج مطابقة لبحثك حالياً.</div>`;
      }
      return;
    }

    container.innerHTML = list.map((ex) => {
      const total = window.ExamRenderer.calcTotalMarks(ex);
      const qCount = (ex.questions || []).filter((q) => q && q.type !== 'section').length;
      const variantTxt = window.ExamRenderer.getVariantLabel(ex);
      return `
        <article class="exam-card">
          <div class="exam-card-head">
            <h3 class="exam-card-title">${esc(ex.docName || ex.examTitle || 'نموذج بدون عنوان')}</h3>
            <div class="exam-card-badges">
              ${variantTxt ? `<span class="variant-chip">${esc(variantTxt)}</span>` : ''}
              ${ex.dir === 'ltr' ? '<span class="lang-chip">EN</span>' : ''}
              <span class="subject-badge">${esc(ex.subject)}</span>
            </div>
          </div>
          <div class="exam-card-meta">
            <span>📅 ${esc(ex.updatedAt || ex.createdAt || '')}</span>
            <span>📝 ${qCount} أسئلة</span>
            <span>🎯 ${total} درجة</span>
            ${ex.grade ? `<span>🎓 ${esc(ex.grade)}</span>` : ''}
          </div>
          <div class="exam-card-actions">
            <button type="button" class="card-btn edit" data-act="edit" data-id="${ex.id}">تعديل</button>
            <button type="button" class="card-btn preview" data-act="preview" data-id="${ex.id}">معاينة A4</button>
            <button type="button" class="card-icon-btn" data-act="copy" data-id="${ex.id}" title="نسخ النموذج">⧉</button>
            <button type="button" class="card-icon-btn danger" data-act="delete" data-id="${ex.id}" title="حذف">🗑</button>
          </div>
        </article>
      `;
    }).join('');

    container.querySelectorAll('[data-act]').forEach((btn) => {
      btn.onclick = () => {
        const id = btn.dataset.id;
        const act = btn.dataset.act;
        if (act === 'edit') {
          state.currentExamId = id;
          state.editorTab = 'header';
          navigate('editor');
        } else if (act === 'preview') {
          state.currentExamId = id;
          navigate('preview');
        } else if (act === 'copy') {
          const orig = state.exams.find((e) => e.id === id);
          if (!orig) return;
          const clone = JSON.parse(JSON.stringify(orig));
          clone.id = uid('exam');
          clone.docName = `${orig.docName} (نسخة)`;
          clone.updatedAt = new Date().toISOString().slice(0, 10);
          state.exams.unshift(clone);
          persistExams();
          renderHistory();
          showToast('تم نسخ النموذج بنجاح');
        } else if (act === 'delete') {
          showConfirm('هل أنت متأكد من حذف هذا النموذج الامتحاني؟', () => {
            state.exams = state.exams.filter((e) => e.id !== id);
            if (state.currentExamId === id) {
              state.currentExamId = state.exams[0] ? state.exams[0].id : null;
            }
            persistExams();
            renderHistory();
            showToast('تم حذف النموذج');
          });
        }
      };
    });
  }

  // ==================== شاشة 2: المحرر ====================
  function setEditorTab(tab) {
    state.editorTab = tab;
    document.querySelectorAll('.sub-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.editorTab === tab);
    });
    document.querySelectorAll('.editor-panel').forEach((p) => p.classList.remove('active'));
    $(`editor-tab-${tab}`).classList.add('active');
    if (tab === 'questions') renderQuestionsList();
  }

  function renderEditor() {
    const exam = getCurrentExam();
    if (!exam) return;

    $('editorQuestionsCount').textContent = (exam.questions || []).filter((q) => q && q.type !== 'section').length;
    setEditorTab(state.editorTab);

    // شبكة المواد
    const grid = $('editorSubjectGrid');
    grid.innerHTML = window.ExamTemplates.subjects.map((sub) => `
      <button type="button" class="subject-choice ${exam.subject === sub.id ? 'active' : ''}" data-sub="${esc(sub.id)}">
        ${esc(sub.label)}
      </button>
    `).join('');

    grid.querySelectorAll('.subject-choice').forEach((btn) => {
      btn.onclick = () => {
        const subId = btn.dataset.sub;
        exam.subject = subId;
        const subObj = window.ExamTemplates.subjects.find((s) => s.id === subId);
        if (subObj) exam.dir = subObj.dir;
        exam.updatedAt = new Date().toISOString().slice(0, 10);
        persistExams();
        renderEditor();
      };
    });

    // اتجاه الورقة
    document.querySelectorAll('.seg-btn[data-dir]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.dir === exam.dir);
      btn.onclick = () => {
        exam.dir = btn.dataset.dir;
        persistExams();
        renderEditor();
      };
    });

    // ربط الحقول (تم حذف حقل الدرجة الكلية نهائياً من الترويسة)
    const bindings = [
      ['inpSubject', 'subject'],
      ['inpDocName', 'docName'],
      ['inpMinistry', 'ministry'],
      ['inpSchool', 'school'],
      ['inpExamTitle', 'examTitle'],
      ['inpGrade', 'grade'],
      ['inpTerm', 'term'],
      ['inpDate', 'date'],
      ['inpTime', 'time'],
      ['inpTeacher', 'teacher'],
      ['inpNote', 'note'],
      ['inpFooter', 'footer'],
      ['inpBasmala', 'basmala']
    ];

    bindings.forEach(([elId, key]) => {
      const el = $(elId);
      if (!el) return;
      el.value = exam[key] || '';
      if (el.classList.contains('auto-grow-ta')) autoGrowTextarea(el);
      el.oninput = () => {
        exam[key] = el.value;
        if (el.classList.contains('auto-grow-ta')) autoGrowTextarea(el);
        exam.updatedAt = new Date().toISOString().slice(0, 10);
        if (key === 'subject') {
          const trimmed = el.value.trim();
          document.querySelectorAll('#editorSubjectGrid .subject-choice').forEach((b) => {
            b.classList.toggle('active', b.dataset.sub === trimmed);
          });
        }
        persistExams();
      };
    });

    // تحديد نموذج الأسئلة (أ / ب / ج)
    const curVariant = exam.variant || '';
    document.querySelectorAll('[data-exam-variant]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.examVariant === curVariant);
      btn.onclick = () => {
        exam.variant = btn.dataset.examVariant;
        exam.updatedAt = new Date().toISOString().slice(0, 10);
        persistExams();
        document.querySelectorAll('[data-exam-variant]').forEach((b) => {
          b.classList.toggle('active', b.dataset.examVariant === exam.variant);
        });
      };
    });

    const btnGenB = $('btnGenerateVariantB');
    if (btnGenB) {
      btnGenB.onclick = () => generateVariantBFromCurrent();
    }

    // خانة اسم الطالب الاختيارية
    const chkStudent = $('chkShowStudentName');
    if (chkStudent) {
      chkStudent.checked = !!exam.showStudentName;
      chkStudent.onchange = () => {
        exam.showStudentName = chkStudent.checked;
        exam.updatedAt = new Date().toISOString().slice(0, 10);
        persistExams();
      };
    }

    // معاينة الشعار
    const logoBox = $('logoPreviewBox');
    if (exam.logo) {
      logoBox.innerHTML = `<img src="${exam.logo}" alt="شعار" />`;
      $('btnRemoveLogo').classList.remove('hidden');
    } else {
      logoBox.innerHTML = '<span>لا يوجد شعار</span>';
      $('btnRemoveLogo').classList.add('hidden');
    }

    // توقيع مدرس المادة
    const chkTeacherSig = $('chkShowTeacherSig');
    if (chkTeacherSig) {
      chkTeacherSig.checked = exam.showTeacherSignature !== false;
      $('teacherSigControls').classList.toggle('hidden', !chkTeacherSig.checked);
    }
    const tSigBox = $('teacherSigPreview');
    if (tSigBox) {
      if (exam.teacherSignature) {
        tSigBox.innerHTML = `<img src="${exam.teacherSignature}" alt="توقيع المدرس" />`;
      } else {
        tSigBox.innerHTML = '<span>لا يوجد توقيع حالياً</span>';
      }
    }
    const sigW = Number(exam.teacherSignatureWidth) || 110;
    if ($('rngTeacherSigWidth')) {
      $('rngTeacherSigWidth').value = sigW;
      $('lblTeacherSigWidth').textContent = `${sigW} px`;
    }
    SignatureEngine.bindPad($('teacherSigCanvas'), () => state.sigInkColor);

    // خانة مدير المدرسة الاختيارية
    const chkPrincipal = $('chkShowPrincipal');
    if (chkPrincipal) {
      chkPrincipal.checked = !!exam.showPrincipal;
      $('principalControls').classList.toggle('hidden', !exam.showPrincipal);
    }
    const inpPrincipal = $('inpPrincipalName');
    if (inpPrincipal) {
      inpPrincipal.value = exam.principalName || '';
      inpPrincipal.oninput = () => {
        exam.principalName = inpPrincipal.value;
        exam.updatedAt = new Date().toISOString().slice(0, 10);
        persistExams();
      };
    }
    const pSigBox = $('principalSigPreview');
    if (pSigBox) {
      if (exam.principalSignature) {
        pSigBox.innerHTML = `<img src="${exam.principalSignature}" alt="توقيع المدير" />`;
        $('btnRemovePrincipalSig').classList.remove('hidden');
      } else {
        pSigBox.innerHTML = '<span>توقيع مدير المدرسة (اختياري)</span>';
        $('btnRemovePrincipalSig').classList.add('hidden');
      }
    }
    const pSigW = Number(exam.principalSignatureWidth) || 110;
    if ($('rngPrincipalSigWidth')) {
      $('rngPrincipalSigWidth').value = pSigW;
      $('lblPrincipalSigWidth').textContent = `${pSigW} px`;
    }

    renderQuestionsList();
  }

  function shuffleArrayDistinct(arr) {
    if (!Array.isArray(arr) || arr.length <= 1) return arr;
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const unchanged = copy.every((el, i) => el === arr[i]);
    if (unchanged) {
      const first = copy.shift();
      copy.push(first);
    }
    return copy;
  }

  function shuffleRichItemInternals(it) {
    if (it && typeof it === 'object') {
      if (Array.isArray(it.subOptions) && it.subOptions.length > 1) {
        it.subOptions = shuffleArrayDistinct(it.subOptions);
      }
      if (Array.isArray(it.subPoints) && it.subPoints.length > 1) {
        it.subPoints = shuffleArrayDistinct(it.subPoints);
      }
    }
    return it;
  }

  function normalizeShuffledBranchLabels(items, isLTR) {
    if (!Array.isArray(items) || !items.length) return items;
    const arLetters = window.ExamTemplates.arabicBranchLetters || [];
    const enLetters = window.ExamTemplates.englishBranchLetters || [];
    const stdSet = new Set([...arLetters, ...enLetters]);
    const targetLetters = isLTR ? enLetters : arLetters;
    return items.map((it, idx) => {
      if (it && typeof it === 'object' && it.label && stdSet.has(String(it.label).trim())) {
        it.label = targetLetters[idx] || String(idx + 1);
      }
      return it;
    });
  }

  function generateVariantBFromCurrent() {
    const srcExam = getCurrentExam();
    if (!srcExam) return;
    if (!srcExam.questions || !srcExam.questions.length) {
      showToast('أضف أسئلة أولاً قبل توليد نموذج بديل');
      return;
    }

    if (!srcExam.variant) {
      srcExam.variant = 'A';
    }

    const nextVariant = srcExam.variant === 'B' ? 'C' : 'B';
    const nextArLabel = nextVariant === 'C' ? 'نموذج (ج)' : 'نموذج (ب)';
    const nextEnLabel = nextVariant === 'C' ? 'Model (C)' : 'Model (B)';

    const cloned = JSON.parse(JSON.stringify(srcExam));
    cloned.id = uid('exam');
    cloned.variant = nextVariant;
    cloned.updatedAt = new Date().toISOString().slice(0, 10);

    const baseDoc = (srcExam.docName || srcExam.examTitle || 'امتحان').trim();
    if (/نموذج\s*\(?[أبج]\)?/.test(baseDoc)) {
      cloned.docName = baseDoc.replace(/نموذج\s*\(?[أبج]\)?/, nextArLabel);
    } else if (/Model\s*\(?[ABC]\)?/i.test(baseDoc)) {
      cloned.docName = baseDoc.replace(/Model\s*\(?[ABC]\)?/i, nextEnLabel);
    } else {
      cloned.docName = srcExam.dir === 'ltr' ? `${baseDoc} - ${nextEnLabel}` : `${baseDoc} - ${nextArLabel}`;
    }

    const isLTR = cloned.dir === 'ltr';
    // خلط الأسئلة داخل كل قسم مع إبقاء عناوين الأقسام في أماكنها، وخلط الفقرات والخيارات الداخلية
    const origQs = cloned.questions || [];
    const rebuiltQs = [];
    let group = [];
    const flushGroup = () => {
      if (!group.length) return;
      const shuffled = shuffleArrayDistinct(group);
      shuffled.forEach((q) => {
        q.id = uid('q');
        if (Array.isArray(q.items) && q.items.length > 0) {
          q.items = normalizeShuffledBranchLabels(
            shuffleArrayDistinct(q.items.map(shuffleRichItemInternals)),
            isLTR
          );
        }
        if (Array.isArray(q.blocks)) {
          q.blocks.forEach((b) => {
            if (b && (b.type === 'points' || b.type === 'branches' || b.type === 'mcq' || b.type === 'definitions') && Array.isArray(b.items)) {
              b.items = normalizeShuffledBranchLabels(
                shuffleArrayDistinct(b.items.map(shuffleRichItemInternals)),
                isLTR
              );
            }
          });
        }
        rebuiltQs.push(q);
      });
      group = [];
    };

    origQs.forEach((q) => {
      if (q && q.type === 'section') {
        flushGroup();
        q.id = uid('sec');
        rebuiltQs.push(q);
      } else {
        group.push(q);
      }
    });
    flushGroup();
    cloned.questions = rebuiltQs;

    state.exams.unshift(cloned);
    state.currentExamId = cloned.id;
    persistExams();
    renderEditor();
    showToast(`تم توليد «${nextArLabel}» وفتحه — والنسخة الأصلية محفوظة في السجل`);
  }

  function renderQuestionsList() {
    const exam = getCurrentExam();
    if (!exam) return;
    const qs = exam.questions || [];
    const realQCount = qs.filter((q) => q && q.type !== 'section').length;
    $('editorQuestionsCount').textContent = realQCount;
    $('summaryQCount').textContent = realQCount;
    $('summaryTotalMarks').textContent = `${window.ExamRenderer.calcTotalMarks(exam)} درجة`;

    const listEl = $('questionsList');
    if (!qs.length) {
      listEl.innerHTML = `<div class="empty-state">لا توجد أسئلة بعد في هذا الامتحان.<br/>اضغط <strong>+ إضافة سؤال جديد</strong> أو <strong>+ إضافة قسم</strong> للبدء.</div>`;
      return;
    }

    const qNums = window.ExamRenderer.computeQuestionNumbers(qs);

    listEl.innerHTML = qs.map((q, idx) => {
      if (q && q.type === 'section') {
        const modeTxt = q.resetNumbering
          ? (exam.dir === 'ltr' ? '🔄 يبدأ من Q1' : '🔄 تصفير الترقيم (س1)')
          : '🔢 استمرار بالتسلسل';
        return `
          <div class="q-item-card section-item-card">
            <div class="q-item-top">
              <div class="q-badges">
                <span class="q-sec-badge">📑 قسم</span>
                ${Number(q.marks) > 0 ? `<span class="q-marks-badge">${q.marks} درجة</span>` : ''}
                <span class="q-sec-num-mode">${modeTxt}</span>
              </div>
              <div class="q-controls">
                <button type="button" class="q-ctrl-btn" data-qact="up" data-idx="${idx}" title="أعلى">↑</button>
                <button type="button" class="q-ctrl-btn" data-qact="down" data-idx="${idx}" title="أسفل">↓</button>
                <button type="button" class="q-ctrl-btn" data-qact="edit" data-idx="${idx}" title="تعديل">✎</button>
                <button type="button" class="q-ctrl-btn danger" data-qact="del" data-idx="${idx}" title="حذف">🗑</button>
              </div>
            </div>
            <div class="q-item-text" style="font-weight:800; color:var(--primary);">${esc(q.title || '')}</div>
          </div>
        `;
      }

      const qNum = qNums[idx] || (idx + 1);
      const typeLabel = window.ExamTemplates.questionTypeLabels[q.type] || q.type;
      const subCount = (q.items || []).length || (q.poetryLines || []).length;
      const blocksCount = Array.isArray(q.blocks) ? q.blocks.length : 0;
      const hasMainText = Boolean((q.text || '').trim());
      const previewTextHtml = hasMainText
        ? window.ExamSymbols.formatRichText(q.text)
        : `<span class="muted" style="font-style:italic; font-size:12.5px;">(بدون نص رئيسي — يبدأ بالفروع / النقاط مباشرة)</span>`;

      return `
        <div class="q-item-card">
          <div class="q-item-top">
            <div class="q-badges">
              <span class="q-num-badge">${exam.dir === 'ltr' ? 'Q' + qNum : 'س' + qNum}</span>
              <span class="q-type-badge">${esc(typeLabel)}</span>
              <span class="q-marks-badge">${q.marks || 0} درجة</span>
              ${blocksCount ? `<span class="q-type-badge">🧩 ${blocksCount} أداة</span>` : ''}
            </div>
            <div class="q-controls">
              <button type="button" class="q-ctrl-btn" data-qact="up" data-idx="${idx}" title="أعلى">↑</button>
              <button type="button" class="q-ctrl-btn" data-qact="down" data-idx="${idx}" title="أسفل">↓</button>
              <button type="button" class="q-ctrl-btn" data-qact="dup" data-idx="${idx}" title="تكرار السؤال">⧉</button>
              <button type="button" class="q-ctrl-btn" data-qact="edit" data-idx="${idx}" title="تعديل">✎</button>
              <button type="button" class="q-ctrl-btn danger" data-qact="del" data-idx="${idx}" title="حذف">🗑</button>
            </div>
          </div>
          <div class="q-item-text">${previewTextHtml}</div>
          <div class="q-item-sub">
            ${subCount ? `يحتوي على ${subCount} فقرات/فروع` : (blocksCount ? `يحتوي على ${blocksCount} عناصر مضافة` : 'سؤال مباشر')}
            ${q.image ? ' • 🖼 مرفق صورة' : ''}
          </div>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('[data-qact]').forEach((btn) => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.idx);
        const act = btn.dataset.qact;
        const targetItem = qs[idx];
        const isSection = targetItem && targetItem.type === 'section';
        if (act === 'up' && idx > 0) {
          [qs[idx - 1], qs[idx]] = [qs[idx], qs[idx - 1]];
          persistExams();
          renderQuestionsList();
        } else if (act === 'down' && idx < qs.length - 1) {
          [qs[idx + 1], qs[idx]] = [qs[idx], qs[idx + 1]];
          persistExams();
          renderQuestionsList();
        } else if (act === 'dup') {
          const cloned = JSON.parse(JSON.stringify(targetItem));
          cloned.id = uid(isSection ? 'sec' : 'q');
          qs.splice(idx + 1, 0, cloned);
          persistExams();
          renderQuestionsList();
          showToast('تم تكرار السؤال بنجاح');
        } else if (act === 'edit') {
          if (isSection) openSectionModal(targetItem);
          else openQuestionModal(targetItem);
        } else if (act === 'del') {
          showConfirm(isSection ? 'هل تريد حذف عنوان هذا القسم؟' : 'هل تريد حذف هذا السؤال؟', () => {
            qs.splice(idx, 1);
            persistExams();
            renderQuestionsList();
            showToast(isSection ? 'تم حذف القسم' : 'تم حذف السؤال');
          });
        }
      };
    });
    scheduleInlinePreview();
  }

  // ==================== إدارة الكتل الـ 13 داخل السؤال ====================
  function createDefaultBlock(type) {
    const exam = getCurrentExam();
    const isLTR = exam && exam.dir === 'ltr';
    switch (type) {
      case 'equation':
        return { type: 'equation', text: '' };
      case 'chemistry':
        return { type: 'chemistry', text: '2H₂ + O₂ [arrow:Δ] 2H₂O' };
      case 'points':
        return { type: 'points', items: ['', ''] };
      case 'branches':
        return { type: 'branches', items: ['', ''] };
      case 'definitions':
        return { type: 'definitions', items: ['', '', '', ''] };
      case 'mcq':
        return { type: 'mcq', cols: 2, items: ['', '', '', ''] };
      case 'table':
        return {
          type: 'table',
          hasHeader: true,
          rows: [
            ['العمود 1', 'العمود 2', 'العمود 3'],
            ['', '', ''],
            ['', '', '']
          ]
        };
      case 'lines':
        return { type: 'lines', count: 3, lineStyle: 'dotted' };
      case 'geometry':
        return { type: 'geometry', src: '', widthPct: 68, align: 'center', sideText: '', caption: '', scene: null };
      case 'image':
        return { type: 'image', src: '', widthPct: 65, align: 'center', sideText: '', caption: '' };
      case 'passage':
        return { type: 'passage', text: '' };
      case 'quran':
        return { type: 'quran', text: 'قال تعالى: ﴿  ﴾' };
      case 'poetry':
        return { type: 'poetry', lines: [{ sadr: '', ajuz: '' }] };
      case 'matching':
        return {
          type: 'matching',
          headA: isLTR ? 'List A' : 'القائمة (أ)',
          headB: isLTR ? 'List B' : 'القائمة (ب)',
          pairs: [{ a: '', b: '' }, { a: '', b: '' }]
        };
      default:
        return { type: 'points', items: [''] };
    }
  }

  function addBlockByType(type) {
    if (type === 'equation' || type === 'chemistry') {
      openEquationModal({
        mode: 'newBlock',
        blockIdx: null,
        blockType: type,
        initialText: type === 'chemistry' ? '2H₂ + O₂ [arrow:Δ] 2H₂O' : ''
      });
      return;
    }
    if (type === 'geometry') {
      openGeometryStudio(null, null);
      return;
    }
    const blk = createDefaultBlock(type);
    state.modalBlocks.push(blk);
    const newIdx = state.modalBlocks.length - 1;
    renderModalBlocks();

    if (type === 'image') {
      triggerPickImageForBlock(newIdx);
    }
  }

  function triggerPickImageForBlock(bIdx) {
    state.pendingImageBlockIdx = bIdx;
    if (window.nativePickImage) {
      window.nativePickImage((dataUrl) => {
        if (!dataUrl || !state.modalBlocks[bIdx]) return;
        compressImageDataUrl(dataUrl, (compressed) => {
          if (!state.modalBlocks[bIdx]) return;
          state.modalBlocks[bIdx].src = compressed;
          renderModalBlocks();
        });
      });
    } else {
      const inp = $('qBlockImageFile');
      inp.value = '';
      inp.click();
    }
  }

  function renderModalBlocks() {
    const wrap = $('qBlocksList');
    if (!wrap) return;
    if (!state.modalBlocks.length) {
      wrap.innerHTML = '';
      return;
    }

    wrap.innerHTML = '';
    state.modalBlocks.forEach((b, bIdx) => {
      const card = document.createElement('div');
      card.className = 'q-block-card';

      const head = document.createElement('div');
      head.className = 'q-block-head';
      head.innerHTML = `
        <span class="q-block-title">${esc(blockLabels[b.type] || b.type)}</span>
        <div class="q-block-controls">
          <button type="button" class="q-ctrl-btn" data-bact="up" title="أعلى">↑</button>
          <button type="button" class="q-ctrl-btn" data-bact="down" title="أسفل">↓</button>
          <button type="button" class="q-ctrl-btn danger" data-bact="del" title="حذف">✕</button>
        </div>
      `;
      head.querySelector('[data-bact="up"]').onclick = () => {
        if (bIdx > 0) {
          [state.modalBlocks[bIdx - 1], state.modalBlocks[bIdx]] = [state.modalBlocks[bIdx], state.modalBlocks[bIdx - 1]];
          renderModalBlocks();
        }
      };
      head.querySelector('[data-bact="down"]').onclick = () => {
        if (bIdx < state.modalBlocks.length - 1) {
          [state.modalBlocks[bIdx + 1], state.modalBlocks[bIdx]] = [state.modalBlocks[bIdx], state.modalBlocks[bIdx + 1]];
          renderModalBlocks();
        }
      };
      head.querySelector('[data-bact="del"]').onclick = () => {
        state.modalBlocks.splice(bIdx, 1);
        renderModalBlocks();
      };
      card.appendChild(head);

      const body = document.createElement('div');

      if (b.type === 'equation' || b.type === 'chemistry') {
        body.innerHTML = `
          <div class="eq-preview-box" style="min-height:46px;font-size:15px;padding:8px;margin-bottom:6px;">
            ${b.text ? window.ExamSymbols.formatRichText(b.text) : '<span style="color:#9CA3AF;font-size:12px;">معادلة فارغة</span>'}
          </div>
          <div class="q-block-inline-row">
            <input type="text" class="input" dir="ltr" style="flex:1;" value="${esc(b.text || '')}" placeholder="اكتب صيغة المعادلة..." />
            <button type="button" class="btn-outline-sm">محرر بصري</button>
          </div>
        `;
        const inp = body.querySelector('input');
        const prev = body.querySelector('.eq-preview-box');
        inp.onfocus = () => { state.lastFocusedInput = inp; };
        inp.oninput = () => {
          b.text = inp.value;
          prev.innerHTML = b.text ? window.ExamSymbols.formatRichText(b.text) : '<span style="color:#9CA3AF;font-size:12px;">معادلة فارغة</span>';
        };
        body.querySelector('button').onclick = () => {
          openEquationModal({ mode: 'editBlock', blockIdx: bIdx, blockType: b.type, initialText: b.text || '' });
        };
      } else if (b.type === 'points' || b.type === 'branches' || b.type === 'mcq' || b.type === 'definitions') {
        if (b.type === 'mcq') {
          const colsBar = document.createElement('div');
          colsBar.className = 'q-block-inline-row';
          colsBar.innerHTML = `
            <span class="field-label">ترتيب الخيارات:</span>
            <button type="button" class="mini-pill ${(!b.cols || b.cols === 2 || (b.cols !== 3 && b.cols !== 4)) ? 'active' : ''}" data-cols="2">عمودان (2)</button>
            <button type="button" class="mini-pill ${b.cols === 3 ? 'active' : ''}" data-cols="3">ثلاثة أعمدة (3)</button>
            <button type="button" class="mini-pill ${b.cols === 4 ? 'active' : ''}" data-cols="4">أربعة أعمدة (4)</button>
          `;
          colsBar.querySelectorAll('[data-cols]').forEach((cb) => {
            cb.onclick = () => {
              b.cols = Number(cb.dataset.cols);
              renderModalBlocks();
            };
          });
          body.appendChild(colsBar);
        }

        const listDiv = document.createElement('div');
        listDiv.style.cssText = 'display:flex;flex-direction:column;gap:8px;margin-bottom:6px;';
        const isLTRNow = (getCurrentExam() && getCurrentExam().dir === 'ltr');
        const branchLettersNow = isLTRNow
          ? window.ExamTemplates.englishBranchLetters
          : window.ExamTemplates.arabicBranchLetters;
        b.items = (b.items || []).map(itemToObj);
        b.items.forEach((itemObj, iIdx) => {
          const isBranchBlock = b.type === 'branches';
          const lbl = (b.type === 'points' || b.type === 'definitions')
            ? `${iIdx + 1}`
            : ((isBranchBlock && itemObj.label && itemObj.label.trim())
                ? itemObj.label.trim()
                : String(branchLettersNow[iIdx] || (iIdx + 1)));
          const itemCard = buildEditableItemCard({
            label: lbl,
            editableLabel: isBranchBlock,
            itemObj,
            placeholder: b.type === 'definitions'
              ? 'اكتب المصطلح / التعريف هنا... (يُعرض بسطر أفقي)'
              : 'اكتب النص هنا... (يمكنك النزول لسطر جديد ↵)',
            allowSubOptions: b.type !== 'mcq' && b.type !== 'definitions',
            onDelete: () => {
              if (isBranchBlock) {
                freezeBranchLabels(b.items, branchLettersNow);
              }
              b.items.splice(iIdx, 1);
              renderModalBlocks();
            },
            onRerender: () => renderModalBlocks()
          });
          listDiv.appendChild(itemCard);
        });
        body.appendChild(listDiv);

        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn-outline-sm';
        addBtn.textContent = b.type === 'definitions' ? '+ إضافة مصطلح / تعريف' : '+ إضافة عنصر';
        addBtn.onclick = () => {
          const nextObj = itemToObj('');
          if (b.type === 'branches') {
            nextObj.label = getNextBranchLabel(b.items, branchLettersNow);
          }
          b.items.push(nextObj);
          renderModalBlocks();
        };
        body.appendChild(addBtn);
      } else if (b.type === 'table') {
        const ctrl = document.createElement('div');
        ctrl.className = 'q-block-inline-row';
        ctrl.innerHTML = `
          <label class="geo-check-chip"><input type="checkbox" ${b.hasHeader ? 'checked' : ''} /> صف عناوين</label>
          <button type="button" class="btn-outline-sm" data-tact="addRow">+ صف</button>
          <button type="button" class="btn-outline-sm" data-tact="delRow">− صف</button>
          <button type="button" class="btn-outline-sm" data-tact="addCol">+ عمود</button>
          <button type="button" class="btn-outline-sm" data-tact="delCol">− عمود</button>
        `;
        ctrl.querySelector('input').onchange = (e) => { b.hasHeader = e.target.checked; };
        ctrl.querySelector('[data-tact="addRow"]').onclick = () => {
          const cols = (b.rows[0] || ['', '']).length;
          b.rows.push(Array(cols).fill(''));
          renderModalBlocks();
        };
        ctrl.querySelector('[data-tact="delRow"]').onclick = () => {
          if (b.rows.length > 1) { b.rows.pop(); renderModalBlocks(); }
        };
        ctrl.querySelector('[data-tact="addCol"]').onclick = () => {
          b.rows.forEach((r) => r.push(''));
          renderModalBlocks();
        };
        ctrl.querySelector('[data-tact="delCol"]').onclick = () => {
          if (b.rows[0] && b.rows[0].length > 1) {
            b.rows.forEach((r) => r.pop());
            renderModalBlocks();
          }
        };
        body.appendChild(ctrl);

        const gridWrap = document.createElement('div');
        gridWrap.className = 'q-block-table-grid';
        const tbl = document.createElement('table');
        b.rows.forEach((rowArr, rIdx) => {
          const tr = document.createElement('tr');
          rowArr.forEach((cellVal, cIdx) => {
            const td = document.createElement('td');
            const inp = createAutoGrowTa(
              cellVal,
              rIdx === 0 && b.hasHeader ? `عنوان ${cIdx + 1}` : '',
              'cell-ta'
            );
            inp.oninput = () => {
              b.rows[rIdx][cIdx] = inp.value;
              autoGrowTextarea(inp);
            };
            td.appendChild(inp);
            tr.appendChild(td);
          });
          tbl.appendChild(tr);
        });
        gridWrap.appendChild(tbl);
        body.appendChild(gridWrap);
      } else if (b.type === 'lines') {
        body.innerHTML = `
          <div class="q-block-inline-row">
            <span class="field-label">عدد الأسطر:</span>
            <input type="number" class="input" min="1" max="12" value="${b.count || 3}" style="width:74px;padding:6px 8px;" />
            <span class="field-label">النمط:</span>
            <button type="button" class="mini-pill ${b.lineStyle !== 'solid' ? 'active' : ''}" data-ls="dotted">منقّط</button>
            <button type="button" class="mini-pill ${b.lineStyle === 'solid' ? 'active' : ''}" data-ls="solid">متصل</button>
          </div>
        `;
        body.querySelector('input').oninput = (e) => {
          b.count = Math.max(1, Math.min(12, Number(e.target.value) || 1));
        };
        body.querySelectorAll('[data-ls]').forEach((lb) => {
          lb.onclick = () => {
            b.lineStyle = lb.dataset.ls;
            renderModalBlocks();
          };
        });
      } else if (b.type === 'geometry' || b.type === 'image') {
        const pct = Number(b.widthPct) || 65;
        const alignVal = b.align || (b.scene && b.scene.align) || 'center';
        const sideVal = b.sideText !== undefined ? b.sideText : ((b.scene && b.scene.sideText) || '');
        body.innerHTML = `
          ${b.src ? `<div class="q-block-img-preview"><img src="${b.src}" alt="معاينة" /></div>` : '<div class="muted" style="font-size:12px;margin-bottom:6px;">لم يتم اختيار صورة بعد</div>'}
          <div class="q-block-inline-row">
            ${b.type === 'geometry'
              ? '<button type="button" class="btn-secondary-sm" data-act="editGeo">تعديل الرسم بالاستوديو</button>'
              : '<button type="button" class="btn-secondary-sm" data-act="pickImg">اختيار / تغيير الصورة</button>'}
            <span class="field-label">العرض: <strong>${pct}%</strong></span>
            <input type="range" min="25" max="100" step="5" value="${pct}" style="flex:1;accent-color:var(--primary);" />
          </div>
          <div class="q-block-inline-row" style="margin-top:6px;">
            <span class="field-label" style="margin:0;">الموضع:</span>
            <select class="input" data-act="alignSel" style="flex:1;padding:6px 8px;font-size:12.5px;">
              <option value="center" ${alignVal === 'center' ? 'selected' : ''}>وسط الورقة</option>
              <option value="left" ${alignVal === 'left' ? 'selected' : ''}>أقصى اليسار (نص مجاور)</option>
              <option value="right" ${alignVal === 'right' ? 'selected' : ''}>أقصى اليمين (نص مجاور)</option>
            </select>
          </div>
          <div class="geo-side-text-wrap ${alignVal === 'center' ? 'hidden' : ''}" data-act="sideWrap" style="margin-top:6px;">
            <div class="geo-subpanel-head" style="margin-bottom:4px;">
              <span class="field-label" style="margin:0;">نص / معادلات مجاورة للشكل (اختياري)</span>
              <button type="button" class="btn-outline-sm" data-act="sideEqBtn">∑ معادلة</button>
            </div>
            <textarea class="textarea" rows="3" enterkeyhint="enter" data-act="sideTa" placeholder="اتركه فارغاً ليظهر الشكل بجانب نص السؤال، أو اكتب هنا المعادلات والأرقام المجاورة...">${esc(sideVal)}</textarea>
          </div>
          <input type="text" class="input" style="margin-top:6px;" value="${esc(b.caption || '')}" placeholder="تعليق أسفل الشكل (اختياري)..." />
        `;
        const editGeoBtn = body.querySelector('[data-act="editGeo"]');
        if (editGeoBtn) {
          editGeoBtn.onclick = () => {
            if (b.scene) {
              b.scene.align = b.align || b.scene.align || 'center';
              b.scene.sideText = b.sideText !== undefined ? b.sideText : (b.scene.sideText || '');
              b.scene.paperWidthPct = b.widthPct || b.scene.paperWidthPct || 68;
            }
            openGeometryStudio(bIdx, b.scene || null);
          };
        }
        const pickImgBtn = body.querySelector('[data-act="pickImg"]');
        if (pickImgBtn) {
          pickImgBtn.onclick = () => triggerPickImageForBlock(bIdx);
        }
        const range = body.querySelector('input[type="range"]');
        const strongLbl = body.querySelector('strong');
        range.oninput = () => {
          b.widthPct = Number(range.value);
          strongLbl.textContent = `${b.widthPct}%`;
          if (b.scene) b.scene.paperWidthPct = b.widthPct;
        };
        const alignSel = body.querySelector('[data-act="alignSel"]');
        const sideWrap = body.querySelector('[data-act="sideWrap"]');
        const sideTa = body.querySelector('[data-act="sideTa"]');
        const sideEqBtn = body.querySelector('[data-act="sideEqBtn"]');
        alignSel.onchange = () => {
          b.align = alignSel.value;
          if (b.scene) b.scene.align = b.align;
          sideWrap.classList.toggle('hidden', b.align === 'center');
          if (b.align !== 'center' && (Number(b.widthPct) || 65) > 55) {
            b.widthPct = 45;
            range.value = 45;
            strongLbl.textContent = '45%';
            if (b.scene) b.scene.paperWidthPct = 45;
          }
        };
        sideTa.onfocus = () => { state.lastFocusedInput = sideTa; };
        sideTa.oninput = () => {
          b.sideText = sideTa.value;
          if (b.scene) b.scene.sideText = b.sideText;
        };
        sideEqBtn.onclick = () => {
          state.lastFocusedInput = sideTa;
          openEquationModal({ mode: 'cursor', blockType: 'equation', targetEl: sideTa });
        };
        const capInp = body.querySelector('input[type="text"]');
        capInp.oninput = () => {
          b.caption = capInp.value;
          if (b.scene) b.scene.caption = b.caption;
        };
      } else if (b.type === 'passage' || b.type === 'quran') {
        const ta = document.createElement('textarea');
        ta.className = 'textarea';
        ta.rows = b.type === 'passage' ? 4 : 2;
        ta.setAttribute('enterkeyhint', 'enter');
        ta.value = b.text || '';
        ta.placeholder = b.type === 'passage' ? 'اكتب نص القطعة الخارجية هنا...' : 'قال تعالى: ﴿ ... ﴾';
        ta.onfocus = () => { state.lastFocusedInput = ta; };
        ta.oninput = () => { b.text = ta.value; };
        body.appendChild(ta);

        if (b.type === 'quran') {
          const afterWrap = document.createElement('div');
          afterWrap.className = 'sub-opts-box after-text-box';
          afterWrap.style.marginInlineStart = '0';
          afterWrap.style.marginTop = '6px';
          afterWrap.innerHTML = `<span class="field-label" style="font-size:11.5px;">📝 نص أسفل الآية / الحديث (اختياري):</span>`;
          const afterTa = createAutoGrowTa(b.afterText || '', 'مثال: أعرب ما تحته خط... أو أجب عما يأتي...', 'sub-opt-ta');
          afterTa.oninput = () => { b.afterText = afterTa.value; autoGrowTextarea(afterTa); };
          afterWrap.appendChild(afterTa);
          body.appendChild(afterWrap);
        }
      } else if (b.type === 'poetry') {
        const beforeLbl = document.createElement('label');
        beforeLbl.className = 'field-label';
        beforeLbl.style.cssText = 'font-size:11.5px;display:block;margin-bottom:4px;';
        beforeLbl.textContent = 'نص قبل الأبيات (اختياري):';
        const beforeTa = createAutoGrowTa(b.beforeText || '', 'مثال: قال الشاعر:', 'sub-opt-ta');
        beforeTa.style.marginBottom = '6px';
        beforeTa.oninput = () => { b.beforeText = beforeTa.value; autoGrowTextarea(beforeTa); };
        body.appendChild(beforeLbl);
        body.appendChild(beforeTa);

        const listDiv = document.createElement('div');
        listDiv.style.cssText = 'display:flex;flex-direction:column;gap:6px;margin-bottom:6px;';
        (b.lines || []).forEach((ln, lIdx) => {
          const row = document.createElement('div');
          row.className = 'poetry-row';
          const ta1 = createAutoGrowTa(ln.sadr || '', 'صدر البيت');
          const ta2 = createAutoGrowTa(ln.ajuz || '', 'عجز البيت');
          ta1.oninput = () => { ln.sadr = ta1.value; autoGrowTextarea(ta1); };
          ta2.oninput = () => { ln.ajuz = ta2.value; autoGrowTextarea(ta2); };
          const dBtn = document.createElement('button');
          dBtn.type = 'button';
          dBtn.className = 'q-ctrl-btn danger';
          dBtn.textContent = '✕';
          dBtn.onclick = () => {
            b.lines.splice(lIdx, 1);
            renderModalBlocks();
          };
          row.appendChild(ta1);
          row.appendChild(ta2);
          row.appendChild(dBtn);
          listDiv.appendChild(row);
        });
        body.appendChild(listDiv);
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn-outline-sm';
        addBtn.textContent = '+ إضافة بيت شعري';
        addBtn.onclick = () => {
          b.lines.push({ sadr: '', ajuz: '' });
          renderModalBlocks();
        };
        body.appendChild(addBtn);

        const afterWrap = document.createElement('div');
        afterWrap.className = 'sub-opts-box after-text-box';
        afterWrap.style.marginInlineStart = '0';
        afterWrap.style.marginTop = '8px';
        afterWrap.innerHTML = `<span class="field-label" style="font-size:11.5px;">📝 نص أسفل الأبيات (اختياري):</span>`;
        const afterTa = createAutoGrowTa(b.afterText || '', 'مثال: انطلق من قول الشاعر، واكتب بأسلوبك مقالة عن حب الوطن...', 'sub-opt-ta');
        afterTa.oninput = () => { b.afterText = afterTa.value; autoGrowTextarea(afterTa); };
        afterWrap.appendChild(afterTa);
        body.appendChild(afterWrap);
      } else if (b.type === 'matching') {
        const heads = document.createElement('div');
        heads.className = 'poetry-row';
        heads.style.marginBottom = '6px';
        heads.innerHTML = `
          <input type="text" class="input" placeholder="عنوان القائمة (أ)" value="${esc(b.headA || '')}" />
          <input type="text" class="input" placeholder="عنوان القائمة (ب)" value="${esc(b.headB || '')}" />
          <span></span>
        `;
        const hInps = heads.querySelectorAll('input');
        hInps[0].oninput = () => { b.headA = hInps[0].value; };
        hInps[1].oninput = () => { b.headB = hInps[1].value; };
        body.appendChild(heads);

        const listDiv = document.createElement('div');
        listDiv.style.cssText = 'display:flex;flex-direction:column;gap:6px;margin-bottom:6px;';
        (b.pairs || []).forEach((pr, pIdx) => {
          const row = document.createElement('div');
          row.className = 'poetry-row';
          const taA = createAutoGrowTa(pr.a || '', `عنصر ${pIdx + 1} (أ)`);
          const taB = createAutoGrowTa(pr.b || '', `مقابل ${pIdx + 1} (ب)`);
          taA.oninput = () => { pr.a = taA.value; autoGrowTextarea(taA); };
          taB.oninput = () => { pr.b = taB.value; autoGrowTextarea(taB); };
          const dBtn = document.createElement('button');
          dBtn.type = 'button';
          dBtn.className = 'q-ctrl-btn danger';
          dBtn.textContent = '✕';
          dBtn.onclick = () => {
            b.pairs.splice(pIdx, 1);
            renderModalBlocks();
          };
          row.appendChild(taA);
          row.appendChild(taB);
          row.appendChild(dBtn);
          listDiv.appendChild(row);
        });
        body.appendChild(listDiv);

        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'btn-outline-sm';
        addBtn.textContent = '+ إضافة زوج مطابقة';
        addBtn.onclick = () => {
          b.pairs.push({ a: '', b: '' });
          renderModalBlocks();
        };
        body.appendChild(addBtn);
      }

      card.appendChild(body);
      wrap.appendChild(card);
    });
    refreshAutoGrowTextareas(wrap);
  }

  // ==================== نافذة إضافة/تعديل سؤال ====================
  function renderSymbolButtons() {
    const syms = window.ExamSymbols.categories[state.activeSymbolCat] || [];
    const wrap = $('symbolButtons');
    wrap.innerHTML = syms.map((s) => `
      <button type="button" class="sym-btn" data-ins="${esc(s.insert)}">${esc(s.label)}</button>
    `).join('');

    wrap.querySelectorAll('.sym-btn').forEach((btn) => {
      btn.onclick = () => {
        const ins = btn.dataset.ins || '';
        if (ins === '[u:]') {
          applyUnderlineToActiveInput();
          return;
        }
        if (ins === '[b:]') {
          applyBoldToActiveInput();
          return;
        }
        if (ins.startsWith('[frac:')) {
          openEquationModal({ mode: 'cursor', blockType: 'equation', initialTab: 'fraction' });
          return;
        }
        if (ins.startsWith('[sqrt:') || ins.startsWith('[nthroot:')) {
          openEquationModal({ mode: 'cursor', blockType: 'equation', initialTab: 'root' });
          return;
        }
        if (ins.startsWith('[int:') || ins.startsWith('[sum:') || ins.startsWith('[lim:')) {
          openEquationModal({ mode: 'cursor', blockType: 'equation', initialTab: 'calculus' });
          return;
        }
        if (ins.startsWith('[matrix:') || ins.startsWith('[det:')) {
          var isDetSym = ins.startsWith('[det:');
          var is3x3Sym = ins.split(';').length >= 3;
          openEquationModal({
            mode: 'cursor',
            blockType: 'equation',
            initialTab: 'matrix',
            matMode: isDetSym ? 'det' : 'matrix',
            matSize: is3x3Sym ? '3x3' : '2x2'
          });
          return;
        }
        if (ins.startsWith('[sys:')) {
          openEquationModal({ mode: 'cursor', blockType: 'equation', initialTab: 'system' });
          return;
        }
        const target = state.lastFocusedInput && document.body.contains(state.lastFocusedInput)
          ? state.lastFocusedInput
          : $('qText');
        insertAtCursor(target, ins);
      };
    });
  }

  function renderDynamicQuestionFields(type, data = {}) {
    const container = $('qDynamicContainer');
    container.innerHTML = '';

    if (type === 'essay') {
      state.modalDynItems = [];
      return;
    }

    if (type === 'quran') {
      container.innerHTML = `
        <div class="form-group full">
          <label class="field-label">نص الآية القرآنية أو الحديث الشريف</label>
          <textarea id="qQuranText" class="textarea" rows="2" enterkeyhint="enter" placeholder="قال تعالى: ﴿ ... ﴾">${esc(data.quranText || '')}</textarea>
        </div>
        <div class="sub-opts-box after-text-box" style="margin-inline-start:0;margin-top:6px;">
          <label class="field-label" style="font-size:11.5px;">📝 نص أسفل الآية / الحديث (اختياري):</label>
          <textarea id="qAfterText" class="textarea sub-opt-ta" rows="2" enterkeyhint="enter" placeholder="مثال: أعرب ما تحته خط... أو استخرج مما سبق...">${esc(data.afterText || '')}</textarea>
        </div>
      `;
    }

    if (type === 'passage') {
      container.innerHTML = `
        <div class="form-group full">
          <label class="field-label">نص القطعة الخارجية (Reading Passage)</label>
          <textarea id="qPassageText" class="textarea" rows="4" enterkeyhint="enter" placeholder="اكتب أو الصق نص القطعة هنا...">${esc(data.passageText || '')}</textarea>
        </div>
      `;
    }

    if (type === 'poetry') {
      const lines = (data.poetryLines && data.poetryLines.length)
        ? data.poetryLines
        : [{ sadr: '', ajuz: '' }];

      const poetryBlock = document.createElement('div');
      poetryBlock.innerHTML = `
        <label class="field-label">الأبيات الشعرية (الشطر الأول / الشطر الثاني)</label>
        <div id="poetryLinesWrap" style="display:flex; flex-direction:column; gap:6px; margin:6px 0;"></div>
        <button type="button" id="btnAddPoetryLine" class="btn-outline-sm">+ إضافة بيت شعري</button>
      `;
      container.appendChild(poetryBlock);

      const addPoetryRow = (sadr = '', ajuz = '') => {
        const row = document.createElement('div');
        row.className = 'poetry-row';
        const taSadr = createAutoGrowTa(sadr, 'صدر البيت', 'poetry-sadr');
        const taAjuz = createAutoGrowTa(ajuz, 'عجز البيت', 'poetry-ajuz');
        taSadr.oninput = () => autoGrowTextarea(taSadr);
        taAjuz.oninput = () => autoGrowTextarea(taAjuz);
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'q-ctrl-btn danger';
        delBtn.textContent = '✕';
        delBtn.onclick = () => row.remove();
        row.appendChild(taSadr);
        row.appendChild(taAjuz);
        row.appendChild(delBtn);
        $('poetryLinesWrap').appendChild(row);
        autoGrowTextarea(taSadr);
        autoGrowTextarea(taAjuz);
      };

      lines.forEach((l) => addPoetryRow(l.sadr, l.ajuz));
      $('btnAddPoetryLine').onclick = () => addPoetryRow();

      const pAfterWrap = document.createElement('div');
      pAfterWrap.className = 'sub-opts-box after-text-box';
      pAfterWrap.style.cssText = 'margin-inline-start:0;margin-top:8px;';
      pAfterWrap.innerHTML = `
        <label class="field-label" style="font-size:11.5px;">📝 نص أسفل الأبيات (اختياري):</label>
        <textarea id="qAfterText" class="textarea sub-opt-ta" rows="2" enterkeyhint="enter" placeholder="مثال: انطلق من قول الشاعر، واكتب بأسلوبك مقالة عن حب الوطن...">${esc(data.afterText || '')}</textarea>
      `;
      poetryBlock.appendChild(pAfterWrap);
    }

    const listTitleMap = {
      branches: 'الفروع (أ، ب، ج ...)',
      mcq: 'فقرات الاختيارات المتعددة',
      tf: 'عبارات الصح والخطأ',
      fill: 'جمل الفراغات',
      definitions: 'المصطلحات / التعاريف (تُعرض على شكل نقاط في سطر أفقي)',
      poetry: 'الأسئلة المطلوبة حول الأبيات',
      quran: 'المطاليب حول الآية أو الحديث',
      passage: 'أسئلة القطعة الخارجية'
    };

    const itemsWrap = document.createElement('div');
    itemsWrap.innerHTML = `
      <label class="field-label" style="margin-top:6px; display:block;">${listTitleMap[type] || 'الفقرات'}</label>
      <div id="dynItemsList" style="display:flex; flex-direction:column; gap:8px; margin:6px 0;"></div>
      <button type="button" id="btnAddDynItem" class="btn-outline-sm">${type === 'definitions' ? '+ إضافة مصطلح / تعريف' : '+ إضافة فقرة / فرع'}</button>
    `;
    container.appendChild(itemsWrap);

    state.modalDynItems = (data.items && data.items.length)
      ? data.items.map(itemToObj)
      : (type === 'definitions'
        ? [itemToObj(''), itemToObj(''), itemToObj(''), itemToObj('')]
        : [itemToObj(''), itemToObj('')]);

    const useBranchLabels = !['mcq', 'tf', 'fill', 'definitions'].includes(type);
    const isLTRNow = (getCurrentExam() && getCurrentExam().dir === 'ltr');
    const branchLettersNow = isLTRNow
      ? window.ExamTemplates.englishBranchLetters
      : window.ExamTemplates.arabicBranchLetters;

    const renderDynItemsList = () => {
      const listWrap = $('dynItemsList');
      if (!listWrap) return;
      listWrap.innerHTML = '';
      state.modalDynItems.forEach((itemObj, idx) => {
        const lbl = useBranchLabels
          ? ((itemObj.label && itemObj.label.trim()) ? itemObj.label.trim() : String(branchLettersNow[idx] || `${idx + 1}`))
          : `${idx + 1}`;
        const card = buildEditableItemCard({
          label: lbl,
          editableLabel: useBranchLabels,
          itemObj,
          placeholder: type === 'definitions'
            ? 'اكتب المصطلح / التعريف هنا... (مثال: البناء الضوئي)'
            : 'اكتب نص الفقرة هنا... (يمكنك النزول لسطر جديد ↵)',
          allowSubOptions: type !== 'definitions',
          extraTaClass: 'dyn-item-input',
          onDelete: () => {
            if (useBranchLabels) {
              freezeBranchLabels(state.modalDynItems, branchLettersNow);
            }
            state.modalDynItems.splice(idx, 1);
            renderDynItemsList();
          },
          onRerender: () => renderDynItemsList()
        });
        listWrap.appendChild(card);
      });
      refreshAutoGrowTextareas(listWrap);
    };

    renderDynItemsList();
    $('btnAddDynItem').onclick = () => {
      const nextObj = itemToObj('');
      if (useBranchLabels) {
        nextObj.label = getNextBranchLabel(state.modalDynItems, branchLettersNow);
      }
      state.modalDynItems.push(nextObj);
      renderDynItemsList();
    };

    container.querySelectorAll('#qQuranText, #qPassageText, #qAfterText').forEach((el) => {
      el.onfocus = () => { state.lastFocusedInput = el; };
    });
    refreshAutoGrowTextareas(container);
  }

  function openQuestionModal(existing = null) {
    const exam = getCurrentExam();
    state.editingQuestionId = existing ? existing.id : null;
    $('modalTitle').textContent = existing ? 'تعديل السؤال' : 'إضافة سؤال جديد';

    if (exam.subject === 'الفيزياء') state.activeSymbolCat = 'physics';
    else if (exam.subject === 'الكيمياء') state.activeSymbolCat = 'chemistry';
    else if (exam.subject === 'اللغة العربية' || exam.subject === 'التربية الإسلامية') state.activeSymbolCat = 'arabic';
    else state.activeSymbolCat = 'math';

    document.querySelectorAll('.sym-tab[data-sym-cat]').forEach((t) => {
      t.classList.toggle('active', t.dataset.symCat === state.activeSymbolCat);
    });
    renderSymbolButtons();

    const type = existing ? existing.type : 'essay';
    $('qType').value = type;
    $('qMarks').value = (existing && existing.marks !== undefined && existing.marks !== null) ? existing.marks : 20;
    $('qText').value = existing ? (existing.text || '') : '';
    state.lastFocusedInput = $('qText');

    state.modalQuestionImage = existing ? (existing.image || '') : '';
    $('qImageSize').value = existing ? (existing.imageSize || 'medium') : 'medium';
    updateModalImagePreview();

    state.modalBlocks = existing && Array.isArray(existing.blocks)
      ? JSON.parse(JSON.stringify(existing.blocks))
      : [];
    renderModalBlocks();

    renderDynamicQuestionFields(type, existing || {});
    $('questionModal').classList.remove('hidden');
    refreshAutoGrowTextareas($('questionModal'));
  }

  function updateModalImagePreview() {
    if (state.modalQuestionImage) {
      $('qImagePreview').src = state.modalQuestionImage;
      $('qImagePreviewWrap').classList.remove('hidden');
      $('btnRemoveQImage').classList.remove('hidden');
    } else {
      $('qImagePreviewWrap').classList.add('hidden');
      $('btnRemoveQImage').classList.add('hidden');
    }
  }

  function closeQuestionModal() {
    $('questionModal').classList.add('hidden');
  }

  function saveQuestionFromModal() {
    const exam = getCurrentExam();
    if (!exam) return;

    const type = $('qType').value;
    const text = $('qText').value.trim();
    const marks = Number($('qMarks').value) || 0;

    const items = (state.modalDynItems || [])
      .map(compactItemForSave)
      .filter(Boolean);

    const poetryLines = [...document.querySelectorAll('.poetry-row')]
      .filter((r) => r.querySelector('.poetry-sadr'))
      .map((r) => ({
        sadr: r.querySelector('.poetry-sadr').value.trim(),
        ajuz: r.querySelector('.poetry-ajuz').value.trim()
      }))
      .filter((l) => l.sadr || l.ajuz);

    const quranText = $('qQuranText') ? $('qQuranText').value.trim() : '';
    const passageText = $('qPassageText') ? $('qPassageText').value.trim() : '';
    const afterText = $('qAfterText') ? $('qAfterText').value.trim() : '';
    const blocks = JSON.parse(JSON.stringify(state.modalBlocks || [])).map((b) => {
      if (b && (b.type === 'points' || b.type === 'branches' || b.type === 'mcq' || b.type === 'definitions') && Array.isArray(b.items)) {
        b.items = b.items.map(compactItemForSave).filter(Boolean);
      }
      return b;
    });

    const hasBlockContent = blocks.some((b) => {
      if (!b) return false;
      if (b.type === 'lines') return true;
      if ((b.text && String(b.text).trim()) || (b.beforeText && String(b.beforeText).trim()) || (b.afterText && String(b.afterText).trim())) return true;
      if (Array.isArray(b.items) && b.items.some((it) => {
        const o = itemToObj(it);
        return o.text.trim() || o.afterText.trim() || o.subPoints.some((s) => s.trim()) || o.subOptions.some((s) => s.trim()) || o.subPoetry.some((l) => l.sadr.trim() || l.ajuz.trim()) || (typeof o.subQuran === 'string' && o.subQuran.trim()) || o.subEquations.some((s) => s.trim());
      })) return true;
      if (Array.isArray(b.lines) && b.lines.some((l) => (l.sadr && l.sadr.trim()) || (l.ajuz && l.ajuz.trim()))) return true;
      if (Array.isArray(b.pairs) && b.pairs.some((p) => (p.a && p.a.trim()) || (p.b && p.b.trim()))) return true;
      if (Array.isArray(b.rows) && b.rows.some((r) => Array.isArray(r) && r.some((c) => String(c || '').trim()))) return true;
      if (b.src || b.svgDataUrl) return true;
      return false;
    });

    if (!text && !afterText && !items.length && !poetryLines.length && !quranText && !passageText && !state.modalQuestionImage && !hasBlockContent) {
      showToast('يرجى كتابة نص السؤال أو إضافة فروع أو نقاط أو أداة واحدة على الأقل');
      $('qText').focus();
      return;
    }

    const qObj = {
      id: state.editingQuestionId || uid('q'),
      type,
      marks,
      text,
      items,
      poetryLines,
      quranText,
      passageText,
      afterText,
      image: state.modalQuestionImage,
      imageSize: $('qImageSize').value,
      blocks
    };

    if (state.editingQuestionId) {
      const idx = exam.questions.findIndex((q) => q.id === state.editingQuestionId);
      if (idx !== -1) exam.questions[idx] = qObj;
    } else {
      exam.questions.push(qObj);
    }

    exam.updatedAt = new Date().toISOString().slice(0, 10);
    persistExams();
    closeQuestionModal();
    renderQuestionsList();
    showToast(state.editingQuestionId ? 'تم تحديث السؤال' : 'تمت إضافة السؤال');
  }

  // ==================== إدارة عناوين الأقسام (قواعد، أدب، إملاء، تعبير...) ====================
  function setSectionResetMode(resetFlag) {
    state.secResetNumbering = !!resetFlag;
    document.querySelectorAll('#secNumberingControl [data-sec-reset]').forEach((b) => {
      b.classList.toggle('active', (b.dataset.secReset === 'true') === state.secResetNumbering);
    });
  }

  function openSectionModal(existing = null) {
    state.editingSectionId = existing ? existing.id : null;
    $('sectionModalTitle').textContent = existing ? 'تعديل القسم' : 'إضافة قسم جديد';
    $('secTitle').value = existing ? (existing.title || '') : '';
    $('secMarks').value = (existing && Number(existing.marks) > 0) ? existing.marks : '';
    setSectionResetMode(existing ? !!existing.resetNumbering : false);

    const curTitle = $('secTitle').value.trim();
    document.querySelectorAll('.section-preset-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.secPreset === curTitle);
    });

    $('sectionModal').classList.remove('hidden');
    setTimeout(() => { if ($('secTitle')) $('secTitle').focus(); }, 60);
  }

  function closeSectionModal() {
    $('sectionModal').classList.add('hidden');
  }

  function saveSectionFromModal() {
    const exam = getCurrentExam();
    if (!exam) return;
    const title = ($('secTitle').value || '').trim();
    const marksVal = $('secMarks').value === '' ? 0 : (Number($('secMarks').value) || 0);

    if (!title) {
      showToast('يرجى كتابة اسم القسم أو اختياره من القائمة الجاهزة');
      $('secTitle').focus();
      return;
    }

    const secObj = {
      id: state.editingSectionId || uid('sec'),
      type: 'section',
      title,
      marks: marksVal > 0 ? marksVal : 0,
      resetNumbering: !!state.secResetNumbering
    };

    if (state.editingSectionId) {
      const idx = exam.questions.findIndex((q) => q.id === state.editingSectionId);
      if (idx !== -1) exam.questions[idx] = secObj;
    } else {
      exam.questions.push(secObj);
    }

    exam.updatedAt = new Date().toISOString().slice(0, 10);
    persistExams();
    closeSectionModal();
    renderQuestionsList();
    showToast(state.editingSectionId ? 'تم تحديث القسم' : 'تمت إضافة القسم');
  }

  // ==================== محرر المعادلات البصري بدون أكواد ====================
  function setEqMainTab(tab) {
    state.activeEqMain = tab;
    document.querySelectorAll('[data-eq-main]').forEach(function (t) {
      t.classList.toggle('active', t.dataset.eqMain === tab);
    });
    document.querySelectorAll('.eq-main-panel').forEach(function (p) {
      p.classList.toggle('active', p.id === 'eqMainPanel-' + tab);
    });
    if (tab === 'iraq') renderIraqTemplates();
    if (tab === 'symbols') renderEqTabButtons();
  }

  function setEqBuilderTab(tab) {
    state.activeEqBuilder = tab;
    document.querySelectorAll('[data-eq-builder]').forEach(function (t) {
      t.classList.toggle('active', t.dataset.eqBuilder === tab);
    });
    document.querySelectorAll('.eq-builder-panel').forEach(function (p) {
      p.classList.toggle('active', p.id === 'eqPanel-' + tab);
    });
    if (tab === 'fraction' && $('eqFracNum')) {
      state.eqActiveSlotInput = $('eqFracNum');
    } else if (tab === 'root' && $('eqRootBody')) {
      state.eqActiveSlotInput = $('eqRootBody');
    }
  }

  function syncEqInputFromTokens() {
    var inp = $('eqInput');
    if (!inp) return;
    inp.value = state.eqTokens.join('');
    renderEqTokensBar();
    updateEqPreview();
  }

  function renderEqTokensBar() {
    var bar = $('eqTokensBar');
    if (!bar) return;
    if (!state.eqTokens.length) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    bar.classList.remove('hidden');
    bar.innerHTML = state.eqTokens.map(function (tok, idx) {
      var preview = window.ExamSymbols.formatRichText(tok.trim() || tok);
      return '<button type="button" class="eq-token-chip" data-tok-idx="' + idx + '" title="اضغط لحذف هذا الجزء"><span class="eq-tok-val" dir="ltr">' + preview + '</span><span class="eq-tok-x">×</span></button>';
    }).join('');

    bar.querySelectorAll('.eq-token-chip').forEach(function (btn) {
      btn.onclick = function () {
        var idx = Number(btn.dataset.tokIdx);
        state.eqHistory.push(state.eqTokens.slice());
        if (state.eqHistory.length > 40) state.eqHistory.shift();
        state.eqTokens.splice(idx, 1);
        syncEqInputFromTokens();
      };
    });
  }

  function pushEqPart(part) {
    if (!part) return;
    state.eqHistory.push(state.eqTokens.slice());
    if (state.eqHistory.length > 40) state.eqHistory.shift();
    state.eqTokens.push(part);
    syncEqInputFromTokens();
  }

  function buildPendingVisualPart() {
    if (state.activeEqMain !== 'build') return '';
    if (state.activeEqBuilder === 'fraction') {
      var num = ($('eqFracNum') ? $('eqFracNum').value : '').trim();
      var den = ($('eqFracDen') ? $('eqFracDen').value : '').trim();
      if (num || den) return '[frac:' + (num || '1') + '|' + (den || '1') + ']';
    } else if (state.activeEqBuilder === 'root') {
      var deg = ($('eqRootDeg') ? $('eqRootDeg').value : '').trim();
      var body = ($('eqRootBody') ? $('eqRootBody').value : '').trim();
      if (body) return (deg && deg !== '2') ? '[nthroot:' + deg + '|' + body + ']' : '[sqrt:' + body + ']';
    } else if (state.activeEqBuilder === 'power') {
      var base = ($('eqPowBase') ? $('eqPowBase').value : '').trim();
      var exp = ($('eqPowExp') ? $('eqPowExp').value : '').trim();
      if (state.eqPowMode === 'vec') {
        if (base) return '[vec:' + base + ']';
      } else if (base && exp) {
        return state.eqPowMode === 'sub' ? (base + '_[' + exp + ']') : (base + '^[' + exp + ']');
      }
    } else if (state.activeEqBuilder === 'calculus') {
      var low = ($('eqCalcLow') ? $('eqCalcLow').value : '').trim();
      var high = ($('eqCalcHigh') ? $('eqCalcHigh').value : '').trim();
      var expr = ($('eqCalcExpr') ? $('eqCalcExpr').value : '').trim();
      if (expr) {
        if (state.eqCalcMode === 'lim') return '[lim:' + (low || 'x→0') + '|' + expr + ']';
        return '[' + state.eqCalcMode + ':' + low + '|' + high + '|' + expr + ']';
      }
    } else if (state.activeEqBuilder === 'special') {
      var sa = ($('eqSpecA') ? $('eqSpecA').value : '').trim();
      var sb = ($('eqSpecB') ? $('eqSpecB').value : '').trim();
      if (state.eqSpecMode === 'abs' && sb) return '[abs:' + sb + ']';
      if (state.eqSpecMode === 'log' && sb) return '[log:' + sa + '|' + sb + ']';
      if ((state.eqSpecMode === 'comb' || state.eqSpecMode === 'perm') && (sa || sb)) {
        return '[' + state.eqSpecMode + ':' + (sa || 'n') + '|' + (sb || 'r') + ']';
      }
    } else if (state.activeEqBuilder === 'matrix') {
      var dims = getMatrixDims(state.eqMatSize);
      var rowsOut = [];
      var hasAny = false;
      for (var mr = 0; mr < dims.rows; mr++) {
        var rowVals = [];
        for (var mc = 0; mc < dims.cols; mc++) {
          var cellEl = $('eqMat' + mr + mc);
          var v = cellEl ? cellEl.value.trim() : '';
          if (v) hasAny = true;
          rowVals.push(v || '0');
        }
        rowsOut.push(rowVals.join(','));
      }
      if (hasAny) {
        var tag = state.eqMatMode === 'det' ? 'det' : 'matrix';
        return '[' + tag + ':' + rowsOut.join(';') + ']';
      }
    } else if (state.activeEqBuilder === 'system') {
      var sCount = state.eqSysRows === 3 ? 3 : 2;
      var sRows = [];
      for (var sr = 0; sr < sCount; sr++) {
        var sEl = $('eqSysRow' + sr);
        var sv = sEl ? sEl.value.trim() : '';
        if (sv) sRows.push(sv);
      }
      if (sRows.length) {
        var pref = (state.eqSysMode === 'piecewise' && $('eqSysPrefix')) ? $('eqSysPrefix').value.trim() : '';
        return (pref ? (pref + ' ') : '') + '[sys:' + sRows.join(';') + ']';
      }
    } else if (state.activeEqBuilder === 'chem') {
      if (state.eqChemMode === 'iso') {
        var mass = ($('eqIsoMass') ? $('eqIsoMass').value : '').trim();
        var atomic = ($('eqIsoAtomic') ? $('eqIsoAtomic').value : '').trim();
        var sym = ($('eqIsoSym') ? $('eqIsoSym').value : '').trim();
        if (sym) return '[iso:' + mass + '|' + atomic + '|' + sym + ']';
      } else {
        var top = ($('eqChemTop') ? $('eqChemTop').value : '').trim();
        var bot = ($('eqChemBot') ? $('eqChemBot').value : '').trim();
        if (top || bot) {
          if (state.eqChemMode === 'rev') return ' [rev:' + top + '|' + bot + '] ';
          return bot ? (' [arrow:' + top + '|' + bot + '] ') : (' [arrow:' + top + '] ');
        }
      }
    }
    return '';
  }

  function getMatrixDims(sizeKey) {
    if (sizeKey === '3x3') return { rows: 3, cols: 3 };
    if (sizeKey === '2x3') return { rows: 2, cols: 3 };
    if (sizeKey === '3x2') return { rows: 3, cols: 2 };
    return { rows: 2, cols: 2 };
  }

  function renderMatrixInputs(preserveValues) {
    var box = $('eqMatrixInputs');
    if (!box) return;
    var saved = {};
    if (preserveValues) {
      box.querySelectorAll('input[data-mr][data-mc]').forEach(function (inp) {
        saved[inp.dataset.mr + '_' + inp.dataset.mc] = inp.value;
      });
    }
    var isDet = state.eqMatMode === 'det';
    if (isDet && (state.eqMatSize === '2x3' || state.eqMatSize === '3x2')) {
      state.eqMatSize = '3x3';
    }
    document.querySelectorAll('[data-mat-mode]').forEach(function (x) {
      x.classList.toggle('active', x.dataset.matMode === state.eqMatMode);
    });
    document.querySelectorAll('[data-mat-size]').forEach(function (btn) {
      var sz = btn.dataset.matSize;
      var nonSquare = (sz === '2x3' || sz === '3x2');
      btn.classList.toggle('hidden', isDet && nonSquare);
      btn.classList.toggle('active', sz === state.eqMatSize);
    });

    var dims = getMatrixDims(state.eqMatSize);
    var placeholders = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'];
    box.classList.toggle('cols-3', dims.cols === 3);
    box.classList.toggle('cols-2', dims.cols !== 3);
    box.classList.toggle('is-det', isDet);
    box.classList.toggle('is-matrix', !isDet);

    var html = '';
    var pIdx = 0;
    for (var r = 0; r < dims.rows; r++) {
      for (var c = 0; c < dims.cols; c++) {
        var ph = placeholders[pIdx++] || ('a' + (r + 1) + (c + 1));
        var val = preserveValues ? (saved[r + '_' + c] || '') : '';
        html += '<input type="text" id="eqMat' + r + c + '" class="input eq-slot-input" dir="ltr" data-mr="' + r + '" data-mc="' + c + '" placeholder="' + ph + '" value="' + esc(val) + '" />';
      }
    }
    box.innerHTML = html;
    box.querySelectorAll('input').forEach(function (el) {
      el.onfocus = function () { state.eqActiveSlotInput = el; };
      el.oninput = updateEqPreview;
    });
  }

  function updateSystemPanelUI() {
    var isPw = state.eqSysMode === 'piecewise';
    document.querySelectorAll('[data-sys-mode]').forEach(function (x) {
      x.classList.toggle('active', x.dataset.sysMode === state.eqSysMode);
    });
    document.querySelectorAll('[data-sys-rows]').forEach(function (x) {
      x.classList.toggle('active', Number(x.dataset.sysRows) === state.eqSysRows);
    });
    if ($('eqSysPrefixGroup')) $('eqSysPrefixGroup').classList.toggle('hidden', !isPw);
    if ($('eqSysRow2')) $('eqSysRow2').classList.toggle('hidden', state.eqSysRows !== 3);
    if ($('eqSysRow0')) $('eqSysRow0').placeholder = isPw ? 'الشطر 1 — مثال: x² + 1 , x ≥ 0' : 'السطر 1 — مثال: 2x + y = 5';
    if ($('eqSysRow1')) $('eqSysRow1').placeholder = isPw ? 'الشطر 2 — مثال: 2x - 1 , x < 0' : 'السطر 2 — مثال: x - y = 1';
    if ($('eqSysRow2')) $('eqSysRow2').placeholder = isPw ? 'الشطر 3 — مثال: 0 , x = 0' : 'السطر 3 — مثال: x + 2y = 4';
  }

  function clearVisualBuilderFields() {
    [
      'eqFracNum', 'eqFracDen', 'eqRootDeg', 'eqRootBody', 'eqPowBase', 'eqPowExp',
      'eqCalcLow', 'eqCalcHigh', 'eqCalcExpr', 'eqSpecA', 'eqSpecB',
      'eqSysRow0', 'eqSysRow1', 'eqSysRow2',
      'eqChemTop', 'eqChemBot', 'eqIsoMass', 'eqIsoAtomic', 'eqIsoSym', 'eqPlainAddInput'
    ].forEach(function (id) {
      if ($(id)) $(id).value = '';
    });
    if ($('eqMatrixInputs')) {
      $('eqMatrixInputs').querySelectorAll('input').forEach(function (inp) { inp.value = ''; });
    }
  }

  function renderIraqTemplates() {
    var wrap = $('eqIraqList');
    if (!wrap) return;
    var all = window.ExamSymbols.iraqTemplates || {};
    var list = all[state.activeEqIraqCat] || all.math || [];
    wrap.innerHTML = list.map(function (item, idx) {
      return (
        '<button type="button" class="eq-iraq-card" data-iraq-idx="' + idx + '">' +
          '<div class="eq-iraq-title">' + esc(item.title) + '</div>' +
          '<div class="eq-iraq-preview" dir="ltr">' + window.ExamSymbols.formatRichText(item.formula) + '</div>' +
        '</button>'
      );
    }).join('');

    wrap.querySelectorAll('.eq-iraq-card').forEach(function (btn) {
      btn.onclick = function () {
        var idx = Number(btn.dataset.iraqIdx);
        var item = list[idx];
        if (!item) return;
        pushEqPart(item.formula);
        showToast('تمت إضافة: ' + item.title);
      };
    });
  }

  function renderEqTabButtons() {
    var tabs = window.ExamSymbols.equationTabs || {};
    var list = tabs[state.activeEqTab] || tabs.math || [];
    var wrap = $('eqSymbolButtons');
    if (!wrap) return;
    wrap.innerHTML = list.map(function (s) {
      return '<button type="button" class="sym-btn" data-eq-ins="' + esc(s.insert) + '">' + esc(s.label) + '</button>';
    }).join('');

    wrap.querySelectorAll('.sym-btn').forEach(function (btn) {
      btn.onclick = function () {
        pushEqPart(btn.dataset.eqIns);
      };
    });
  }

  function updateEqPreview() {
    var saved = ($('eqInput') ? $('eqInput').value : '').trim();
    var pending = buildPendingVisualPart();
    var combined = saved && pending ? (saved + ' ' + pending) : (saved || pending);
    $('eqPreviewBox').innerHTML = combined
      ? window.ExamSymbols.formatRichText(combined)
      : '<span style="color:#94A3B8;font-size:13px;">اضغط على الأرقام أو القوالب أو أدخل البسط والمقام لتظهر المعادلة هنا مباشرة...</span>';
  }

  function tokenizeEquation(str) {
    if (!str) return [];
    const tokens = [];
    const ops = [' + ', ' - ', ' × ', ' ÷ ', ' = ', ' ± ', ' → ', ' ⇌ ', ' ≤ ', ' ≥ ', ' ≠ ', ' ≈ ', ' ⇔ ', ' ⇒ '];
    let i = 0;
    let buf = '';
    const flushBuf = () => {
      if (buf) {
        tokens.push(buf);
        buf = '';
      }
    };
    while (i < str.length) {
      let matchedOp = '';
      for (let k = 0; k < ops.length; k++) {
        if (str.startsWith(ops[k], i)) {
          matchedOp = ops[k];
          break;
        }
      }
      if (matchedOp) {
        flushBuf();
        tokens.push(matchedOp);
        i += matchedOp.length;
        continue;
      }
      if (str[i] === '[' || ((str[i] === '^' || str[i] === '_') && str[i + 1] === '[')) {
        flushBuf();
        let j = str[i] === '[' ? i : i + 1;
        let depth = 0;
        while (j < str.length) {
          if (str[j] === '[') depth++;
          else if (str[j] === ']') {
            depth--;
            if (depth === 0) {
              j++;
              break;
            }
          }
          j++;
        }
        tokens.push(str.slice(i, j));
        i = j;
        continue;
      }
      buf += str[i];
      i++;
    }
    flushBuf();
    return tokens;
  }

  function openEquationModal(opts) {
    opts = opts || {};
    state.eqTarget = {
      mode: opts.mode || 'cursor',
      blockIdx: (opts.blockIdx !== undefined ? opts.blockIdx : null),
      blockType: opts.blockType || 'equation',
      targetEl: opts.targetEl || null,
      onSave: typeof opts.onSave === 'function' ? opts.onSave : null
    };
    state.eqHistory = [];
    state.eqTokens = [];
    if (opts.matMode) state.eqMatMode = opts.matMode;
    if (opts.matSize) state.eqMatSize = opts.matSize;
    renderMatrixInputs(false);
    updateSystemPanelUI();
    clearVisualBuilderFields();
    if ($('eqRawBox')) $('eqRawBox').classList.add('hidden');

    var curExam = getCurrentExam();
    var subj = curExam ? (curExam.subject || '') : '';
    var defaultCat = 'math';
    if (opts.blockType === 'chemistry' || subj.indexOf('كيمياء') !== -1) defaultCat = 'chemistry';
    else if (subj.indexOf('فيزياء') !== -1) defaultCat = 'physics';

    state.activeEqTab = defaultCat;
    state.activeEqIraqCat = defaultCat;
    document.querySelectorAll('[data-eq-tab]').forEach(function (t) {
      t.classList.toggle('active', t.dataset.eqTab === state.activeEqTab);
    });
    document.querySelectorAll('[data-iraq-cat]').forEach(function (t) {
      t.classList.toggle('active', t.dataset.iraqCat === state.activeEqIraqCat);
    });
    renderEqTabButtons();
    renderIraqTemplates();

    $('eqModalTitle').textContent = state.eqTarget.blockType === 'chemistry'
      ? 'محرر المعادلات الكيميائية'
      : 'محرر المعادلات السريع (رياضيات • فيزياء • كيمياء)';
    $('btnInsertEq').textContent = state.eqTarget.mode === 'editBlock'
      ? 'حفظ تعديل المعادلة'
      : (state.eqTarget.mode === 'newBlock'
          ? 'إضافة ككتلة معادلة'
          : (state.eqTarget.mode === 'subEq' ? (opts.subEqActionLabel || 'حفظ المعادلة في الفرع') : 'إدراج المعادلة في النص'));

    var initText = (opts.initialText || '').trim();
    var singleFrac = initText.match(/^\[frac:([^|\[\]]+)\|([^\[\]]+)\]$/);
    if (singleFrac) {
      $('eqInput').value = '';
      $('eqFracNum').value = singleFrac[1];
      $('eqFracDen').value = singleFrac[2];
      setEqMainTab('build');
      setEqBuilderTab('fraction');
    } else {
      if (initText) state.eqTokens = tokenizeEquation(initText);
      $('eqInput').value = initText;
      if (opts.blockType === 'chemistry') {
        setEqMainTab('iraq');
      } else {
        setEqMainTab('build');
        setEqBuilderTab(opts.initialTab || 'fraction');
      }
    }

    renderEqTokensBar();
    updateEqPreview();
    $('equationModal').classList.remove('hidden');
  }

  // ==================== استوديو الرسم الهندسي التفاعلي ====================
  function getSelectedGeoShape() {
    if (!state.geoScene || !state.geoScene.shapes.length) return null;
    const idx = Math.max(0, Math.min(state.geoScene.selectedShapeIndex || 0, state.geoScene.shapes.length - 1));
    state.geoScene.selectedShapeIndex = idx;
    return state.geoScene.shapes[idx];
  }

  function renderGeometryCanvasOnly() {
    const wrap = $('geoCanvasWrap');
    if (!wrap || !state.geoScene) return;
    wrap.innerHTML = window.ExamGeometry.buildSceneSVG(state.geoScene, true);
  }

  function renderGeometryStudio() {
    if (!state.geoScene) return;
    const scene = state.geoScene;
    const shape = getSelectedGeoShape();

    // شريط الأشكال في المشهد
    const shapesBar = $('geoShapesBar');
    shapesBar.innerHTML = scene.shapes.map((sh, idx) => `
      <div class="geo-shape-chip ${idx === scene.selectedShapeIndex ? 'active' : ''}" data-sel-shape="${idx}">
        <span>${esc(sh.name || ('شكل ' + (idx + 1)))}</span>
        ${scene.shapes.length > 1 ? `<button type="button" class="geo-shape-del" data-del-shape="${idx}" title="حذف الشكل">✕</button>` : ''}
      </div>
    `).join('');

    shapesBar.querySelectorAll('[data-sel-shape]').forEach((chip) => {
      chip.onclick = (e) => {
        if (e.target.dataset.delShape !== undefined) return;
        scene.selectedShapeIndex = Number(chip.dataset.selShape);
        renderGeometryStudio();
      };
    });
    shapesBar.querySelectorAll('[data-del-shape]').forEach((btn) => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const di = Number(btn.dataset.delShape);
        if (scene.shapes.length <= 1) return;
        scene.shapes.splice(di, 1);
        scene.selectedShapeIndex = Math.max(0, scene.selectedShapeIndex - 1);
        renderGeometryStudio();
      };
    });

    // رسم اللوحة
    renderGeometryCanvasOnly();

    // خيارات المشهد والشكل
    const curAlign = scene.align || 'center';
    $('geoGridToggle').checked = !!scene.showGridOnExport;
    $('geoWidthRange').value = scene.paperWidthPct || 68;
    $('geoWidthLbl').textContent = `${scene.paperWidthPct || 68}%`;
    $('geoCaptionInput').value = scene.caption || '';

    document.querySelectorAll('[data-geo-align]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.geoAlign === curAlign);
    });
    if ($('geoSideTextWrap')) {
      $('geoSideTextWrap').classList.toggle('hidden', curAlign === 'center');
    }
    if ($('geoSideTextInput')) {
      $('geoSideTextInput').value = scene.sideText || '';
    }

    const isCircuit = Boolean(shape && shape.kind === 'circuit');
    if (shape) {
      $('geoFillToggle').checked = !!shape.fill;
      $('geoFillToggle').parentElement.classList.toggle('hidden', isCircuit);
      $('geoStrokeColor').value = shape.stroke || (isCircuit ? '#111827' : '#1E3A8A');
      $('btnGeoAddVertex').classList.toggle('hidden', shape.kind !== 'polygon');
    }
    if ($('geoCircuitPanel')) $('geoCircuitPanel').classList.toggle('hidden', !isCircuit);
    if ($('geoVerticesPanel')) $('geoVerticesPanel').classList.toggle('hidden', isCircuit);
    if ($('geoEdgesPanel')) $('geoEdgesPanel').classList.toggle('hidden', isCircuit);

    // محرر عناصر الدائرة الكهربائية عند اختيار دائرة كهربائية
    const cWrap = $('geoCircuitEditor');
    if (cWrap) {
      cWrap.innerHTML = '';
      if (isCircuit && shape) {
        if (!Array.isArray(shape.components)) shape.components = [];
        const pts = shape.points || [];
        const compTypes = window.ExamGeometry.circuitComponentTypes || [];
        const nodeOptsHtml = (selIdx) => pts.map((p, ni) => {
          const lbl = p.label || String.fromCharCode(65 + (ni % 26));
          return `<option value="${ni}" ${Number(selIdx) === ni ? 'selected' : ''}>${esc(lbl)}</option>`;
        }).join('');

        shape.components.forEach((comp, cIdx) => {
          const row = document.createElement('div');
          row.className = 'geo-circuit-row';
          const isBatt = comp.type === 'battery';
          row.innerHTML = `
            <div class="geo-circuit-row-top">
              <select class="input" data-cfield="from" style="width:54px;padding:4px;" title="من عقدة">${nodeOptsHtml(comp.from)}</select>
              <span style="font-weight:800;color:var(--primary);">↔</span>
              <select class="input" data-cfield="to" style="width:54px;padding:4px;" title="إلى عقدة">${nodeOptsHtml(comp.to)}</select>
              <select class="input" data-cfield="type" style="flex:1;min-width:118px;padding:5px 7px;">
                ${compTypes.map((ct) => `<option value="${ct.value}" ${comp.type === ct.value ? 'selected' : ''}>${esc(ct.label)}</option>`).join('')}
              </select>
              ${shape.components.length > 1 ? `<button type="button" class="q-ctrl-btn danger" data-del-comp="${cIdx}" style="width:26px;height:26px;" title="حذف الفرع">✕</button>` : ''}
            </div>
            <div class="geo-circuit-row-bot">
              <input type="text" class="input" data-cfield="label" dir="ltr" value="${esc(comp.label || '')}" placeholder="القيمة (مثل 1 Ohm أو V₁)" style="flex:1;min-width:100px;" />
              <select class="input" data-cfield="currentDir" style="width:auto;padding:5px 6px;" title="سهم التيار">
                <option value="0" ${Number(comp.currentDir || 0) === 0 ? 'selected' : ''}>بدون سهم</option>
                <option value="1" ${Number(comp.currentDir || 0) === 1 ? 'selected' : ''}>تيار →</option>
                <option value="-1" ${Number(comp.currentDir || 0) === -1 ? 'selected' : ''}>تيار ←</option>
              </select>
              <input type="text" class="input" data-cfield="currentLabel" dir="ltr" value="${esc(comp.currentLabel || '')}" placeholder="I₁" style="width:58px;text-align:center;" />
              ${isBatt ? `<button type="button" class="btn-outline-sm" data-flip-pol="${cIdx}" title="عكس الأقطاب">±</button>` : ''}
            </div>
          `;

          row.querySelector('[data-cfield="from"]').onchange = (e) => {
            comp.from = Number(e.target.value);
            renderGeometryCanvasOnly();
          };
          row.querySelector('[data-cfield="to"]').onchange = (e) => {
            comp.to = Number(e.target.value);
            renderGeometryCanvasOnly();
          };
          row.querySelector('[data-cfield="type"]').onchange = (e) => {
            comp.type = e.target.value;
            renderGeometryStudio();
          };
          row.querySelector('[data-cfield="label"]').oninput = (e) => {
            comp.label = e.target.value;
            renderGeometryCanvasOnly();
          };
          row.querySelector('[data-cfield="currentDir"]').onchange = (e) => {
            comp.currentDir = Number(e.target.value);
            renderGeometryCanvasOnly();
          };
          row.querySelector('[data-cfield="currentLabel"]').oninput = (e) => {
            comp.currentLabel = e.target.value;
            if (comp.currentLabel.trim() && Number(comp.currentDir || 0) === 0) {
              comp.currentDir = 1;
              row.querySelector('[data-cfield="currentDir"]').value = '1';
            }
            renderGeometryCanvasOnly();
          };
          const flipBtn = row.querySelector('[data-flip-pol]');
          if (flipBtn) {
            flipBtn.onclick = () => {
              comp.polarity = Number(comp.polarity) === -1 ? 1 : -1;
              renderGeometryCanvasOnly();
            };
          }
          const delComp = row.querySelector('[data-del-comp]');
          if (delComp) {
            delComp.onclick = () => {
              shape.components.splice(cIdx, 1);
              renderGeometryStudio();
            };
          }
          cWrap.appendChild(row);
        });
      }
    }

    // تحرير الرؤوس والزوايا
    const vWrap = $('geoVerticesEditor');
    vWrap.innerHTML = '';
    if (shape && Array.isArray(shape.points)) {
      const canHaveAngles = shape.kind === 'polygon' && shape.points.length >= 3;
      shape.points.forEach((pt, pIdx) => {
        const isEndpointOpen = !shape.closed && (pIdx === 0 || pIdx === shape.points.length - 1);
        const allowAngle = canHaveAngles && !isEndpointOpen;
        const computedDeg = allowAngle ? window.ExamGeometry.computeVertexAngleDeg(shape, pIdx) : null;

        const row = document.createElement('div');
        row.className = 'geo-vertex-row';
        row.innerHTML = `
          <input type="text" class="input" data-vfield="label" value="${esc(pt.label || '')}" placeholder="الرأس" style="width:62px;text-align:center;" dir="ltr" />
          ${allowAngle ? `
            <label class="geo-check-chip" style="font-size:11.5px;">
              <input type="checkbox" data-vfield="showAngle" ${pt.showAngle ? 'checked' : ''} />
              زاوية
            </label>
            <select class="input" data-vfield="angleType" style="width:auto;">
              <option value="arc" ${pt.angleType !== 'right' ? 'selected' : ''}>قوس / قياس</option>
              <option value="right" ${pt.angleType === 'right' ? 'selected' : ''}>قائمة 90°</option>
            </select>
            <input type="text" class="input" data-vfield="angleText" value="${esc(pt.angleText || '')}" placeholder="${computedDeg !== null ? computedDeg + '°' : 'θ'}" style="width:78px;" dir="ltr" />
          ` : `<span class="muted" style="font-size:11.5px;flex:1;">نقطة (${Math.round(pt.x)}, ${Math.round(pt.y)})</span>`}
          ${shape.kind === 'polygon' && shape.points.length > 3 ? `<button type="button" class="q-ctrl-btn danger" data-del-pt="${pIdx}" style="width:26px;height:26px;">✕</button>` : ''}
        `;

        row.querySelector('[data-vfield="label"]').oninput = (e) => {
          pt.label = e.target.value;
          renderGeometryCanvasOnly();
        };

        const chk = row.querySelector('[data-vfield="showAngle"]');
        if (chk) {
          chk.onchange = () => {
            pt.showAngle = chk.checked;
            if (pt.showAngle && !pt.angleText && computedDeg !== null) {
              pt.angleText = pt.angleType === 'right' ? '90°' : `${computedDeg}°`;
              const atInp = row.querySelector('[data-vfield="angleText"]');
              if (atInp) atInp.value = pt.angleText;
            }
            renderGeometryCanvasOnly();
          };
        }

        const selType = row.querySelector('[data-vfield="angleType"]');
        if (selType) {
          selType.onchange = () => {
            pt.angleType = selType.value;
            pt.showAngle = true;
            if (chk) chk.checked = true;
            if (pt.angleType === 'right') {
              pt.angleText = '90°';
              const atInp = row.querySelector('[data-vfield="angleText"]');
              if (atInp) atInp.value = '90°';
            }
            renderGeometryCanvasOnly();
          };
        }

        const atInp = row.querySelector('[data-vfield="angleText"]');
        if (atInp) {
          atInp.oninput = () => {
            pt.angleText = atInp.value;
            if (pt.angleText && !pt.showAngle) {
              pt.showAngle = true;
              if (chk) chk.checked = true;
            }
            renderGeometryCanvasOnly();
          };
        }

        const delPt = row.querySelector('[data-del-pt]');
        if (delPt) {
          delPt.onclick = () => {
            shape.points.splice(pIdx, 1);
            if (Array.isArray(shape.edgeLabels)) shape.edgeLabels.splice(pIdx, 1);
            renderGeometryStudio();
          };
        }

        vWrap.appendChild(row);
      });
    }

    // تحرير تسميات الأضلاع
    const eWrap = $('geoEdgesEditor');
    eWrap.innerHTML = '';
    if (shape && Array.isArray(shape.points)) {
      const pts = shape.points;
      let edgeSpecs = [];
      if (shape.kind === 'circle') {
        edgeSpecs = [{ idx: 0, title: 'نصف القطر' }];
      } else if (shape.kind === 'axes') {
        edgeSpecs = [{ idx: 0, title: 'المحور X' }, { idx: 1, title: 'المحور Y' }];
      } else if (shape.kind === 'cylinder') {
        edgeSpecs = [{ idx: 0, title: 'r' }, { idx: 1, title: 'h' }];
      } else {
        const count = shape.closed ? pts.length : Math.max(0, pts.length - 1);
        for (let i = 0; i < count; i++) {
          const p1 = pts[i].label || `P${i + 1}`;
          const p2 = pts[(i + 1) % pts.length].label || `P${((i + 1) % pts.length) + 1}`;
          edgeSpecs.push({ idx: i, title: `${p1}${p2}` });
        }
      }
      if (!Array.isArray(shape.edgeLabels)) shape.edgeLabels = [];
      edgeSpecs.forEach((es) => {
        const item = document.createElement('div');
        item.className = 'geo-edge-item';
        item.innerHTML = `
          <span dir="ltr">${esc(es.title)}</span>
          <input type="text" class="input" dir="ltr" value="${esc(shape.edgeLabels[es.idx] || '')}" placeholder="مثال: 5 cm" />
        `;
        item.querySelector('input').oninput = (e) => {
          shape.edgeLabels[es.idx] = e.target.value;
          renderGeometryCanvasOnly();
        };
        eWrap.appendChild(item);
      });
    }
  }

  function openGeometryStudio(blockIdx = null, existingScene = null) {
    state.geoTarget = { blockIdx };
    state.geoScene = existingScene
      ? JSON.parse(JSON.stringify(existingScene))
      : window.ExamGeometry.createDefaultScene('right_triangle');

    const sel = $('geoPresetSelect');
    if (sel && !sel.options.length) {
      sel.innerHTML = window.ExamGeometry.presets
        .map((p) => `<option value="${esc(p.id)}">${esc(p.name)}</option>`)
        .join('');
    }
    const activeShape = getSelectedGeoShape();
    if (sel && activeShape && activeShape.presetId) {
      sel.value = activeShape.presetId;
    }

    renderGeometryStudio();
    $('geometryModal').classList.remove('hidden');
  }

  function bindGeometryDragging() {
    const wrap = $('geoCanvasWrap');
    if (!wrap) return;

    const getSvgPoint = (evt) => {
      const svg = wrap.querySelector('svg');
      if (!svg || !state.geoScene) return null;
      const rect = svg.getBoundingClientRect();
      const clientX = evt.touches ? evt.touches[0].clientX : evt.clientX;
      const clientY = evt.touches ? evt.touches[0].clientY : evt.clientY;
      const w = state.geoScene.width || 400;
      const h = state.geoScene.height || 260;
      const x = ((clientX - rect.left) / rect.width) * w;
      const y = ((clientY - rect.top) / rect.height) * h;
      return {
        x: Math.max(14, Math.min(w - 14, Math.round(x))),
        y: Math.max(14, Math.min(h - 14, Math.round(y)))
      };
    };

    const startDrag = (evt) => {
      const target = evt.target;
      if (!target || !target.classList || !target.classList.contains('geo-handle')) return;
      evt.preventDefault();
      const sIdx = Number(target.dataset.shape);
      const pIdx = Number(target.dataset.pt);
      state.geoScene.selectedShapeIndex = sIdx;
      state.geoDragging = { sIdx, pIdx };
    };

    const moveDrag = (evt) => {
      if (!state.geoDragging || !state.geoScene) return;
      evt.preventDefault();
      const pos = getSvgPoint(evt);
      if (!pos) return;
      const sh = state.geoScene.shapes[state.geoDragging.sIdx];
      if (!sh || !sh.points[state.geoDragging.pIdx]) return;
      sh.points[state.geoDragging.pIdx].x = pos.x;
      sh.points[state.geoDragging.pIdx].y = pos.y;
      renderGeometryCanvasOnly();
    };

    const endDrag = () => {
      if (!state.geoDragging) return;
      state.geoDragging = null;
      renderGeometryStudio();
    };

    wrap.addEventListener('mousedown', startDrag);
    wrap.addEventListener('touchstart', startDrag, { passive: false });
    window.addEventListener('mousemove', moveDrag);
    window.addEventListener('touchmove', moveDrag, { passive: false });
    window.addEventListener('mouseup', endDrag);
    window.addEventListener('touchend', endDrag);
  }

  // ==================== شاشة 3: معاينة A4 المقسمة ====================
  function updatePaperScale() {
    const viewport = $('paperViewport');
    const wrapper = $('paperScaleWrapper');
    const stack = $('pagesStack');
    if (!viewport || !wrapper || !stack) return;

    const availW = Math.max(280, viewport.clientWidth - 20);
    const fitScale = Math.min(1, availW / 794);
    const scale = state.zoomMode === 'fit' ? fitScale : state.zoomMode;

    wrapper.style.transform = `scale(${scale})`;
    const stackHeight = stack.offsetHeight || 1123;
    wrapper.style.height = `${stackHeight * scale}px`;
    $('zoomLabel').textContent = state.zoomMode === 'fit' ? 'ملائمة' : `${Math.round(scale * 100)}%`;
  }

  let inlinePreviewTimer = null;

  function updateInlinePaperScale() {
    const viewport = $('inlinePaperViewport');
    const wrapper = $('inlinePaperScaleWrapper');
    const stack = $('inlinePagesStack');
    if (!viewport || !wrapper || !stack) return;

    const availW = Math.max(220, viewport.clientWidth - 16);
    const scale = Math.min(1, availW / 794);
    wrapper.style.transform = `scale(${scale})`;
    const stackHeight = stack.offsetHeight || 1123;
    wrapper.style.height = `${stackHeight * scale}px`;
  }

  function renderInlinePreview() {
    const exam = getCurrentExam();
    const stack = $('inlinePagesStack');
    if (!exam || !stack) return;

    const res = window.ExamRenderer.buildPaginatedPages(exam, state.settings);
    stack.innerHTML = res.html;

    const badge = $('inlinePreviewBadge');
    if (badge) {
      const mode = state.settings.previewMode || 'multi';
      const count = res.pages.length;
      if (mode === 'twoUp') {
        badge.textContent = `نسختان A4 (خط ${res.usedFontSize}px)`;
      } else if (mode === 'fit1') {
        badge.textContent = `صفحة واحدة (خط ${res.usedFontSize}px)`;
      } else {
        const fontNote = (count === 1 && res.usedFontSize && res.usedFontSize !== Number(state.settings.fontSize))
          ? ` (خط ${res.usedFontSize}px)`
          : '';
        badge.textContent = count === 1 ? `صفحة واحدة A4${fontNote}` : `${count} صفحات A4`;
      }
    }

    requestAnimationFrame(updateInlinePaperScale);
  }

  function scheduleInlinePreview() {
    clearTimeout(inlinePreviewTimer);
    inlinePreviewTimer = setTimeout(() => {
      if (state.view === 'editor' && state.editorTab === 'questions') {
        renderInlinePreview();
      }
    }, 110);
  }

  function getSortedExamsForPreview() {
    return state.sortDesc ? [...state.exams] : [...state.exams].reverse();
  }

  function renderPreview() {
    const scope = state.previewScope === 'all' ? 'all' : 'current';
    const mode = state.settings.previewMode || 'multi';

    document.querySelectorAll('[data-preview-scope]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.previewScope === scope);
    });
    if ($('previewAllCount')) {
      $('previewAllCount').textContent = String(state.exams.length);
    }

    document.querySelectorAll('[data-preview-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.previewMode === mode);
    });

    document.querySelectorAll('[data-quick-border]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.quickBorder === state.settings.borderStyle);
    });

    if ($('btnQuickDivider')) {
      $('btnQuickDivider').classList.toggle('active', !!state.settings.questionDivider);
    }

    const badge = $('previewPageBadge');
    if (scope === 'all') {
      const sorted = getSortedExamsForPreview();
      if (!sorted.length) {
        $('pagesStack').innerHTML = '<div class="empty-state" style="background:#fff;padding:28px;border-radius:12px;margin:20px;color:#374151;text-align:center;">لا توجد نماذج محفوظة للمعاينة بعد.</div>';
        if (badge) badge.textContent = '0 نموذج';
        requestAnimationFrame(updatePaperScale);
        return;
      }
      const res = window.ExamRenderer.buildAllExamsPaginatedPages(sorted, state.settings);
      $('pagesStack').innerHTML = res.html;
      if (badge) {
        badge.textContent = `${res.examCount} نموذج • ${res.totalPages} صفحة A4`;
      }
      requestAnimationFrame(updatePaperScale);
      return;
    }

    const exam = getCurrentExam();
    if (!exam) return;

    const res = window.ExamRenderer.buildPaginatedPages(exam, state.settings);
    $('pagesStack').innerHTML = res.html;

    const count = res.pages.length;
    if (badge) {
      if (mode === 'twoUp') {
        badge.textContent = `نسختان A4 مع خط قص (خط ${res.usedFontSize}px)`;
      } else if (mode === 'fit1') {
        badge.textContent = `صفحة واحدة (خط ${res.usedFontSize}px)`;
      } else {
        badge.textContent = count === 1 ? 'صفحة واحدة A4' : `${count} صفحات A4`;
      }
    }

    requestAnimationFrame(updatePaperScale);
  }

  // ==================== شاشة 4: الإعدادات ====================
  function renderSettings() {
    const s = state.settings;
    $('setDarkMode').checked = !!s.darkMode;
    $('setFontSize').value = s.fontSize;
    $('lblFontSize').textContent = `${s.fontSize} px`;
    $('setQuestionGap').value = s.questionGap;
    $('lblQuestionGap').textContent = `${s.questionGap} px`;
    $('setFontFamily').value = s.fontFamily || 'Cairo';
    if ($('setQuestionDivider')) $('setQuestionDivider').checked = !!s.questionDivider;
    if ($('setAutoFillPage')) $('setAutoFillPage').checked = s.autoFillPage !== false;
    $('setWatermark').checked = !!s.watermark;

    document.querySelectorAll('[data-set-preview-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setPreviewMode === (s.previewMode || 'multi'));
    });

    $('setDefMinistry').value = s.defMinistry || '';
    $('setDefSchool').value = s.defSchool || '';
    $('setDefTeacher').value = s.defTeacher || '';
    $('setDefGrade').value = s.defGrade || '';
    if ($('setDefPrincipal')) $('setDefPrincipal').value = s.defPrincipal || '';
    if ($('setDefShowPrincipal')) $('setDefShowPrincipal').checked = !!s.defShowPrincipal;
    if ($('setDefShowSignature')) $('setDefShowSignature').checked = s.defShowSignature !== false;
    if ($('setDefSigPreview')) {
      if (s.defSignature) {
        $('setDefSigPreview').innerHTML = `<img src="${s.defSignature}" alt="التوقيع الافتراضي" />`;
        $('btnClearDefSig').classList.remove('hidden');
      } else {
        $('setDefSigPreview').innerHTML = '<span>لا يوجد توقيع محفوظ</span>';
        $('btnClearDefSig').classList.add('hidden');
      }
    }

    document.querySelectorAll('.border-opt').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.border === s.borderStyle);
    });

    const colorWrap = $('paperColorPicker');
    colorWrap.innerHTML = paperColors.map((c) => `
      <button type="button" class="color-dot ${s.paperAccent === c.hex ? 'active' : ''}"
        style="background:${c.hex}" title="${c.name}" data-hex="${c.hex}"></button>
    `).join('');

    colorWrap.querySelectorAll('.color-dot').forEach((btn) => {
      btn.onclick = () => {
        state.settings.paperAccent = btn.dataset.hex;
        window.ExamStorage.saveSettings(state.settings);
        renderSettings();
      };
    });
  }

  // ==================== الأحداث والربط ====================
  function bindEvents() {
    // التنقل السفلي والعلوي السريع
    document.querySelectorAll('.nav-item, .top-quick-btn').forEach((btn) => {
      btn.onclick = () => navigate(btn.dataset.nav);
    });

    $('btnBack').onclick = () => navigate('history');

    // البحث والترتيب
    $('searchInput').oninput = (e) => {
      state.searchQuery = e.target.value;
      renderHistory();
    };
    if ($('btnClearSearch')) {
      $('btnClearSearch').onclick = () => {
        state.searchQuery = '';
        $('searchInput').value = '';
        renderHistory();
        $('searchInput').focus();
      };
    }
    $('btnSort').onclick = () => {
      state.sortDesc = !state.sortDesc;
      renderHistory();
      showToast(state.sortDesc ? 'الترتيب: الأحدث أولاً' : 'الترتيب: الأقدم أولاً');
    };

    // امتحان جديد من الشاشة الرئيسية
    var triggerCreateNewExam = function () {
      createNewExam(state.filterSubject !== 'الكل' ? state.filterSubject : 'الرياضيات');
      state.editorTab = 'header';
      navigate('editor');
      showToast('تم إنشاء امتحان جديد');
    };
    if ($('fabNewExam')) $('fabNewExam').onclick = triggerCreateNewExam;
    if ($('btnHomeNewExam')) $('btnHomeNewExam').onclick = triggerCreateNewExam;

    if ($('btnToggleHistorySearch')) {
      $('btnToggleHistorySearch').onclick = function () {
        var box = $('historyFilterTools');
        if (!box) return;
        box.classList.toggle('hidden');
        if (!box.classList.contains('hidden') && $('searchInput')) {
          $('searchInput').focus();
        }
      };
    }

    // تبويبات المحرر
    document.querySelectorAll('.sub-tab').forEach((t) => {
      t.onclick = () => setEditorTab(t.dataset.editorTab);
    });
    $('btnGoToQuestions').onclick = () => setEditorTab('questions');
    $('btnPreviewFromEditor').onclick = () => { state.previewScope = 'current'; navigate('preview'); };
    if ($('btnExpandInlinePreview')) {
      $('btnExpandInlinePreview').onclick = () => { state.previewScope = 'current'; navigate('preview'); };
    }
    if ($('btnPreviewAllExams')) {
      $('btnPreviewAllExams').onclick = () => {
        if (!state.exams.length) return showToast('لا توجد نماذج محفوظة للمعاينة');
        state.previewScope = 'all';
        navigate('preview');
      };
    }
    $('btnAddQuestion').onclick = () => openQuestionModal(null);
    if ($('btnAddSection')) {
      $('btnAddSection').onclick = () => openSectionModal(null);
    }
    if ($('btnCloseSectionModal')) {
      $('btnCloseSectionModal').onclick = closeSectionModal;
    }
    if ($('btnCancelSection')) {
      $('btnCancelSection').onclick = closeSectionModal;
    }
    if ($('btnSaveSection')) {
      $('btnSaveSection').onclick = saveSectionFromModal;
    }
    if ($('sectionModal')) {
      $('sectionModal').onclick = (e) => {
        if (e.target === $('sectionModal')) closeSectionModal();
      };
    }
    document.querySelectorAll('.section-preset-btn').forEach((btn) => {
      btn.onclick = () => {
        $('secTitle').value = btn.dataset.secPreset || '';
        document.querySelectorAll('.section-preset-btn').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
      };
    });
    if ($('secTitle')) {
      $('secTitle').oninput = () => {
        const val = $('secTitle').value.trim();
        document.querySelectorAll('.section-preset-btn').forEach((b) => {
          b.classList.toggle('active', b.dataset.secPreset === val);
        });
      };
    }
    document.querySelectorAll('#secNumberingControl [data-sec-reset]').forEach((btn) => {
      btn.onclick = () => setSectionResetMode(btn.dataset.secReset === 'true');
    });

    // تعبئة نموذج جاهز حسب المادة المختارة
    $('btnLoadTemplate').onclick = () => {
      const exam = getCurrentExam();
      if (!exam) return;
      const samples = window.ExamTemplates.getSampleExams();
      const match = samples.find((s) => s.subject === exam.subject);
      if (!match) return;
      const applyTemplate = () => {
        exam.dir = match.dir;
        exam.basmala = match.basmala;
        exam.examTitle = match.examTitle;
        exam.note = match.note;
        exam.footer = match.footer;
        exam.questions = JSON.parse(JSON.stringify(match.questions)).map((q) => ({ ...q, id: uid('q') }));
        persistExams();
        renderEditor();
        showToast(`تمت تعبئة نموذج جاهز لمادة ${exam.subject}`);
      };
      if (exam.questions.length) {
        showConfirm('سيتم استبدال أسئلة هذا النموذج بأسئلة جاهزة لهذه المادة، هل تريد المتابعة؟', applyTemplate);
      } else {
        applyTemplate();
      }
    };

    // رفع شعار المدرسة
    $('inpLogoFile').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        compressImageDataUrl(reader.result, (compressed) => {
          const exam = getCurrentExam();
          if (!exam) return;
          exam.logo = compressed;
          persistExams();
          renderEditor();
          showToast('تم رفع الشعار');
        }, 900, 0.88);
      };
      reader.readAsDataURL(file);
    };

    $('btnRemoveLogo').onclick = () => {
      const exam = getCurrentExam();
      if (!exam) return;
      exam.logo = '';
      persistExams();
      renderEditor();
    };

    // ===== أحداث توقيع مدرس المادة ومدير المدرسة (v8) =====
    if ($('chkShowTeacherSig')) {
      $('chkShowTeacherSig').onchange = (e) => {
        const exam = getCurrentExam();
        if (!exam) return;
        exam.showTeacherSignature = e.target.checked;
        persistExams();
        renderEditor();
      };
    }

    document.querySelectorAll('[data-sig-mode]').forEach((btn) => {
      btn.onclick = () => {
        state.sigMode = btn.dataset.sigMode;
        document.querySelectorAll('[data-sig-mode]').forEach((b) => b.classList.toggle('active', b === btn));
        $('sigPanelDraw').classList.toggle('hidden', state.sigMode !== 'draw');
        $('sigPanelUpload').classList.toggle('hidden', state.sigMode !== 'upload');
        $('sigPanelGenerate').classList.toggle('hidden', state.sigMode !== 'generate');
      };
    });

    document.querySelectorAll('.ink-swatch').forEach((sw) => {
      sw.onclick = () => {
        state.sigInkColor = sw.dataset.ink;
        document.querySelectorAll('.ink-swatch').forEach((s) => s.classList.toggle('active', s === sw));
      };
    });

    if ($('btnUndoTeacherPad')) {
      $('btnUndoTeacherPad').onclick = () => {
        const c = $('teacherSigCanvas');
        if (!SignatureEngine.undoPad(c)) {
          showToast('لا توجد خطوة سابقة للتراجع');
        }
      };
    }

    if ($('btnClearTeacherPad')) {
      $('btnClearTeacherPad').onclick = () => {
        const c = $('teacherSigCanvas');
        if (c) {
          c.getContext('2d').clearRect(0, 0, c.width, c.height);
          c._undoStack = [];
        }
      };
    }

    if ($('btnApplyTeacherPad')) {
      $('btnApplyTeacherPad').onclick = () => {
        const exam = getCurrentExam();
        const c = $('teacherSigCanvas');
        if (!exam || !c) return;
        const dataUrl = SignatureEngine.trimCanvas(c);
        if (!dataUrl) {
          showToast('يرجى رسم التوقيع على اللوحة أولاً');
          return;
        }
        exam.teacherSignature = dataUrl;
        exam.showTeacherSignature = true;
        persistExams();
        renderEditor();
        showToast('تم اعتماد التوقيع المرسوم');
      };
    }

    const handleTeacherSigUpload = (rawDataUrl) => {
      const exam = getCurrentExam();
      if (!exam || !rawDataUrl) return;
      const autoClean = $('chkAutoCleanSigBg') && $('chkAutoCleanSigBg').checked;
      const apply = (finalUrl) => {
        exam.teacherSignature = finalUrl;
        exam.showTeacherSignature = true;
        persistExams();
        renderEditor();
        showToast(autoClean ? 'تم رفع التوقيع وتنظيف الخلفية تلقائياً' : 'تم رفع صورة التوقيع');
      };
      if (autoClean) {
        SignatureEngine.cleanWhiteBackground(rawDataUrl, apply);
      } else {
        apply(rawDataUrl);
      }
    };

    if ($('btnPickTeacherSigImg')) {
      $('btnPickTeacherSigImg').onclick = () => {
        if (window.nativePickImage) {
          window.nativePickImage(handleTeacherSigUpload);
        } else {
          $('inpTeacherSigFile').value = '';
          $('inpTeacherSigFile').click();
        }
      };
    }

    if ($('inpTeacherSigFile')) {
      $('inpTeacherSigFile').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => handleTeacherSigUpload(reader.result);
        reader.readAsDataURL(file);
      };
    }

    if ($('btnGenTeacherSig')) {
      $('btnGenTeacherSig').onclick = () => {
        const exam = getCurrentExam();
        if (!exam) return;
        const name = (exam.teacher || state.settings.defTeacher || '').trim();
        if (!name) {
          showToast('يرجى كتابة اسم الأستاذ أولاً');
          return;
        }
        const style = $('selSigStyle') ? $('selSigStyle').value : 'ruqaa';
        exam.teacherSignature = SignatureEngine.generateFromName(name, style, state.sigInkColor);
        exam.showTeacherSignature = true;
        persistExams();
        renderEditor();
        showToast('تم توليد التوقيع الخطي بنجاح');
      };
    }

    if ($('rngTeacherSigWidth')) {
      $('rngTeacherSigWidth').oninput = (e) => {
        const exam = getCurrentExam();
        if (!exam) return;
        const val = Number(e.target.value);
        exam.teacherSignatureWidth = val;
        $('lblTeacherSigWidth').textContent = `${val} px`;
        persistExams();
      };
    }

    if ($('btnSaveSigAsDefault')) {
      $('btnSaveSigAsDefault').onclick = () => {
        const exam = getCurrentExam();
        if (!exam || !exam.teacherSignature) {
          showToast('لا يوجد توقيع لحفظه حالياً');
          return;
        }
        state.settings.defSignature = exam.teacherSignature;
        state.settings.defSignatureWidth = Number(exam.teacherSignatureWidth) || 110;
        state.settings.defShowSignature = true;
        window.ExamStorage.saveSettings(state.settings);
        showToast('تم حفظ التوقيع في الإعدادات ليدخل تلقائياً بأي امتحان جديد');
      };
    }

    if ($('btnRemoveTeacherSig')) {
      $('btnRemoveTeacherSig').onclick = () => {
        const exam = getCurrentExam();
        if (!exam) return;
        exam.teacherSignature = '';
        persistExams();
        renderEditor();
        showToast('تم حذف التوقيع');
      };
    }

    // خانة مدير المدرسة الاختيارية
    if ($('chkShowPrincipal')) {
      $('chkShowPrincipal').onchange = (e) => {
        const exam = getCurrentExam();
        if (!exam) return;
        exam.showPrincipal = e.target.checked;
        if (exam.showPrincipal && !exam.principalName && state.settings.defPrincipal) {
          exam.principalName = state.settings.defPrincipal;
        }
        if (exam.showPrincipal && !exam.principalSignature && state.settings.defPrincipalSignature) {
          exam.principalSignature = state.settings.defPrincipalSignature;
        }
        persistExams();
        renderEditor();
      };
    }

    const handlePrincipalSigUpload = (rawDataUrl) => {
      const exam = getCurrentExam();
      if (!exam || !rawDataUrl) return;
      SignatureEngine.cleanWhiteBackground(rawDataUrl, (cleanUrl) => {
        exam.principalSignature = cleanUrl;
        persistExams();
        renderEditor();
        showToast('تم رفع توقيع مدير المدرسة وتنظيف الخلفية');
      });
    };

    if ($('btnPickPrincipalSig')) {
      $('btnPickPrincipalSig').onclick = () => {
        if (window.nativePickImage) {
          window.nativePickImage(handlePrincipalSigUpload);
        } else {
          $('inpPrincipalSigFile').value = '';
          $('inpPrincipalSigFile').click();
        }
      };
    }

    if ($('inpPrincipalSigFile')) {
      $('inpPrincipalSigFile').onchange = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => handlePrincipalSigUpload(reader.result);
        reader.readAsDataURL(file);
      };
    }

    if ($('btnGenPrincipalSig')) {
      $('btnGenPrincipalSig').onclick = () => {
        const exam = getCurrentExam();
        if (!exam) return;
        const name = (exam.principalName || state.settings.defPrincipal || '').trim();
        if (!name) {
          showToast('يرجى كتابة اسم مدير المدرسة أولاً');
          return;
        }
        exam.principalSignature = SignatureEngine.generateFromName(name, 'ruqaa', state.sigInkColor);
        persistExams();
        renderEditor();
        showToast('تم توليد توقيع خطي لمدير المدرسة');
      };
    }

    if ($('rngPrincipalSigWidth')) {
      $('rngPrincipalSigWidth').oninput = (e) => {
        const exam = getCurrentExam();
        if (!exam) return;
        const val = Number(e.target.value);
        exam.principalSignatureWidth = val;
        $('lblPrincipalSigWidth').textContent = `${val} px`;
        persistExams();
      };
    }

    if ($('btnRemovePrincipalSig')) {
      $('btnRemovePrincipalSig').onclick = () => {
        const exam = getCurrentExam();
        if (!exam) return;
        exam.principalSignature = '';
        persistExams();
        renderEditor();
        showToast('تم حذف توقيع المدير');
      };
    }

    // نافذة السؤال (الحفاظ على الفقرات والنصوص المكتوبة عند تبديل نوع السؤال)
    $('qType').onchange = (e) => {
      const hasTypedDyn = (state.modalDynItems || []).some((it) => {
        const o = itemToObj(it);
        return o.text.trim() || o.afterText.trim() || o.subPoints.some((s) => s.trim()) || o.subOptions.some((s) => s.trim()) || o.subPoetry.some((l) => l.sadr.trim() || l.ajuz.trim()) || (typeof o.subQuran === 'string' && o.subQuran.trim()) || o.subEquations.some((s) => s.trim());
      });
      const preservedPoetry = [...document.querySelectorAll('.poetry-row')]
        .filter((r) => r.querySelector('.poetry-sadr'))
        .map((r) => ({
          sadr: r.querySelector('.poetry-sadr').value,
          ajuz: r.querySelector('.poetry-ajuz').value
        }));
      const preservedData = {
        items: hasTypedDyn ? (state.modalDynItems || []).map((it) => JSON.parse(JSON.stringify(it))) : [],
        quranText: $('qQuranText') ? $('qQuranText').value : '',
        passageText: $('qPassageText') ? $('qPassageText').value : '',
        afterText: $('qAfterText') ? $('qAfterText').value : '',
        poetryLines: preservedPoetry
      };
      renderDynamicQuestionFields(e.target.value, preservedData);
    };
    $('qText').onfocus = () => { state.lastFocusedInput = $('qText'); };

    document.querySelectorAll('.sym-tab[data-sym-cat]').forEach((tab) => {
      tab.onclick = () => {
        state.activeSymbolCat = tab.dataset.symCat;
        document.querySelectorAll('.sym-tab[data-sym-cat]').forEach((t) => t.classList.toggle('active', t === tab));
        renderSymbolButtons();
      };
    });

    // أزرار أدوات الكتل الـ 13
    document.querySelectorAll('[data-add-block]').forEach((btn) => {
      btn.onclick = () => addBlockByType(btn.dataset.addBlock);
    });

    $('qBlockImageFile').onchange = (e) => {
      const file = e.target.files[0];
      const bIdx = state.pendingImageBlockIdx;
      if (!file || bIdx === null || !state.modalBlocks[bIdx]) return;
      const reader = new FileReader();
      reader.onload = () => {
        compressImageDataUrl(reader.result, (compressed) => {
          if (!state.modalBlocks[bIdx]) return;
          state.modalBlocks[bIdx].src = compressed;
          renderModalBlocks();
        });
      };
      reader.readAsDataURL(file);
    };

    $('qImageFile').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        compressImageDataUrl(reader.result, (compressed) => {
          state.modalQuestionImage = compressed;
          updateModalImagePreview();
        });
      };
      reader.readAsDataURL(file);
    };
    $('btnRemoveQImage').onclick = () => {
      state.modalQuestionImage = '';
      $('qImageFile').value = '';
      updateModalImagePreview();
    };

    $('btnCloseModal').onclick = closeQuestionModal;
    $('btnCancelQuestion').onclick = closeQuestionModal;
    $('btnSaveQuestion').onclick = saveQuestionFromModal;

    // شريط معاينة A4 (نطاق المعاينة + وضع الصفحات + الإطار + التكبير)
    document.querySelectorAll('[data-preview-scope]').forEach((btn) => {
      btn.onclick = () => {
        state.previewScope = btn.dataset.previewScope === 'all' ? 'all' : 'current';
        renderPreview();
      };
    });

    document.querySelectorAll('[data-preview-mode]').forEach((btn) => {
      btn.onclick = () => {
        state.settings.previewMode = btn.dataset.previewMode;
        window.ExamStorage.saveSettings(state.settings);
        renderPreview();
      };
    });

    document.querySelectorAll('[data-quick-border]').forEach((btn) => {
      btn.onclick = () => {
        state.settings.borderStyle = btn.dataset.quickBorder;
        window.ExamStorage.saveSettings(state.settings);
        renderPreview();
      };
    });

    if ($('btnQuickDivider')) {
      $('btnQuickDivider').onclick = () => {
        state.settings.questionDivider = !state.settings.questionDivider;
        window.ExamStorage.saveSettings(state.settings);
        renderPreview();
      };
    }

    $('btnZoomIn').onclick = () => {
      const cur = state.zoomMode === 'fit' ? 0.6 : state.zoomMode;
      state.zoomMode = Math.min(1.4, +(cur + 0.15).toFixed(2));
      updatePaperScale();
    };
    $('btnZoomOut').onclick = () => {
      const cur = state.zoomMode === 'fit' ? 0.6 : state.zoomMode;
      state.zoomMode = Math.max(0.35, +(cur - 0.15).toFixed(2));
      updatePaperScale();
    };
    $('zoomLabel').onclick = () => {
      state.zoomMode = 'fit';
      updatePaperScale();
    };

    // الإعدادات
    document.querySelectorAll('[data-set-preview-mode]').forEach((btn) => {
      btn.onclick = () => {
        state.settings.previewMode = btn.dataset.setPreviewMode;
        window.ExamStorage.saveSettings(state.settings);
        renderSettings();
      };
    });

    $('setDarkMode').onchange = (e) => {
      state.settings.darkMode = e.target.checked;
      window.ExamStorage.saveSettings(state.settings);
      applyTheme();
    };
    $('setFontSize').oninput = (e) => {
      state.settings.fontSize = Number(e.target.value);
      $('lblFontSize').textContent = `${state.settings.fontSize} px`;
      window.ExamStorage.saveSettings(state.settings);
    };
    $('setQuestionGap').oninput = (e) => {
      state.settings.questionGap = Number(e.target.value);
      $('lblQuestionGap').textContent = `${state.settings.questionGap} px`;
      window.ExamStorage.saveSettings(state.settings);
    };
    $('setFontFamily').onchange = (e) => {
      state.settings.fontFamily = e.target.value;
      window.ExamStorage.saveSettings(state.settings);
    };
    if ($('setQuestionDivider')) {
      $('setQuestionDivider').onchange = (e) => {
        state.settings.questionDivider = e.target.checked;
        window.ExamStorage.saveSettings(state.settings);
      };
    }
    if ($('setAutoFillPage')) {
      $('setAutoFillPage').onchange = (e) => {
        state.settings.autoFillPage = e.target.checked;
        window.ExamStorage.saveSettings(state.settings);
      };
    }
    $('setWatermark').onchange = (e) => {
      state.settings.watermark = e.target.checked;
      window.ExamStorage.saveSettings(state.settings);
    };
    document.querySelectorAll('.border-opt').forEach((btn) => {
      btn.onclick = () => {
        state.settings.borderStyle = btn.dataset.border;
        window.ExamStorage.saveSettings(state.settings);
        renderSettings();
      };
    });
    if ($('setDefShowPrincipal')) {
      $('setDefShowPrincipal').onchange = (e) => {
        state.settings.defShowPrincipal = e.target.checked;
        window.ExamStorage.saveSettings(state.settings);
      };
    }
    if ($('setDefShowSignature')) {
      $('setDefShowSignature').onchange = (e) => {
        state.settings.defShowSignature = e.target.checked;
        window.ExamStorage.saveSettings(state.settings);
      };
    }
    if ($('btnClearDefSig')) {
      $('btnClearDefSig').onclick = () => {
        state.settings.defSignature = '';
        window.ExamStorage.saveSettings(state.settings);
        renderSettings();
        showToast('تم حذف التوقيع الافتراضي');
      };
    }
    $('btnSaveSettings').onclick = () => {
      state.settings.defMinistry = $('setDefMinistry').value.trim();
      state.settings.defSchool = $('setDefSchool').value.trim();
      state.settings.defTeacher = $('setDefTeacher').value.trim();
      state.settings.defGrade = $('setDefGrade').value.trim();
      if ($('setDefPrincipal')) {
        state.settings.defPrincipal = $('setDefPrincipal').value.trim();
      }
      window.ExamStorage.saveSettings(state.settings);
      showToast('تم حفظ الإعدادات بنجاح');
    };

    // النسخ الاحتياطي
    $('btnExportBackup').onclick = () => {
      const payload = { version: 2, settings: state.settings, exams: state.exams };
      const jsonStr = JSON.stringify(payload, null, 2);
      const fname = `ExamMaker_Backup_${new Date().toISOString().slice(0, 10)}.json`;
      if (window.nativeExportFile) {
        window.nativeExportFile(fname, jsonStr, 'application/json', false);
      } else {
        const blob = new Blob([jsonStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fname;
        a.click();
        URL.revokeObjectURL(url);
        showToast('تم حفظ النسخة الاحتياطية');
      }
    };

    const applyBackupImport = (parsed, mode) => {
      if (Array.isArray(parsed.exams)) {
        const validExams = parsed.exams.filter((ex) => ex && typeof ex === 'object');
        if (mode === 'merge') {
          const existingIds = new Set(state.exams.map((e) => e.id));
          const toAdd = validExams.map((ex) => {
            const clone = JSON.parse(JSON.stringify(ex));
            if (!clone.id || existingIds.has(clone.id)) {
              clone.id = uid('exam');
            }
            existingIds.add(clone.id);
            return clone;
          });
          state.exams = [...toAdd, ...state.exams];
        } else {
          state.exams = validExams;
        }
        state.currentExamId = state.exams[0] ? state.exams[0].id : null;
        persistExams();
      }
      if (parsed.settings && typeof parsed.settings === 'object' && mode !== 'merge') {
        state.settings = { ...window.ExamStorage.defaultSettings, ...parsed.settings };
        window.ExamStorage.saveSettings(state.settings);
        applyTheme();
      }
      renderHistory();
      if (state.view === 'settings') renderSettings();
      showToast(mode === 'merge' ? 'تم دمج النسخة الاحتياطية مع نماذجك بنجاح' : 'تم استيراد النسخة الاحتياطية بنجاح');
    };

    const processImportedBackupText = (text) => {
      if (!text) return;
      try {
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || (!Array.isArray(parsed.exams) && !parsed.settings)) {
          showToast('ملف النسخة الاحتياطية غير صالح');
          return;
        }
        if (Array.isArray(parsed.exams) && state.exams.length > 0 && $('importChoiceModal')) {
          $('importChoiceMessage').textContent =
            `يوجد لديك حالياً ${state.exams.length} نموذج محفوظ، والملف المستورد يحتوي على ${parsed.exams.length} نموذج. كيف تفضّل الاستيراد؟`;
          $('importChoiceModal').classList.remove('hidden');
          $('btnImportMerge').onclick = () => {
            $('importChoiceModal').classList.add('hidden');
            applyBackupImport(parsed, 'merge');
          };
          $('btnImportReplace').onclick = () => {
            $('importChoiceModal').classList.add('hidden');
            applyBackupImport(parsed, 'replace');
          };
          $('btnImportCancel').onclick = () => {
            $('importChoiceModal').classList.add('hidden');
          };
        } else {
          applyBackupImport(parsed, 'replace');
        }
      } catch (_err) {
        showToast('ملف النسخة الاحتياطية غير صالح');
      }
    };

    $('inpImportBackup').onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        processImportedBackupText(reader.result);
        e.target.value = '';
      };
      reader.readAsText(file);
    };

    if ($('btnImportBackupSettings')) {
      $('btnImportBackupSettings').onclick = () => {
        if (window.nativePickTextFile) {
          window.nativePickTextFile(processImportedBackupText);
        } else if ($('inpImportBackup')) {
          $('inpImportBackup').value = '';
          $('inpImportBackup').click();
        }
      };
    }

    if ($('btnShowWelcomeModal')) {
      $('btnShowWelcomeModal').onclick = () => {
        if ($('chkDontShowWelcome')) {
          $('chkDontShowWelcome').checked = window.ExamStorage.isWelcomeDismissed();
        }
        if ($('welcomeModal')) $('welcomeModal').classList.remove('hidden');
      };
    }

    $('btnResetSamples').onclick = () => {
      showConfirm('هل تريد استعادة النماذج الافتراضية للمواد السبع؟', () => {
        state.exams = window.ExamStorage.resetToSamples();
        state.currentExamId = state.exams[0] ? state.exams[0].id : null;
        renderHistory();
        showToast('تمت استعادة النماذج الافتراضية');
      });
    };

    // ===== محرر المعادلات السريع المطور (v17) =====
    if ($('btnUnderlineWord')) {
      $('btnUnderlineWord').onclick = () => applyUnderlineToActiveInput();
    }
    if ($('btnBoldWord')) {
      $('btnBoldWord').onclick = () => applyBoldToActiveInput();
    }
    if ($('btnOpenEqBuilder')) {
      $('btnOpenEqBuilder').onclick = function () {
        openEquationModal({ mode: 'cursor', blockType: 'equation', initialTab: 'fraction' });
      };
      $('eqInput').oninput = function () {
        var v = $('eqInput').value;
        state.eqTokens = v ? [v] : [];
        renderEqTokensBar();
        updateEqPreview();
      };

      document.querySelectorAll('[data-eq-main]').forEach(function (tab) {
        tab.onclick = function () {
          setEqMainTab(tab.dataset.eqMain);
          updateEqPreview();
        };
      });

      document.querySelectorAll('[data-iraq-cat]').forEach(function (tab) {
        tab.onclick = function () {
          state.activeEqIraqCat = tab.dataset.iraqCat;
          document.querySelectorAll('[data-iraq-cat]').forEach(function (t) {
            t.classList.toggle('active', t === tab);
          });
          renderIraqTemplates();
        };
      });

      document.querySelectorAll('[data-eq-builder]').forEach(function (tab) {
        tab.onclick = function () {
          setEqBuilderTab(tab.dataset.eqBuilder);
          updateEqPreview();
        };
      });

      [
        'eqFracNum', 'eqFracDen', 'eqRootDeg', 'eqRootBody', 'eqPowBase', 'eqPowExp',
        'eqCalcLow', 'eqCalcHigh', 'eqCalcExpr', 'eqSpecA', 'eqSpecB',
        'eqSysPrefix', 'eqSysRow0', 'eqSysRow1', 'eqSysRow2',
        'eqChemTop', 'eqChemBot', 'eqIsoMass', 'eqIsoAtomic', 'eqIsoSym'
      ].forEach(function (id) {
        var el = $(id);
        if (!el) return;
        el.onfocus = function () { state.eqActiveSlotInput = el; };
        el.oninput = updateEqPreview;
      });

      document.querySelectorAll('.eq-helper-chips .eq-chip-btn').forEach(function (btn) {
        btn.onclick = function () {
          var wrap = btn.closest('.eq-helper-chips');
          var chipTgt = wrap ? wrap.dataset.chipTarget : '';
          var fallbackId = chipTgt === 'root' ? 'eqRootBody'
            : (chipTgt === 'matrix' ? 'eqMat00'
              : (chipTgt === 'system' ? 'eqSysRow0' : 'eqFracNum'));
          var target = (state.eqActiveSlotInput && document.body.contains(state.eqActiveSlotInput) && state.eqActiveSlotInput.closest('#eqPanel-' + state.activeEqBuilder))
            ? state.eqActiveSlotInput
            : $(fallbackId);
          if (target) {
            insertAtCursor(target, btn.dataset.chip);
            updateEqPreview();
          }
        };
      });

      $('btnAddVisualFrac').onclick = function () {
        var num = $('eqFracNum').value.trim();
        var den = $('eqFracDen').value.trim();
        if (!num && !den) {
          showToast('يرجى إدخال البسط والمقام أولاً');
          $('eqFracNum').focus();
          return;
        }
        pushEqPart('[frac:' + (num || '1') + '|' + (den || '1') + ']');
        $('eqFracNum').value = '';
        $('eqFracDen').value = '';
        updateEqPreview();
      };

      $('btnAddVisualRoot').onclick = function () {
        var deg = $('eqRootDeg').value.trim();
        var body = $('eqRootBody').value.trim();
        if (!body) {
          showToast('يرجى إدخال المقدار داخل الجذر');
          $('eqRootBody').focus();
          return;
        }
        pushEqPart((deg && deg !== '2') ? '[nthroot:' + deg + '|' + body + ']' : '[sqrt:' + body + ']');
        $('eqRootDeg').value = '';
        $('eqRootBody').value = '';
        updateEqPreview();
      };

      document.querySelectorAll('[data-pow-mode]').forEach(function (b) {
        b.onclick = function () {
          state.eqPowMode = b.dataset.powMode;
          document.querySelectorAll('[data-pow-mode]').forEach(function (x) { x.classList.toggle('active', x === b); });
          if ($('eqPowExpGroup')) $('eqPowExpGroup').classList.toggle('hidden', state.eqPowMode === 'vec');
          if ($('eqPowExpLabel')) {
            $('eqPowExpLabel').textContent = state.eqPowMode === 'sub' ? 'الدليل السفلي (الأسفل)' : 'الأس (الأعلى)';
          }
          updateEqPreview();
        };
      });
      $('btnAddVisualPow').onclick = function () {
        var base = $('eqPowBase').value.trim();
        var exp = $('eqPowExp').value.trim();
        if (state.eqPowMode === 'vec') {
          if (!base) { showToast('يرجى إدخال رمز المتجه أولاً'); return; }
          pushEqPart('[vec:' + base + ']');
        } else {
          if (!base || !exp) { showToast('يرجى إدخال الأساس والأس أولاً'); return; }
          pushEqPart(state.eqPowMode === 'sub' ? (base + '_[' + exp + ']') : (base + '^[' + exp + ']'));
        }
        $('eqPowBase').value = '';
        $('eqPowExp').value = '';
        updateEqPreview();
      };

      document.querySelectorAll('[data-calc-mode]').forEach(function (b) {
        b.onclick = function () {
          state.eqCalcMode = b.dataset.calcMode;
          document.querySelectorAll('[data-calc-mode]').forEach(function (x) { x.classList.toggle('active', x === b); });
          var isLim = state.eqCalcMode === 'lim';
          if ($('eqCalcHighGroup')) $('eqCalcHighGroup').classList.toggle('hidden', isLim);
          if ($('eqCalcLowLbl')) $('eqCalcLowLbl').textContent = isLim ? 'الشرط (مثل x→0)' : 'الحد السفلي (اتركه فارغاً لغير المحدد)';
          updateEqPreview();
        };
      });
      $('btnAddVisualCalc').onclick = function () {
        var low = $('eqCalcLow').value.trim();
        var high = $('eqCalcHigh').value.trim();
        var expr = $('eqCalcExpr').value.trim();
        if (!expr) { showToast('يرجى إدخال الدالة أو المقدار'); $('eqCalcExpr').focus(); return; }
        var part = state.eqCalcMode === 'lim'
          ? '[lim:' + (low || 'x→0') + '|' + expr + ']'
          : '[' + state.eqCalcMode + ':' + low + '|' + high + '|' + expr + ']';
        pushEqPart(part);
        $('eqCalcLow').value = '';
        $('eqCalcHigh').value = '';
        $('eqCalcExpr').value = '';
        updateEqPreview();
      };

      document.querySelectorAll('[data-spec-mode]').forEach(function (b) {
        b.onclick = function () {
          state.eqSpecMode = b.dataset.specMode;
          document.querySelectorAll('[data-spec-mode]').forEach(function (x) { x.classList.toggle('active', x === b); });
          var isAbs = state.eqSpecMode === 'abs';
          if ($('eqSpecAGroup')) $('eqSpecAGroup').classList.toggle('hidden', isAbs);
          if ($('eqSpecALbl')) {
            $('eqSpecALbl').textContent = state.eqSpecMode === 'log' ? 'الأساس (مثل 10 أو a)' : 'العدد العلوي (n)';
          }
          if ($('eqSpecBLbl')) {
            $('eqSpecBLbl').textContent = isAbs ? 'المقدار داخل المطلق' : (state.eqSpecMode === 'log' ? 'العدد / المقدار' : 'العدد السفلي (r)');
          }
          updateEqPreview();
        };
      });
      if ($('btnAddVisualSpecial')) {
        $('btnAddVisualSpecial').onclick = function () {
          var part = buildPendingVisualPart();
          if (!part) { showToast('يرجى إدخال القيم المطلوبة'); return; }
          pushEqPart(part);
          $('eqSpecA').value = '';
          $('eqSpecB').value = '';
          updateEqPreview();
        };
      }

      renderMatrixInputs(false);
      updateSystemPanelUI();

      document.querySelectorAll('[data-mat-mode]').forEach(function (b) {
        b.onclick = function () {
          state.eqMatMode = b.dataset.matMode;
          renderMatrixInputs(true);
          updateEqPreview();
        };
      });
      document.querySelectorAll('[data-mat-size]').forEach(function (b) {
        b.onclick = function () {
          state.eqMatSize = b.dataset.matSize;
          renderMatrixInputs(true);
          updateEqPreview();
        };
      });
      $('btnAddVisualMatrix').onclick = function () {
        var part = buildPendingVisualPart();
        if (!part) { showToast('يرجى إدخال عناصر المصفوفة'); return; }
        pushEqPart(part);
        if ($('eqMatrixInputs')) {
          $('eqMatrixInputs').querySelectorAll('input').forEach(function (inp) { inp.value = ''; });
        }
        updateEqPreview();
      };

      document.querySelectorAll('[data-sys-mode]').forEach(function (b) {
        b.onclick = function () {
          state.eqSysMode = b.dataset.sysMode;
          updateSystemPanelUI();
          updateEqPreview();
        };
      });
      document.querySelectorAll('[data-sys-rows]').forEach(function (b) {
        b.onclick = function () {
          state.eqSysRows = Number(b.dataset.sysRows) === 3 ? 3 : 2;
          updateSystemPanelUI();
          updateEqPreview();
        };
      });
      if ($('btnAddVisualSystem')) {
        $('btnAddVisualSystem').onclick = function () {
          var part = buildPendingVisualPart();
          if (!part) { showToast('يرجى إدخال سطر واحد على الأقل'); return; }
          pushEqPart(part);
          ['eqSysRow0', 'eqSysRow1', 'eqSysRow2'].forEach(function (id) { if ($(id)) $(id).value = ''; });
          updateEqPreview();
        };
      }

      document.querySelectorAll('[data-chem-mode]').forEach(function (b) {
        b.onclick = function () {
          state.eqChemMode = b.dataset.chemMode;
          document.querySelectorAll('[data-chem-mode]').forEach(function (x) { x.classList.toggle('active', x === b); });
          var isIso = state.eqChemMode === 'iso';
          if ($('eqChemArrowFields')) $('eqChemArrowFields').classList.toggle('hidden', isIso);
          if ($('eqChemIsoFields')) $('eqChemIsoFields').classList.toggle('hidden', !isIso);
          updateEqPreview();
        };
      });
      if ($('btnAddVisualChem')) {
        $('btnAddVisualChem').onclick = function () {
          var part = buildPendingVisualPart();
          if (!part) { showToast('يرجى إدخال الشروط أو رمز العنصر'); return; }
          pushEqPart(part);
          ['eqChemTop', 'eqChemBot', 'eqIsoMass', 'eqIsoAtomic', 'eqIsoSym'].forEach(function (id) { if ($(id)) $(id).value = ''; });
          updateEqPreview();
        };
      }

      $('btnEqPlainAdd').onclick = function () {
        var txt = $('eqPlainAddInput').value.trim();
        if (!txt) return;
        var pending = buildPendingVisualPart();
        if (pending) {
          pushEqPart(pending);
          clearVisualBuilderFields();
        }
        pushEqPart(txt);
        $('eqPlainAddInput').value = '';
        updateEqPreview();
      };
      $('eqPlainAddInput').onkeydown = function (e) {
        if (e.key === 'Enter') {
          e.preventDefault();
          $('btnEqPlainAdd').click();
        }
      };

      document.querySelectorAll('#eqQuickOpsStrip .eq-op-btn, #eqQuickVarsStrip .eq-var-btn').forEach(function (btn) {
        btn.onclick = function () {
          var pending = buildPendingVisualPart();
          if (pending) {
            pushEqPart(pending);
            clearVisualBuilderFields();
          }
          pushEqPart(btn.dataset.eqOp);
        };
      });

      if ($('btnEqBackspace')) {
        $('btnEqBackspace').onclick = function () {
          if (!state.eqTokens.length) return;
          state.eqHistory.push(state.eqTokens.slice());
          state.eqTokens.pop();
          syncEqInputFromTokens();
        };
      }
      $('btnEqUndo').onclick = function () {
        if (state.eqHistory.length) {
          state.eqTokens = state.eqHistory.pop();
        } else {
          state.eqTokens = [];
        }
        syncEqInputFromTokens();
      };
      $('btnEqClear').onclick = function () {
        state.eqHistory.push(state.eqTokens.slice());
        state.eqTokens = [];
        clearVisualBuilderFields();
        syncEqInputFromTokens();
      };

      if ($('btnToggleEqRaw')) {
        $('btnToggleEqRaw').onclick = function () {
          $('eqRawBox').classList.toggle('hidden');
        };
      }

      document.querySelectorAll('[data-eq-tab]').forEach(function (tab) {
        tab.onclick = function () {
          state.activeEqTab = tab.dataset.eqTab;
          document.querySelectorAll('[data-eq-tab]').forEach(function (t) { t.classList.toggle('active', t === tab); });
          renderEqTabButtons();
        };
      });

      $('btnCloseEqModal').onclick = function () { $('equationModal').classList.add('hidden'); };
      $('btnCancelEq').onclick = function () { $('equationModal').classList.add('hidden'); };
      $('btnInsertEq').onclick = () => {
        const pending = buildPendingVisualPart();
        if (pending) {
          pushEqPart(pending);
          clearVisualBuilderFields();
        }
        const eq = $('eqInput').value.trim();
        if (!eq) {
          showToast('يرجى إدخال البسط والمقام أو كتابة المعادلة أولاً');
          return;
        }
        if (state.eqTarget.mode === 'newBlock') {
          state.modalBlocks.push({ type: state.eqTarget.blockType || 'equation', text: eq });
          renderModalBlocks();
        } else if (state.eqTarget.mode === 'editBlock' && state.modalBlocks[state.eqTarget.blockIdx]) {
          state.modalBlocks[state.eqTarget.blockIdx].text = eq;
          renderModalBlocks();
        } else if (state.eqTarget.mode === 'subEq' && typeof state.eqTarget.onSave === 'function') {
          state.eqTarget.onSave(eq);
        } else {
          const target = (state.eqTarget.targetEl && document.body.contains(state.eqTarget.targetEl))
            ? state.eqTarget.targetEl
            : (state.lastFocusedInput && document.body.contains(state.lastFocusedInput)
                ? state.lastFocusedInput
                : $('qText'));
          insertAtCursor(target, eq);
        }
        $('equationModal').classList.add('hidden');
      };
    }

    // ===== الرسالة الترحيبية =====
    const closeWelcomeModal = () => {
      if ($('chkDontShowWelcome')) {
        window.ExamStorage.setWelcomeDismissed($('chkDontShowWelcome').checked);
      }
      if ($('welcomeModal')) $('welcomeModal').classList.add('hidden');
    };
    if ($('btnCloseWelcome')) {
      $('btnCloseWelcome').onclick = closeWelcomeModal;
    }
    if ($('welcomeModal')) {
      $('welcomeModal').onclick = (e) => {
        if (e.target === $('welcomeModal')) closeWelcomeModal();
      };
    }

    // ===== استوديو الرسم الهندسي التفاعلي =====
    if ($('btnOpenGeoBuilder') && window.ExamGeometry) {
      $('btnOpenGeoBuilder').onclick = () => openGeometryStudio(null, null);

      $('btnGeoReplaceShape').onclick = () => {
        if (!state.geoScene) return;
        const pid = $('geoPresetSelect').value;
        const idx = state.geoScene.selectedShapeIndex || 0;
        state.geoScene.shapes[idx] = window.ExamGeometry.clonePreset(pid);
        renderGeometryStudio();
      };

      $('btnGeoAddShape').onclick = () => {
        if (!state.geoScene) return;
        const pid = $('geoPresetSelect').value;
        const newSh = window.ExamGeometry.clonePreset(pid);
        // إزاحة بسيطة حتى لا يتطابق تماماً مع الشكل السابق
        newSh.points.forEach((p) => {
          p.x = Math.min(380, p.x + 25);
          p.y = Math.min(245, p.y + 15);
        });
        state.geoScene.shapes.push(newSh);
        state.geoScene.selectedShapeIndex = state.geoScene.shapes.length - 1;
        renderGeometryStudio();
      };

      $('geoFillToggle').onchange = (e) => {
        const sh = getSelectedGeoShape();
        if (!sh) return;
        sh.fill = e.target.checked;
        renderGeometryCanvasOnly();
      };

      $('geoGridToggle').onchange = (e) => {
        if (!state.geoScene) return;
        state.geoScene.showGridOnExport = e.target.checked;
        renderGeometryCanvasOnly();
      };

      $('geoStrokeColor').oninput = (e) => {
        const sh = getSelectedGeoShape();
        if (!sh) return;
        sh.stroke = e.target.value;
        renderGeometryCanvasOnly();
      };

      $('geoWidthRange').oninput = (e) => {
        if (!state.geoScene) return;
        state.geoScene.paperWidthPct = Number(e.target.value);
        $('geoWidthLbl').textContent = `${state.geoScene.paperWidthPct}%`;
      };

      $('geoCaptionInput').oninput = (e) => {
        if (!state.geoScene) return;
        state.geoScene.caption = e.target.value;
      };

      document.querySelectorAll('[data-geo-align]').forEach((btn) => {
        btn.onclick = () => {
          if (!state.geoScene) return;
          const nextAlign = btn.dataset.geoAlign;
          state.geoScene.align = nextAlign;
          if (nextAlign !== 'center' && (Number(state.geoScene.paperWidthPct) || 68) > 55) {
            state.geoScene.paperWidthPct = 45;
          } else if (nextAlign === 'center' && (Number(state.geoScene.paperWidthPct) || 45) < 50) {
            state.geoScene.paperWidthPct = 65;
          }
          renderGeometryStudio();
        };
      });

      if ($('geoSideTextInput')) {
        $('geoSideTextInput').onfocus = () => { state.lastFocusedInput = $('geoSideTextInput'); };
        $('geoSideTextInput').oninput = (e) => {
          if (!state.geoScene) return;
          state.geoScene.sideText = e.target.value;
        };
      }

      if ($('btnGeoSideEq')) {
        $('btnGeoSideEq').onclick = () => {
          const ta = $('geoSideTextInput');
          if (!ta) return;
          state.lastFocusedInput = ta;
          openEquationModal({ mode: 'cursor', blockType: 'equation', targetEl: ta });
        };
      }

      if ($('btnGeoAddCircuitNode')) {
        $('btnGeoAddCircuitNode').onclick = () => {
          const sh = getSelectedGeoShape();
          if (!sh || sh.kind !== 'circuit') return;
          const nextChar = String.fromCharCode(65 + (sh.points.length % 26));
          sh.points.push({ x: 200, y: 130, label: nextChar });
          renderGeometryStudio();
          showToast(`تمت إضافة العقدة ${nextChar} — اسحبها للموضع المطلوب`);
        };
      }

      if ($('btnGeoAddCircuitComp')) {
        $('btnGeoAddCircuitComp').onclick = () => {
          const sh = getSelectedGeoShape();
          if (!sh || sh.kind !== 'circuit' || !sh.points || sh.points.length < 2) return;
          if (!Array.isArray(sh.components)) sh.components = [];
          const n = sh.points.length;
          sh.components.push({
            from: 0,
            to: Math.min(1, n - 1),
            type: 'resistor',
            label: 'R',
            polarity: 1,
            labelSide: 'out',
            currentLabel: '',
            currentDir: 0,
            currentPos: 0.80
          });
          renderGeometryStudio();
        };
      }

      $('btnGeoAutoAngles').onclick = () => {
        const sh = getSelectedGeoShape();
        if (!sh || sh.kind !== 'polygon' || sh.points.length < 3) return;
        sh.points.forEach((p, idx) => {
          const deg = window.ExamGeometry.computeVertexAngleDeg(sh, idx);
          if (deg !== null) {
            p.showAngle = true;
            if (Math.abs(deg - 90) <= 2) {
              p.angleType = 'right';
              p.angleText = '90°';
            } else {
              p.angleType = 'arc';
              p.angleText = `${deg}°`;
            }
          }
        });
        renderGeometryStudio();
        showToast('تم حساب جميع الزوايا تلقائياً');
      };

      $('btnGeoAddVertex').onclick = () => {
        const sh = getSelectedGeoShape();
        if (!sh || sh.kind !== 'polygon' || sh.points.length < 2) return;
        const last = sh.points[sh.points.length - 1];
        const first = sh.points[0];
        const nextChar = String.fromCharCode(65 + (sh.points.length % 26));
        sh.points.push({
          x: Math.round((last.x + first.x) / 2),
          y: Math.round((last.y + first.y) / 2),
          label: nextChar,
          showAngle: false,
          angleType: 'arc',
          angleText: ''
        });
        if (!Array.isArray(sh.edgeLabels)) sh.edgeLabels = [];
        sh.edgeLabels.push('');
        renderGeometryStudio();
      };

      $('btnCloseGeoModal').onclick = () => $('geometryModal').classList.add('hidden');
      $('btnCancelGeo').onclick = () => $('geometryModal').classList.add('hidden');
      $('btnInsertGeo').onclick = () => {
        if (!state.geoScene) return;
        const cleanSvg = window.ExamGeometry.buildSceneSVG(state.geoScene, false);
        const dataUrl = window.ExamGeometry.svgToDataUrl(cleanSvg);
        const geoBlock = {
          type: 'geometry',
          src: dataUrl,
          widthPct: state.geoScene.paperWidthPct || 68,
          align: state.geoScene.align || 'center',
          sideText: state.geoScene.sideText || '',
          caption: (state.geoScene.caption || '').trim(),
          scene: JSON.parse(JSON.stringify(state.geoScene))
        };

        if (state.geoTarget.blockIdx !== null && state.modalBlocks[state.geoTarget.blockIdx]) {
          state.modalBlocks[state.geoTarget.blockIdx] = geoBlock;
        } else {
          state.modalBlocks.push(geoBlock);
        }
        renderModalBlocks();
        $('geometryModal').classList.add('hidden');
        showToast('تم إدراج الرسم الهندسي في السؤال');
      };

      bindGeometryDragging();
    }

    // ===== الربط الأصلي مع أندرويد (طباعة / تصدير / مشاركة / صور / نسخ احتياطي) =====
    const buildPreviewPayload = (ext) => {
      const exportOpts = { externalExport: ext === 'html' };
      if (state.previewScope === 'all') {
        const sorted = getSortedExamsForPreview();
        if (!sorted.length) {
          showToast('لا توجد نماذج محفوظة');
          return null;
        }
        return {
          html: window.ExamRenderer.buildAllExamsStandaloneHtml(sorted, state.settings, exportOpts),
          title: 'All_Exams_A4',
          fname: `All_Exams_A4.${ext}`
        };
      }
      const exam = getCurrentExam();
      if (!exam) return null;
      const title = exam.docName || exam.examTitle || 'ExamPaper_A4';
      const safeBase = title.replace(/[^\u0600-\u06FFa-zA-Z0-9_-]+/g, '_') || 'ExamPaper_A4';
      return {
        html: window.ExamRenderer.buildStandaloneHtml(exam, state.settings, exportOpts),
        title,
        fname: `${safeBase}.${ext}`
      };
    };

    $('btnPrintPdf').onclick = () => {
      const payload = buildPreviewPayload('pdf');
      if (!payload) return;
      if (window.nativePrintHtml) {
        showToast('جاري تجهيز ورقة A4 للطباعة / PDF...');
        window.nativePrintHtml(payload.html, payload.title);
      } else if (window.FlutterBridge && typeof window.FlutterBridge.postMessage === 'function') {
        showToast('جاري تجهيز ورقة A4 للطباعة / PDF...');
        window.FlutterBridge.postMessage(JSON.stringify({ type: 'print', html: payload.html, title: payload.title }));
      } else {
        window.print();
      }
    };

    if ($('btnSavePdf')) {
      $('btnSavePdf').onclick = () => {
        const payload = buildPreviewPayload('pdf');
        if (!payload) return;
        if (window.nativeSavePdf) {
          showToast('جاري حفظ ملف PDF مباشرة...');
          window.nativeSavePdf(payload.html, payload.fname);
        } else if (window.FlutterBridge && typeof window.FlutterBridge.postMessage === 'function') {
          showToast('جاري حفظ ملف PDF مباشرة...');
          window.FlutterBridge.postMessage(JSON.stringify({ type: 'savePdf', html: payload.html, filename: payload.fname }));
        } else {
          showToast('الحفظ المباشر متاح داخل تطبيق أندرويد، سيتم فتح نافذة الطباعة');
          window.print();
        }
      };
    }

    $('btnExportHtml').onclick = () => {
      const payload = buildPreviewPayload('html');
      if (!payload) return;
      if (window.nativeExportFile) {
        window.nativeExportFile(payload.fname, payload.html, 'text/html', false);
      } else {
        const blob = new Blob([payload.html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = payload.fname;
        a.click();
        URL.revokeObjectURL(url);
        showToast('تم تصدير ورقة الامتحان');
      }
    };

    if ($('btnSharePaper')) {
      $('btnSharePaper').onclick = () => {
        const payload = buildPreviewPayload('html');
        if (!payload) return;
        if (window.nativeExportFile) {
          window.nativeExportFile(payload.fname, payload.html, 'text/html', true);
        } else {
          showToast('المشاركة متاحة داخل تطبيق الأندرويد');
        }
      };
    }

    const logoLabel = document.querySelector('label[for="inpLogoFile"]');
    if (logoLabel) {
      logoLabel.addEventListener('click', (e) => {
        if (window.nativePickImage) {
          e.preventDefault();
          window.nativePickImage((dataUrl) => {
            if (!dataUrl) return;
            compressImageDataUrl(dataUrl, (compressed) => {
              const exam = getCurrentExam();
              if (!exam) return;
              exam.logo = compressed;
              persistExams();
              renderEditor();
              showToast('تم رفع الشعار');
            }, 900, 0.88);
          });
        }
      });
    }

    const qImgLabel = document.querySelector('label[for="qImageFile"]');
    if (qImgLabel) {
      qImgLabel.addEventListener('click', (e) => {
        if (window.nativePickImage) {
          e.preventDefault();
          window.nativePickImage((dataUrl) => {
            if (!dataUrl) return;
            compressImageDataUrl(dataUrl, (compressed) => {
              state.modalQuestionImage = compressed;
              updateModalImagePreview();
            });
          });
        }
      });
    }

    const importLabel = document.querySelector('label[for="inpImportBackup"]');
    if (importLabel) {
      importLabel.addEventListener('click', (e) => {
        if (window.nativePickTextFile) {
          e.preventDefault();
          window.nativePickTextFile(processImportedBackupText);
        }
      });
    }

    window.addEventListener('resize', () => {
      if (state.view === 'preview') updatePaperScale();
      if (state.view === 'editor' && state.editorTab === 'questions') updateInlinePaperScale();
    });
  }

  // دعم ذكي لزر الرجوع في أندرويد (يغلق النوافذ المنبثقة ثم يعود للرئيسية قبل الخروج)
  window.__handleNativeBack = function () {
    var modals = ['importChoiceModal', 'confirmModal', 'equationModal', 'geometryModal', 'sectionModal', 'questionModal', 'welcomeModal'];
    for (var i = 0; i < modals.length; i++) {
      var m = $(modals[i]);
      if (m && !m.classList.contains('hidden')) {
        if (modals[i] === 'welcomeModal' && $('chkDontShowWelcome')) {
          window.ExamStorage.setWelcomeDismissed($('chkDontShowWelcome').checked);
        }
        m.classList.add('hidden');
        return 'handled';
      }
    }
    if (state.view !== 'history') {
      navigate('history');
      return 'handled';
    }
    return 'exit';
  };

  function init() {
    state.settings = window.ExamStorage.getSettings();
    state.exams = window.ExamStorage.getExams();
    applyTheme();
    bindEvents();

    // فتح التطبيق على الشاشة الرئيسية النظيفة (إنشاء امتحان جديد + النماذج السابقة تحتها)
    navigate('history');

    // إظهار الرسالة الترحيبية عند أول تشغيل فقط (ويمكن إعادة عرضها من الإعدادات)
    if ($('welcomeModal') && !window.ExamStorage.isWelcomeDismissed()) {
      $('welcomeModal').classList.remove('hidden');
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
