// محرك رسم وتقسيم صفحات ورقة الامتحان A4 المطابق 100% للطباعة وPDF (RTL و LTR)
window.ExamRenderer = {
  // أبعاد A4 القياسية بدقة 96 DPI (210mm x 297mm)
  A4_W: 794,
  A4_H: 1123,
  // المساحة الصافية داخل الإطار (بخصم 8mm هامش خارجي * 2 + بادينج الإطار)
  FRAME_INNER_H: 1020,

  calcTotalMarks(exam) {
    return (exam.questions || []).reduce((sum, q) => {
      if (q && q.type === 'section') return sum;
      return sum + (Number(q.marks) || 0);
    }, 0);
  },

  computeQuestionNumbers(questions) {
    let num = 0;
    return (questions || []).map((q) => {
      if (q && q.type === 'section') {
        if (q.resetNumbering) num = 0;
        return null;
      }
      num += 1;
      return num;
    });
  },

  getDisplaySubject(exam) {
    if (exam.dir === 'ltr') {
      const map = {
        'اللغة الإنكليزية': 'English',
        'الرياضيات': 'Mathematics',
        'الفيزياء': 'Physics',
        'الكيمياء': 'Chemistry',
        'الأحياء': 'Biology',
        'العلوم': 'Science',
        'اللغة العربية': 'Arabic',
        'التربية الإسلامية': 'Islamic Studies',
        'الاجتماعيات': 'Social Studies',
        'الحاسوب': 'Computer Science'
      };
      return map[exam.subject] || exam.subject || 'English';
    }
    return exam.subject || '';
  },

  cleanQuestionTitle(text, isLTR) {
    const raw = String(text || '').trim();
    // منع تكرار Q1 أو س1 إذا كتبها الأستاذ داخل نص السؤال
    if (isLTR) {
      return raw.replace(/^Q\s*\d+\s*[:/.\-–]?\s*/i, '');
    }
    return raw.replace(/^س\s*\d+\s*[:/.\-–]?\s*/, '');
  },

  getLabels(isLTR) {
    return isLTR
      ? {
          subject: 'Subject:',
          grade: 'Class:',
          date: 'Date:',
          time: 'Time:',
          term: 'Year:',
          teacherLabel: 'Teacher',
          studentName: 'Student Name :',
          qPrefix: (i) => `Q${i + 1} /`,
          markUnit: 'Marks',
          pageOf: (p, n) => `Page ${p} of ${n}`,
          turnOver: '( Turn Over )',
          listA: 'List A',
          listB: 'List B',
          branches: window.ExamTemplates.englishBranchLetters
        }
      : {
          subject: 'المادة:',
          grade: 'الصف:',
          date: 'التاريخ:',
          time: 'الوقت:',
          term: 'العام الدراسي:',
          teacherLabel: 'مدرس المادة',
          studentName: 'اسم الطالب :',
          qPrefix: (i) => `س${i + 1} /`,
          markUnit: 'درجة',
          pageOf: (p, n) => `صفحة ${p} من ${n}`,
          turnOver: '( اقلب الورقة )',
          listA: 'القائمة (أ)',
          listB: 'القائمة (ب)',
          branches: window.ExamTemplates.arabicBranchLetters
        };
  },

  normalizeRichItem(item) {
    if (item && typeof item === 'object') {
      return {
        label: String(item.label || ''),
        text: String(item.text || ''),
        afterText: String(item.afterText || ''),
        marks: String(item.marks || ''),
        subLayout: item.subLayout || 'cols-2',
        subOptions: Array.isArray(item.subOptions)
          ? item.subOptions.map((s) => String(s || '')).filter((s) => s.trim() !== '')
          : [],
        subPointsLayout: item.subPointsLayout || 'vertical',
        subPoints: Array.isArray(item.subPoints)
          ? item.subPoints.map((s) => String(s || '')).filter((s) => s.trim() !== '')
          : [],
        subPoetry: Array.isArray(item.subPoetry)
          ? item.subPoetry
              .map((l) => ({ sadr: String((l && l.sadr) || ''), ajuz: String((l && l.ajuz) || '') }))
              .filter((l) => l.sadr.trim() !== '' || l.ajuz.trim() !== '')
          : [],
        subQuran: typeof item.subQuran === 'string' ? item.subQuran : '',
        subEquations: Array.isArray(item.subEquations)
          ? item.subEquations.map((s) => String(s || '')).filter((s) => s.trim() !== '')
          : []
      };
    }
    return {
      label: '',
      text: String(item || ''),
      afterText: '',
      marks: '',
      subLayout: 'cols-2',
      subOptions: [],
      subPointsLayout: 'vertical',
      subPoints: [],
      subPoetry: [],
      subQuran: '',
      subEquations: []
    };
  },

  renderSubPoetryHTML(norm, fmt) {
    if (!norm || !norm.subPoetry || !norm.subPoetry.length) return '';
    const rows = norm.subPoetry
      .map((l) => `<tr><td>${fmt(l.sadr)}</td><td class="sep">***</td><td>${fmt(l.ajuz)}</td></tr>`)
      .join('');
    return `<table class="paper-poetry-table paper-sub-poetry-table">${rows}</table>`;
  },

  renderSubQuranHTML(norm, fmt) {
    if (!norm || !norm.subQuran || !norm.subQuran.trim()) return '';
    return `<div class="paper-quran-box paper-sub-quran-box">${fmt(norm.subQuran)}</div>`;
  },

  renderSubEquationsHTML(norm, fmt) {
    if (!norm || !norm.subEquations || !norm.subEquations.length) return '';
    return norm.subEquations
      .map((eq) => `<div class="paper-sub-eq-box">${fmt(eq)}</div>`)
      .join('');
  },

  formatItemMarksHTML(norm, isLTR, esc) {
    if (!norm || !norm.marks || !norm.marks.trim()) return '';
    const raw = norm.marks.trim();
    const asciiDigits = raw.replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(',', '.');
    let label = '';
    if (/^\d+(\.\d+)?$/.test(asciiDigits)) {
      const n = Number(asciiDigits);
      if (isLTR) {
        label = `(${raw} ${n === 1 ? 'Mark' : 'Marks'})`;
      } else if (n === 1) {
        label = '(درجة واحدة)';
      } else if (n === 2) {
        label = '(درجتان)';
      } else if (n >= 3 && n <= 10) {
        label = `(${raw} درجات)`;
      } else {
        label = `(${raw} درجة)`;
      }
    } else {
      label = raw.startsWith('(') && raw.endsWith(')') ? esc(raw) : `(${esc(raw)})`;
    }
    return `<span class="paper-item-marks">${label}</span>`;
  },

  getVariantLabel(exam) {
    const v = String((exam && exam.variant) || '').trim();
    if (!v) return '';
    const isLTR = exam && exam.dir === 'ltr';
    const mapAr = { A: 'نموذج (أ)', B: 'نموذج (ب)', C: 'نموذج (ج)', 'أ': 'نموذج (أ)', 'ب': 'نموذج (ب)', 'ج': 'نموذج (ج)' };
    const mapEn = { A: 'Model (A)', B: 'Model (B)', C: 'Model (C)', 'أ': 'Model (A)', 'ب': 'Model (B)', 'ج': 'Model (C)' };
    return isLTR ? (mapEn[v] || `Model (${v})`) : (mapAr[v] || `نموذج (${v})`);
  },

  getFontFamilyCss(chosenFont, isLTR) {
    const f = chosenFont || 'Cairo';
    if (f === 'Arial') {
      return "Arial, 'Helvetica Neue', Helvetica, 'Tajawal Offline', 'Cairo Offline', 'Segoe UI', Tahoma, sans-serif";
    }
    if (isLTR) {
      if (f === 'Amiri') return "'Times New Roman', Georgia, 'Amiri', 'Amiri Offline', serif";
      if (f === 'Tajawal') return "'Tajawal', 'Tajawal Offline', Arial, sans-serif";
      return "'Times New Roman', Georgia, 'Cairo', 'Cairo Offline', serif";
    }
    if (f === 'Amiri') return "'Amiri', 'Amiri Offline', 'Traditional Arabic', 'Noto Naskh Arabic', 'Times New Roman', serif";
    if (f === 'Tajawal') return "'Tajawal', 'Tajawal Offline', 'Cairo', 'Cairo Offline', 'Noto Sans Arabic', 'Segoe UI', Tahoma, sans-serif";
    return "'Cairo', 'Cairo Offline', 'Tajawal', 'Tajawal Offline', 'Noto Kufi Arabic', 'Segoe UI', Tahoma, sans-serif";
  },

  isPureMathSegment(raw) {
    const s = String(raw || '').trim();
    if (!s) return false;
    if (/[\u0600-\u06FF]/.test(s)) return false;
    if (/\[(frac|sqrt|nthroot|vec|bar|abs|log|comb|perm|iso|int|sum|lim|matrix|det|sys|arrow|rev):/.test(s)) return true;
    const hasAlphaNum = /[A-Za-z0-9]/.test(s);
    const hasMathOp = /[=+\-−×÷*/^<>≤≥≠≈|()]/.test(s);
    return hasAlphaNum && hasMathOp;
  },

  formatExamRichText(text, isLTR, allowBlockEq = true) {
    const raw = String(text || '');
    if (!raw) return '';
    if (isLTR) return window.ExamSymbols.formatRichText(raw);

    const lines = raw.split(/\r?\n/);
    if (lines.length === 1) {
      const rendered = window.ExamSymbols.formatRichText(raw);
      return this.isPureMathSegment(raw)
        ? `<span class="math-ltr-inline" dir="ltr">${rendered}</span>`
        : rendered;
    }

    const hasArabicLine = lines.some((ln) => /[\u0600-\u06FF]/.test(ln));
    const parts = lines.map((ln) => {
      const rendered = window.ExamSymbols.formatRichText(ln);
      if (allowBlockEq && hasArabicLine && this.isPureMathSegment(ln)) {
        return { isBlock: true, html: `<span class="paper-eq-line" dir="ltr">${rendered}</span>` };
      }
      if (this.isPureMathSegment(ln)) {
        return { isBlock: false, html: `<span class="math-ltr-inline" dir="ltr">${rendered}</span>` };
      }
      return { isBlock: false, html: rendered };
    });

    let out = '';
    for (let i = 0; i < parts.length; i++) {
      if (i > 0 && !parts[i - 1].isBlock && !parts[i].isBlock) {
        out += '<br/>';
      }
      out += parts[i].html;
    }
    return out;
  },

  renderSubPointsHTML(norm, fmt, isLTR = false) {
    if (!norm || !norm.subPoints || !norm.subPoints.length) return '';
    const layout = norm.subPointsLayout || 'vertical';
    const layoutClass = layout === 'horizontal' ? 'horizontal' : (layout === 'cols-3' ? 'cols-3' : (layout === 'cols-2' ? 'cols-2' : 'vertical'));
    const fmtInline = (t) => this.formatExamRichText(t, isLTR, false);
    const rows = norm.subPoints
      .map((pt, idx) => `<div class="paper-sub-point-item"><strong>${idx + 1}-</strong><span class="paper-sub-point-text">${fmtInline(pt)}</span></div>`)
      .join('');
    return `<div class="paper-sub-points ${layoutClass}">${rows}</div>`;
  },

  renderSubOptionsHTML(norm, labels, fmt) {
    if (!norm || !norm.subOptions || !norm.subOptions.length) return '';
    const layout = norm.subLayout || 'cols-2';
    if (layout === 'list') {
      const rows = norm.subOptions
        .map((opt, idx) => `<div class="paper-sub-list-item"><strong>${idx + 1}-</strong><span>${fmt(opt)}</span></div>`)
        .join('');
      return `<div class="paper-sub-list">${rows}</div>`;
    }
    const colsClass = layout === 'cols-4' ? 'cols-4' : (layout === 'cols-3' ? 'cols-3' : 'cols-2');
    const cells = norm.subOptions
      .map((opt, idx) => `<div class="paper-sub-opt-item"><strong>${labels.branches[idx] || (idx + 1)})</strong><span>${fmt(opt)}</span></div>`)
      .join('');
    return `<div class="paper-sub-options ${colsClass}">${cells}</div>`;
  },

  renderBlockHTML(block, labels, fmt, esc) {
    if (!block || !block.type) return '';
    switch (block.type) {
      case 'equation':
        return block.text
          ? `<div class="paper-eq-block">${fmt(block.text)}</div>`
          : '';

      case 'chemistry':
        return block.text
          ? `<div class="paper-chem-block">${fmt(block.text)}</div>`
          : '';

      case 'points': {
        const isLTR = labels.markUnit === 'Marks';
        const items = (block.items || [])
          .map((it) => this.normalizeRichItem(it))
          .filter((it) => it.text.trim() || it.afterText.trim() || it.subPoints.length || it.subOptions.length || it.subPoetry.length || it.subQuran.trim() || it.subEquations.length);
        if (!items.length) return '';
        return `<div class="paper-tf-list">${items.map((it, i) => `
          <div class="paper-point-item">
            <strong>${i + 1}-</strong>
            <div class="paper-item-content">
              ${it.text.trim() ? `<div>${fmt(it.text)}</div>` : ''}
              ${this.renderSubEquationsHTML(it, fmt)}
              ${this.renderSubQuranHTML(it, fmt)}
              ${this.renderSubPoetryHTML(it, fmt)}
              ${it.afterText.trim() ? `<div class="paper-item-after-text">${fmt(it.afterText)}</div>` : ''}
              ${this.renderSubPointsHTML(it, fmt, isLTR)}
              ${this.renderSubOptionsHTML(it, labels, fmt)}
            </div>
            ${this.formatItemMarksHTML(it, isLTR, esc)}
          </div>
        `).join('')}</div>`;
      }

      case 'branches': {
        const isLTR = labels.markUnit === 'Marks';
        const items = (block.items || [])
          .map((it) => this.normalizeRichItem(it))
          .filter((it) => it.text.trim() || it.afterText.trim() || it.subPoints.length || it.subOptions.length || it.subPoetry.length || it.subQuran.trim() || it.subEquations.length);
        if (!items.length) return '';
        return `<div class="paper-branches">${items.map((it, i) => {
          const letter = (it.label && it.label.trim()) ? it.label.trim() : (labels.branches[i] || (i + 1));
          return `
          <div class="paper-branch-item">
            <strong>${esc(String(letter))}-</strong>
            <div class="paper-item-content">
              ${it.text.trim() ? `<div>${fmt(it.text)}</div>` : ''}
              ${this.renderSubEquationsHTML(it, fmt)}
              ${this.renderSubQuranHTML(it, fmt)}
              ${this.renderSubPoetryHTML(it, fmt)}
              ${it.afterText.trim() ? `<div class="paper-item-after-text">${fmt(it.afterText)}</div>` : ''}
              ${this.renderSubPointsHTML(it, fmt, isLTR)}
              ${this.renderSubOptionsHTML(it, labels, fmt)}
            </div>
            ${this.formatItemMarksHTML(it, isLTR, esc)}
          </div>
        `;
        }).join('')}</div>`;
      }

      case 'definitions': {
        const isLTR = labels.markUnit === 'Marks';
        const items = (block.items || [])
          .map((it) => this.normalizeRichItem(it))
          .filter((it) => it.text.trim());
        if (!items.length) return '';
        return `<div class="paper-defs-horizontal">${items.map((it, i) => `
          <div class="paper-def-item">
            <strong>${i + 1}-</strong>
            <span class="paper-def-text">${this.formatExamRichText(it.text, isLTR, false)}</span>
            ${this.formatItemMarksHTML(it, isLTR, esc)}
          </div>
        `).join('')}</div>`;
      }

      case 'mcq': {
        const isLTR = labels.markUnit === 'Marks';
        const items = (block.items || [])
          .map((it) => this.normalizeRichItem(it))
          .filter((it) => it.text.trim() || it.afterText.trim() || it.subPoints.length || it.subOptions.length || it.subPoetry.length || it.subQuran.trim() || it.subEquations.length);
        if (!items.length) return '';
        const cols = block.cols === 4 ? 'cols-4' : (block.cols === 3 ? 'cols-3' : 'cols-2');
        return `<div class="paper-mcq-grid ${cols}">${items.map((it, i) => `
          <div class="paper-sub-opt-item">
            <strong>${labels.branches[i] || (i + 1)})</strong>
            <div class="paper-item-content">
              ${it.text.trim() ? `<div>${fmt(it.text)}</div>` : ''}
              ${this.renderSubEquationsHTML(it, fmt)}
              ${this.renderSubQuranHTML(it, fmt)}
              ${this.renderSubPoetryHTML(it, fmt)}
              ${it.afterText.trim() ? `<div class="paper-item-after-text">${fmt(it.afterText)}</div>` : ''}
              ${this.renderSubPointsHTML(it, fmt, isLTR)}
              ${this.renderSubOptionsHTML(it, labels, fmt)}
            </div>
            ${this.formatItemMarksHTML(it, isLTR, esc)}
          </div>
        `).join('')}</div>`;
      }

      case 'table': {
        const rows = block.rows || [];
        if (!rows.length) return '';
        const headHtml = block.hasHeader && rows[0]
          ? `<thead><tr>${rows[0].map((c) => `<th>${fmt(c)}</th>`).join('')}</tr></thead>`
          : '';
        const bodyRows = block.hasHeader ? rows.slice(1) : rows;
        const bodyHtml = `<tbody>${bodyRows.map((r) => `<tr>${r.map((c) => `<td>${fmt(c)}</td>`).join('')}</tr>`).join('')}</tbody>`;
        return `<div class="paper-table-wrap"><table class="paper-custom-table">${headHtml}${bodyHtml}</table></div>`;
      }

      case 'lines': {
        const count = Math.max(1, Math.min(12, Number(block.count) || 3));
        const styleClass = block.lineStyle === 'solid' ? 'solid' : 'dotted';
        let lines = '';
        for (let i = 0; i < count; i++) {
          lines += `<div class="paper-answer-line ${styleClass}"></div>`;
        }
        return `<div class="paper-answer-lines">${lines}</div>`;
      }

      case 'geometry':
      case 'image': {
        const src = block.src || block.svgDataUrl || '';
        if (!src) return '';
        const pct = Math.max(22, Math.min(100, Number(block.widthPct) || 65));
        const align = block.align || (block.scene && block.scene.align) || 'center';
        const sideText = String(block.sideText !== undefined ? block.sideText : ((block.scene && block.scene.sideText) || '')).trim();
        const cap = block.caption ? `<div class="paper-img-caption">${esc(block.caption)}</div>` : '';
        if ((align === 'left' || align === 'right') && sideText) {
          const clampedPct = Math.max(22, Math.min(70, pct));
          return `
            <div class="paper-media-split align-${align}">
              <div class="paper-media-fig-col" style="flex:0 0 ${clampedPct}%;width:${clampedPct}%;">
                <img src="${src}" style="width:100%;max-width:100%;height:auto;" alt="شكل توضيحي" />
                ${cap}
              </div>
              <div class="paper-side-text">${fmt(sideText)}</div>
            </div>
          `;
        }
        const alignCls = (align === 'left' || align === 'right') ? ` align-${align}` : '';
        return `<div class="paper-q-img-wrap${alignCls}"><img src="${src}" style="width:${pct}%;max-width:100%;height:auto;" alt="شكل توضيحي" />${cap}</div>`;
      }

      case 'passage':
        return block.text
          ? `<div class="paper-passage-box">${fmt(block.text)}</div>`
          : '';

      case 'quran': {
        const qMain = block.text && block.text.trim()
          ? `<div class="paper-quran-box">${fmt(block.text)}</div>`
          : '';
        const qAfter = block.afterText && block.afterText.trim()
          ? `<div class="paper-block-after-text">${fmt(block.afterText)}</div>`
          : '';
        return qMain + qAfter;
      }

      case 'poetry': {
        const lines = (block.lines || []).filter((l) => l.sadr || l.ajuz);
        const beforeHtml = block.beforeText && block.beforeText.trim()
          ? `<div class="paper-block-before-text">${fmt(block.beforeText)}</div>`
          : '';
        const afterHtml = block.afterText && block.afterText.trim()
          ? `<div class="paper-block-after-text">${fmt(block.afterText)}</div>`
          : '';
        if (!lines.length && !beforeHtml && !afterHtml) return '';
        const rows = lines.map((l) => `<tr><td>${fmt(l.sadr)}</td><td class="sep">***</td><td>${fmt(l.ajuz)}</td></tr>`).join('');
        const tableHtml = lines.length ? `<table class="paper-poetry-table">${rows}</table>` : '';
        return `${beforeHtml}${tableHtml}${afterHtml}`;
      }

      case 'matching': {
        const pairs = (block.pairs || []).filter((p) => p.a || p.b);
        if (!pairs.length) return '';
        const hA = block.headA || labels.listA;
        const hB = block.headB || labels.listB;
        const rows = pairs.map((p, i) => `
          <tr>
            <td><strong>${i + 1}-</strong> ${fmt(p.a)}</td>
            <td><strong>${labels.branches[i] || (i + 1)}-</strong> ${fmt(p.b)}</td>
          </tr>
        `).join('');
        return `
          <div class="paper-table-wrap">
            <table class="paper-custom-table paper-matching-table">
              <thead><tr><th>${esc(hA)}</th><th>${esc(hB)}</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        `;
      }

      default:
        return '';
    }
  },

  renderSingleQuestionHTML(q, idx, exam, displayNum) {
    const isLTR = exam.dir === 'ltr';
    const labels = this.getLabels(isLTR);
    const fmt = (t) => this.formatExamRichText(t, isLTR, true);
    const fmtInline = (t) => this.formatExamRichText(t, isLTR, false);
    const esc = (t) => window.ExamSymbols.escapeHtml(t);

    if (q && q.type === 'section') {
      const secMarks = Number(q.marks) > 0 ? ` : (${q.marks} ${labels.markUnit})` : '';
      return `
        <div class="paper-q paper-section-header" data-qidx="${idx}" data-is-section="1">
          <div class="paper-section-title">${esc(q.title || '')}${secMarks ? `<span class="paper-section-marks">${secMarks}</span>` : ''}</div>
        </div>
      `;
    }

    const qNumber = (typeof displayNum === 'number' && displayNum > 0) ? displayNum : (idx + 1);
    const marksLabel = Number(q.marks) > 0 ? `(${q.marks} ${labels.markUnit})` : '';
    const cleanTitle = this.cleanQuestionTitle(q.text, isLTR);
    let bodyHtml = '';

    // 1. حقول السؤال التقليدية (الآيات، القطع، الشعر، النقاط، الفروع، الاختيارات)
    if (q.type === 'quran' && q.quranText) {
      bodyHtml += `<div class="paper-quran-box">${fmt(q.quranText)}</div>`;
    }

    if (q.type === 'passage' && q.passageText) {
      bodyHtml += `<div class="paper-passage-box">${fmt(q.passageText)}</div>`;
    }

    if (q.type === 'poetry' && Array.isArray(q.poetryLines) && q.poetryLines.length) {
      const rows = q.poetryLines.map((line) => `
        <tr>
          <td>${fmt(line.sadr)}</td>
          <td class="sep">***</td>
          <td>${fmt(line.ajuz)}</td>
        </tr>
      `).join('');
      bodyHtml += `<table class="paper-poetry-table">${rows}</table>`;
    }

    if ((q.type === 'poetry' || q.type === 'quran') && q.afterText && String(q.afterText).trim()) {
      bodyHtml += `<div class="paper-block-after-text">${fmt(q.afterText)}</div>`;
    }

    if (Array.isArray(q.items) && q.items.length) {
      const normItems = q.items
        .map((it) => this.normalizeRichItem(it))
        .filter((it) => it.text.trim() || it.afterText.trim() || it.subPoints.length || it.subOptions.length || it.subPoetry.length || it.subQuran.trim() || it.subEquations.length);
      if (normItems.length) {
        const hasAnySub = normItems.some((it) => it.subPoints.length > 0 || it.subOptions.length > 0 || it.subPoetry.length > 0 || it.subQuran.trim() !== '' || it.afterText.trim() !== '' || it.subEquations.length > 0);
        if (q.type === 'definitions') {
          const defs = normItems.map((it, i) => `
            <div class="paper-def-item">
              <strong>${i + 1}-</strong>
              <span class="paper-def-text">${fmtInline(it.text)}</span>
              ${this.formatItemMarksHTML(it, isLTR, esc)}
            </div>
          `).join('');
          bodyHtml += `<div class="paper-defs-horizontal">${defs}</div>`;
        } else if (q.type === 'mcq' && !hasAnySub) {
          const opts = normItems.map((it, i) => `<div class="paper-point-item"><strong>${i + 1}-</strong><div class="paper-item-content">${fmt(it.text)}</div>${this.formatItemMarksHTML(it, isLTR, esc)}</div>`).join('');
          const qCols = q.mcqCols === 4 ? 'cols-4' : (q.mcqCols === 3 ? 'cols-3' : 'cols-2');
          bodyHtml += `<div class="paper-mcq-grid ${qCols}">${opts}</div>`;
        } else if (q.type === 'mcq' || q.type === 'tf' || q.type === 'fill') {
          const list = normItems.map((it, i) => `
            <div class="paper-point-item">
              <strong>${i + 1}-</strong>
              <div class="paper-item-content">
                ${it.text.trim() ? `<div>${fmt(it.text)}</div>` : ''}
                ${this.renderSubEquationsHTML(it, fmt)}
              ${this.renderSubQuranHTML(it, fmt)}
                ${this.renderSubPoetryHTML(it, fmt)}
                ${it.afterText.trim() ? `<div class="paper-item-after-text">${fmt(it.afterText)}</div>` : ''}
                ${this.renderSubPointsHTML(it, fmt, isLTR)}
                ${this.renderSubOptionsHTML(it, labels, fmt)}
              </div>
              ${this.formatItemMarksHTML(it, isLTR, esc)}
            </div>
          `).join('');
          bodyHtml += `<div class="paper-tf-list">${list}</div>`;
        } else {
          const list = normItems.map((it, i) => {
            const letter = (it.label && it.label.trim()) ? it.label.trim() : (labels.branches[i] || (i + 1));
            return `
              <div class="paper-branch-item">
                <strong>${esc(String(letter))}-</strong>
                <div class="paper-item-content">
                  ${it.text.trim() ? `<div>${fmt(it.text)}</div>` : ''}
                  ${this.renderSubEquationsHTML(it, fmt)}
              ${this.renderSubQuranHTML(it, fmt)}
                  ${this.renderSubPoetryHTML(it, fmt)}
                  ${it.afterText.trim() ? `<div class="paper-item-after-text">${fmt(it.afterText)}</div>` : ''}
                  ${this.renderSubPointsHTML(it, fmt, isLTR)}
                  ${this.renderSubOptionsHTML(it, labels, fmt)}
                </div>
                ${this.formatItemMarksHTML(it, isLTR, esc)}
              </div>
            `;
          }).join('');
          bodyHtml += `<div class="paper-branches">${list}</div>`;
        }
      }
    }

    // 2. الكتل الغنية المضافة عبر شريط «أضف إلى السؤال»
    // إذا كان هناك رسم هندسي أو صورة بمحاذاة أقصى اليسار أو اليمين بدون نص مجاور مستقل، نضعه تلقائياً بمحاذاة نص ومعادلات السؤال
    const allBlocks = Array.isArray(q.blocks) ? q.blocks : [];
    let sideHeroBlock = null;
    const remainingBlocks = [];
    allBlocks.forEach((b) => {
      if (!b) return;
      const bAlign = b.align || (b.scene && b.scene.align) || 'center';
      const bSideText = String(b.sideText !== undefined ? b.sideText : ((b.scene && b.scene.sideText) || '')).trim();
      const bSrc = b.src || b.svgDataUrl || '';
      if (!sideHeroBlock && (b.type === 'geometry' || b.type === 'image') && bSrc && (bAlign === 'left' || bAlign === 'right') && !bSideText) {
        sideHeroBlock = b;
      } else {
        remainingBlocks.push(b);
      }
    });

    const nonImageBlocks = remainingBlocks.filter((b) => b && b.type !== 'image');
    const imageBlocks = remainingBlocks.filter((b) => b && b.type === 'image');

    if (nonImageBlocks.length) {
      bodyHtml += nonImageBlocks.map((b) => this.renderBlockHTML(b, labels, fmt, esc)).join('');
    }

    // 3. الصور المرفقة من الجهاز تظهر في نهاية السؤال (ما لم تكن جانبية بمحاذاة النص)
    if (imageBlocks.length) {
      bodyHtml += imageBlocks.map((b) => this.renderBlockHTML(b, labels, fmt, esc)).join('');
    }

    if (q.image) {
      const pctMap = { small: 40, medium: 65, large: 90 };
      const pct = q.imageWidthPct || pctMap[q.imageSize || 'medium'] || 65;
      const cap = q.imageCaption ? `<div class="paper-img-caption">${esc(q.imageCaption)}</div>` : '';
      bodyHtml += `<div class="paper-q-img-wrap"><img src="${q.image}" style="width:${pct}%;max-width:100%;height:auto;" alt="شكل توضيحي" />${cap}</div>`;
    }

    const hasTitle = Boolean(cleanTitle);
    const qHeadHtml = `
        <div class="paper-q-head">
          <div class="paper-q-title">
            <span class="paper-q-num">${labels.qPrefix(qNumber - 1)}</span>
            ${hasTitle ? `<span class="paper-q-text">${fmt(cleanTitle)}</span>` : ''}
          </div>
          ${marksLabel ? `<div class="paper-q-marks">${marksLabel}</div>` : ''}
        </div>`;

    if (sideHeroBlock) {
      const hAlign = sideHeroBlock.align || (sideHeroBlock.scene && sideHeroBlock.scene.align) || 'left';
      const hPct = Math.max(22, Math.min(65, Number(sideHeroBlock.widthPct) || 45));
      const hSrc = sideHeroBlock.src || sideHeroBlock.svgDataUrl || '';
      const hCap = sideHeroBlock.caption ? `<div class="paper-img-caption">${esc(sideHeroBlock.caption)}</div>` : '';
      return `
        <div class="paper-q ${hasTitle ? '' : 'paper-q-no-title'}" data-qidx="${idx}">
          <div class="paper-q-side-layout align-${hAlign}">
            <div class="paper-media-fig-col" style="flex:0 0 ${hPct}%;width:${hPct}%;">
              <img src="${hSrc}" style="width:100%;max-width:100%;height:auto;" alt="شكل توضيحي" />
              ${hCap}
            </div>
            <div class="paper-q-side-main">
              ${qHeadHtml}
              ${bodyHtml}
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="paper-q ${hasTitle ? '' : 'paper-q-no-title'}" data-qidx="${idx}">
        ${qHeadHtml}
        ${bodyHtml}
      </div>
    `;
  },

  renderHeaderHTML(exam, isFirstPage) {
    const isLTR = exam.dir === 'ltr';
    const labels = this.getLabels(isLTR);
    const esc = (t) => window.ExamSymbols.escapeHtml(t);
    const subjectDisp = this.getDisplaySubject(exam);
    const variantLabel = this.getVariantLabel(exam);

    if (!isFirstPage) {
      return `
        <div class="paper-cont-header">
          <span>${esc(exam.examTitle || exam.docName || '')}${variantLabel ? ` — ${esc(variantLabel)}` : ''}</span>
          <span>${labels.subject} ${esc(subjectDisp)}</span>
        </div>
      `;
    }

    const logoHtml = exam.logo
      ? `<img src="${exam.logo}" alt="Logo" class="paper-logo" />`
      : '';

    // خانة اسم الطالب فقط (اختيارية — بدون شعبة أو قاعة)
    const studentNameHtml = exam.showStudentName
      ? `<div class="paper-student-name-row"><strong>${labels.studentName}</strong><span class="student-name-line"></span></div>`
      : '';

    return `
      ${exam.basmala ? `<div class="paper-basmala">${esc(exam.basmala)}</div>` : ''}
      <div class="paper-header-grid">
        <div class="paper-header-col">
          ${exam.ministry ? `<div>${esc(exam.ministry)}</div>` : ''}
          ${exam.school ? `<div>${esc(exam.school)}</div>` : ''}
          ${exam.grade ? `<div>${labels.grade} ${esc(exam.grade)}</div>` : ''}
        </div>

        <div class="paper-header-center">
          ${logoHtml}
          ${exam.examTitle ? `<div class="paper-exam-title">${esc(exam.examTitle)}</div>` : ''}
          ${variantLabel ? `<div class="paper-variant-badge">${esc(variantLabel)}</div>` : ''}
          ${exam.term ? `<div class="paper-exam-term">${labels.term} ${esc(exam.term)}</div>` : ''}
        </div>

        <div class="paper-header-col end-col">
          <div>${labels.subject} ${esc(subjectDisp)}</div>
          ${exam.date ? `<div>${labels.date} ${esc(exam.date)}</div>` : ''}
          ${exam.time ? `<div>${labels.time} ${esc(exam.time)}</div>` : ''}
        </div>
      </div>
      ${studentNameHtml}
      ${exam.note ? `<div class="paper-note">${window.ExamSymbols.formatRichText(exam.note)}</div>` : ''}
    `;
  },

  renderFooterHTML(exam) {
    const isLTR = exam.dir === 'ltr';
    const labels = this.getLabels(isLTR);
    const esc = (t) => window.ExamSymbols.escapeHtml(t);

    const teacherSigW = Number(exam.teacherSignatureWidth) || 110;
    const teacherSigImg = (exam.showTeacherSignature !== false && exam.teacherSignature)
      ? `<img src="${exam.teacherSignature}" class="paper-sig-img" style="width:${teacherSigW}px;" alt="توقيع المدرس" />`
      : '';

    const teacherBlock = (exam.teacher || teacherSigImg)
      ? `<div class="paper-teacher-block">
           <div class="paper-teacher-label">${labels.teacherLabel}</div>
           ${teacherSigImg}
           <div class="paper-teacher-name">${esc(exam.teacher || '')}</div>
         </div>`
      : '<div></div>';

    const principalSigW = Number(exam.principalSignatureWidth) || 110;
    const principalSigImg = (exam.showPrincipal && exam.principalSignature)
      ? `<img src="${exam.principalSignature}" class="paper-sig-img" style="width:${principalSigW}px;" alt="توقيع المدير" />`
      : '';

    const principalLabel = isLTR ? 'Principal' : 'مدير المدرسة';
    const principalBlock = exam.showPrincipal
      ? `<div class="paper-teacher-block">
           <div class="paper-teacher-label">${principalLabel}</div>
           ${principalSigImg}
           <div class="paper-teacher-name">${esc(exam.principalName || '....................')}</div>
         </div>`
      : '';

    if (exam.showPrincipal) {
      return `
        <div class="paper-footer has-principal">
          ${teacherBlock}
          <div class="paper-footer-wish">${esc(exam.footer || '')}</div>
          ${principalBlock}
        </div>
      `;
    }

    return `
      <div class="paper-footer">
        <div class="paper-footer-wish">${esc(exam.footer || '')}</div>
        ${teacherBlock}
      </div>
    `;
  },

  // بناء مجموعة صفحات A4 حقيقية بقياس دقيق للارتفاع (تطابق 100% بين المعاينة والطباعة)
  buildPaginatedPages(exam, settings) {
    const isLTR = exam.dir === 'ltr';
    const dirClass = isLTR ? 'ltr' : 'rtl';
    const borderStyle = settings.borderStyle || 'classic';
    const accent = settings.paperAccent || '#111827';
    const fontFam = this.getFontFamilyCss(settings.fontFamily, isLTR);
    const baseFontSize = Number(settings.fontSize) || 14;
    const baseGap = Number(settings.questionGap) || 14;
    const fitOne = settings.previewMode === 'fit1';
    const isTwoUp = settings.previewMode === 'twoUp';

    const headerHtml = this.renderHeaderHTML(exam, true);
    const contHeaderHtml = this.renderHeaderHTML(exam, false);
    const footerHtml = this.renderFooterHTML(exam);
    const questionsArr = exam.questions || [];
    const qNums = this.computeQuestionNumbers(questionsArr);
    const qHtmlList = questionsArr.map((q, i) => this.renderSingleQuestionHTML(q, i, exam, qNums[i]));

    // صندوق قياس مخفي بمقاس A4 الدقيق
    let sandbox = document.getElementById('a4MeasureSandbox');
    if (!sandbox) {
      sandbox = document.createElement('div');
      sandbox.id = 'a4MeasureSandbox';
      sandbox.style.cssText = 'position:fixed;left:-99999px;top:0;visibility:hidden;pointer-events:none;z-index:-1;';
      document.body.appendChild(sandbox);
    }

    const measureWith = (fs, gap, compactHalf = false) => {
      sandbox.innerHTML = compactHalf
        ? `
          <div class="a4-paper two-up-sheet ${dirClass}" style="width:794px;min-height:0;height:auto;">
            <div class="two-up-half" style="height:auto;overflow:visible;">
              <div class="a4-inner-style" style="--paper-accent:${accent};--q-gap:${gap}px;font-size:${fs}px;font-family:${fontFam};">
                <div class="a4-frame border-${borderStyle}" style="min-height:0;height:auto;">
                  <div id="mHeader">${headerHtml}</div>
                  <div id="mContHeader">${contHeaderHtml}</div>
                  <div id="mFooter">${footerHtml}</div>
                  <div id="mQuestions" class="paper-questions">${qHtmlList.join('')}</div>
                </div>
              </div>
            </div>
          </div>
        `
        : `
          <div class="a4-paper ${dirClass}" style="width:794px;min-height:0;height:auto;padding:30px;">
            <div class="a4-inner-style" style="--paper-accent:${accent};--q-gap:${gap}px;font-size:${fs}px;font-family:${fontFam};">
              <div class="a4-frame border-${borderStyle}" style="min-height:0;height:auto;">
                <div id="mHeader">${headerHtml}</div>
                <div id="mContHeader">${contHeaderHtml}</div>
                <div id="mFooter">${footerHtml}</div>
                <div id="mQuestions" class="paper-questions">${qHtmlList.join('')}</div>
              </div>
            </div>
          </div>
        `;
      const hHeader = sandbox.querySelector('#mHeader').offsetHeight;
      const hContHeader = sandbox.querySelector('#mContHeader').offsetHeight;
      const hFooter = sandbox.querySelector('#mFooter').offsetHeight + (compactHalf ? 10 : 14);
      const qEls = [...sandbox.querySelectorAll('#mQuestions > .paper-q')];
      const qHeights = qEls.map((el) => el.offsetHeight);
      return { hHeader, hContHeader, hFooter, qHeights };
    };

    let usedFontSize = baseFontSize;
    let usedGap = baseGap;
    const autoFill = settings.autoFillPage !== false;
    // استغلال مثالي لمساحة ورقة A4 مع هامش أمان كافٍ يحمي اسم المدرس والتوقيع وعبارة اقلب الورقة
    const pageUsableH = borderStyle === 'ornate' ? 986 : 998;
    const calcNeededH = (ms, gp) =>
      ms.hHeader + ms.hFooter + ms.qHeights.reduce((a, b) => a + b, 0) + Math.max(0, ms.qHeights.length - 1) * gp;

    const applyAutoFill = (curFont, curGap, curM) => {
      let f = curFont;
      let g = curGap;
      let ms = curM;
      const maxAutoFont = Math.min(20, Math.max(baseFontSize, 17.5));
      while (f + 0.5 <= maxAutoFont) {
        const candF = +(f + 0.5).toFixed(1);
        const candM = measureWith(candF, g);
        if (calcNeededH(candM, g) <= pageUsableH - 10) {
          f = candF;
          ms = candM;
        } else {
          break;
        }
      }
      if (qHtmlList.length > 1) {
        const spare = pageUsableH - calcNeededH(ms, g);
        if (spare > 20) {
          const extraPerGap = Math.floor((spare * 0.58) / (qHtmlList.length - 1));
          const maxAutoGap = Math.min(34, baseGap + 18);
          const candG = Math.min(maxAutoGap, g + extraPerGap);
          if (candG > g) {
            g = candG;
          }
        }
      }
      return { usedFontSize: f, usedGap: g, m: ms };
    };

    if (isTwoUp) {
      usedFontSize = Math.min(baseFontSize, 12.5);
      usedGap = Math.min(baseGap, 8);
      const halfUsableH = borderStyle === 'ornate' ? 484 : 502;
      let m2 = measureWith(usedFontSize, usedGap, true);

      while (qHtmlList.length > 0 && calcNeededH(m2, usedGap) > halfUsableH && usedFontSize > 7.5) {
        usedFontSize = +(usedFontSize - 0.5).toFixed(1);
        usedGap = Math.max(3, Math.round(usedGap * 0.88));
        m2 = measureWith(usedFontSize, usedGap, true);
      }

      if (autoFill && qHtmlList.length > 0) {
        while (usedFontSize + 0.5 <= 13.5) {
          const candF = +(usedFontSize + 0.5).toFixed(1);
          const candM = measureWith(candF, usedGap, true);
          if (calcNeededH(candM, usedGap) <= halfUsableH - 8) {
            usedFontSize = candF;
            m2 = candM;
          } else {
            break;
          }
        }
        if (qHtmlList.length > 1) {
          const spare2 = halfUsableH - calcNeededH(m2, usedGap);
          if (spare2 > 14) {
            usedGap = Math.min(14, usedGap + Math.floor((spare2 * 0.5) / (qHtmlList.length - 1)));
          }
        }
      }

      const pages = [{ qIndices: qHtmlList.map((_, i) => i) }];
      return {
        pages,
        usedFontSize,
        usedGap,
        html: this.assembleTwoUpPageHTML(exam, settings, qHtmlList, usedFontSize, usedGap)
      };
    }

    let m = measureWith(usedFontSize, usedGap);

    if (fitOne && qHtmlList.length > 0) {
      let didShrink = false;
      while (calcNeededH(m, usedGap) > pageUsableH && usedFontSize > 8.5) {
        didShrink = true;
        usedFontSize = +(usedFontSize - 0.5).toFixed(1);
        usedGap = Math.max(5, Math.round(usedGap * 0.9));
        m = measureWith(usedFontSize, usedGap);
      }

      if (!didShrink && autoFill && calcNeededH(m, usedGap) < pageUsableH - 28) {
        const filled = applyAutoFill(usedFontSize, usedGap, m);
        usedFontSize = filled.usedFontSize;
        usedGap = filled.usedGap;
        m = filled.m;
      }

      const pages = [{ qIndices: qHtmlList.map((_, i) => i) }];
      return {
        pages,
        usedFontSize,
        usedGap,
        html: this.assemblePagesHTML(exam, settings, pages, qHtmlList, usedFontSize, usedGap)
      };
    }

    // تقسيم تلقائي إلى صفحات A4 منفصلة (بدون قص أي سؤال)
    const pages = [];
    if (!qHtmlList.length) {
      pages.push({ qIndices: [] });
    } else {
      let current = [];
      let usedH = m.hHeader;
      let isFirst = true;

      for (let i = 0; i < qHtmlList.length; i++) {
        const qh = m.qHeights[i];
        const addH = (current.length > 0 ? usedGap : 0) + qh;
        const isLastQ = i === qHtmlList.length - 1;
        const reserveFooter = isLastQ ? m.hFooter : 0;
        const isSec = questionsArr[i] && questionsArr[i].type === 'section';
        const nextIsLast = (i + 1) === qHtmlList.length - 1;
        const keepWithNextH = (isSec && i + 1 < qHtmlList.length)
          ? (usedGap + m.qHeights[i + 1] + (nextIsLast ? m.hFooter : 0))
          : 0;

        if (current.length > 0 && usedH + addH + Math.max(reserveFooter, keepWithNextH) > pageUsableH) {
          pages.push({ qIndices: current });
          current = [i];
          isFirst = false;
          usedH = m.hContHeader + qh;
        } else {
          current.push(i);
          usedH += addH;
        }
      }
      if (current.length) {
        pages.push({ qIndices: current });
      }
    }

    if (autoFill && pages.length === 1 && qHtmlList.length >= 2 && calcNeededH(m, usedGap) < pageUsableH - 40) {
      const filled = applyAutoFill(usedFontSize, usedGap, m);
      usedFontSize = filled.usedFontSize;
      usedGap = filled.usedGap;
    }

    return {
      pages,
      usedFontSize,
      usedGap,
      html: this.assemblePagesHTML(exam, settings, pages, qHtmlList, usedFontSize, usedGap)
    };
  },

  assembleTwoUpPageHTML(exam, settings, qHtmlList, fontSize, gap) {
    const isLTR = exam.dir === 'ltr';
    const dirClass = isLTR ? 'ltr' : 'rtl';
    const borderStyle = settings.borderStyle || 'classic';
    const accent = settings.paperAccent || '#111827';
    const fontFam = this.getFontFamilyCss(settings.fontFamily, isLTR);
    const esc = (t) => window.ExamSymbols.escapeHtml(t);
    const watermarkHtml = settings.watermark && exam.school
      ? `<div class="paper-watermark">${esc(exam.school)}</div>`
      : '';
    const header = this.renderHeaderHTML(exam, true);
    const bodyQs = qHtmlList.length
      ? qHtmlList.join('')
      : `<div style="text-align:center;color:#9CA3AF;padding:24px;">${isLTR ? 'No questions added yet.' : 'لم تتم إضافة أسئلة بعد.'}</div>`;
    const footer = this.renderFooterHTML(exam);
    const cutText = isLTR ? '✂ Cut Here' : '✂ قص من هنا';

    const qDividerClass = settings.questionDivider ? ' has-q-divider' : '';
    const halfHtml = `
      <div class="two-up-half">
        <div class="a4-inner-style" style="--paper-accent:${accent};--q-gap:${gap}px;font-size:${fontSize}px;font-family:${fontFam};">
          ${watermarkHtml}
          <div class="a4-frame border-${borderStyle}">
            ${header}
            <div class="paper-questions${qDividerClass}">${bodyQs}</div>
            ${footer}
          </div>
        </div>
      </div>
    `;

    return `
      <div class="a4-paper two-up-sheet ${dirClass} is-last-page">
        ${halfHtml}
        <div class="paper-cut-line"><span class="paper-cut-icon">${cutText}</span></div>
        ${halfHtml}
      </div>
    `;
  },

  assemblePagesHTML(exam, settings, pages, qHtmlList, fontSize, gap) {
    const isLTR = exam.dir === 'ltr';
    const dirClass = isLTR ? 'ltr' : 'rtl';
    const labels = this.getLabels(isLTR);
    const borderStyle = settings.borderStyle || 'classic';
    const accent = settings.paperAccent || '#111827';
    const fontFam = this.getFontFamilyCss(settings.fontFamily, isLTR);
    const esc = (t) => window.ExamSymbols.escapeHtml(t);
    const watermarkHtml = settings.watermark && exam.school
      ? `<div class="paper-watermark">${esc(exam.school)}</div>`
      : '';
    const totalPages = pages.length;

    return pages.map((pg, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === totalPages - 1;
      const header = this.renderHeaderHTML(exam, isFirst);
      const bodyQs = pg.qIndices.length
        ? pg.qIndices.map((qi) => qHtmlList[qi]).join('')
        : (isFirst ? `<div style="text-align:center;color:#9CA3AF;padding:40px;">${isLTR ? 'No questions added yet.' : 'لم تتم إضافة أسئلة بعد.'}</div>` : '');
      const footer = isLast ? this.renderFooterHTML(exam) : '';
      const pageNumHtml = (totalPages > 1 && !isLast)
        ? `<div class="paper-page-num">${labels.turnOver}</div>`
        : '';

      return `
        <div class="a4-paper ${dirClass} ${isLast ? 'is-last-page' : ''}">
          <div class="a4-inner-style" style="--paper-accent:${accent};--q-gap:${gap}px;font-size:${fontSize}px;font-family:${fontFam};">
            ${watermarkHtml}
            <div class="a4-frame border-${borderStyle}">
              ${header}
              <div class="paper-questions${settings.questionDivider ? ' has-q-divider' : ''}">${bodyQs}</div>
              ${footer}
              ${pageNumHtml}
            </div>
          </div>
        </div>
      `;
    }).join('');
  },

  getStandaloneCss(selectedFontFam) {
    return `
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; background: #E5E7EB; font-family: ${selectedFontFam}; line-height: 1.5; }
  .text-underline { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 4px; text-decoration-skip-ink: none; }
  .text-bold-mark { font-weight: 800; }
  .paper-variant-badge { display: inline-block; font-size: 0.88em; font-weight: 800; color: var(--paper-accent); border: 1.4px solid var(--paper-accent); background: #F9FAFB; padding: 1px 11px; border-radius: 999px; margin-top: 2px; }
  .paper-item-marks { font-weight: 700; font-size: 0.86em; color: var(--paper-accent); white-space: nowrap; flex-shrink: 0; margin-inline-start: 6px; }
  .paper-sub-quran-box { margin: 4px 4px 5px; padding: 5px 11px; font-size: 1.08em; line-height: 1.75; }
  .paper-sub-eq-box { margin: 4px 6px 5px; padding: 5px 10px; text-align: center; font-weight: 700; font-size: 1.02em; direction: ltr; overflow-wrap: break-word; }
  .paper-item-after-text { margin-top: 4px; }
  .paper-block-before-text { margin: 2px 0 4px; }
  .paper-block-after-text { margin: 4px 0 6px; }
  .a4-paper.two-up-sheet { padding: 5mm 7mm; display: flex; flex-direction: column; justify-content: space-between; }
  .two-up-half { height: 140mm; overflow: hidden; position: relative; }
  .two-up-half .a4-inner-style { height: 100%; }
  .two-up-half .a4-frame { height: 100%; padding: 8px 14px; }
  .two-up-half .a4-frame.border-ornate { padding: 13px 17px; }
  .two-up-half .paper-basmala { font-size: 1.04em; margin-bottom: 2px; }
  .two-up-half .paper-header-grid { padding-bottom: 5px; margin-bottom: 5px; gap: 8px; }
  .two-up-half .paper-logo { max-height: 36px; max-width: 64px; }
  .two-up-half .paper-exam-title { font-size: 1.02em; padding: 1px 10px; }
  .two-up-half .paper-student-name-row { padding: 3px 4px 4px; margin-bottom: 4px; }
  .two-up-half .paper-note { padding: 2px 8px 4px; margin-bottom: 5px; }
  .two-up-half .paper-footer { padding-top: 4px; }
  .two-up-half .paper-sig-img { max-height: 34px; }
  .paper-cut-line { height: 7mm; display: flex; align-items: center; justify-content: center; position: relative; flex-shrink: 0; }
  .paper-cut-line::before { content: ""; position: absolute; left: 0; right: 0; top: 50%; border-top: 1.5px dashed #6B7280; }
  .paper-cut-icon { position: relative; z-index: 2; background: #FFFFFF; padding: 0 10px; color: #4B5563; font-size: 12px; font-weight: 700; }
  .pages-stack { display: flex; flex-direction: column; align-items: center; gap: 14px; padding: 14px 0; }
  .a4-paper {
    width: 210mm;
    height: 297mm;
    background: #fff;
    padding: 8mm;
    position: relative;
    overflow: hidden;
    box-shadow: 0 8px 24px rgba(0,0,0,0.15);
    page-break-after: always;
    break-after: page;
  }
  .a4-paper.is-last-page { page-break-after: auto; break-after: auto; }
  .a4-paper.ltr { direction: ltr; text-align: left; }
  .a4-paper.rtl { direction: rtl; text-align: right; }
  .a4-inner-style { height: 100%; position: relative; font-family: ${selectedFontFam}; }
  .a4-frame {
    height: 100%;
    padding: 14px 18px;
    position: relative;
    display: flex;
    flex-direction: column;
    z-index: 2;
  }
  .border-none { border: none; }
  .border-classic { border: 2.2px solid var(--paper-accent); border-radius: 4px; }
  .border-double { border: 5px double var(--paper-accent); border-radius: 4px; }
  .border-ornate { border: 2.5px solid var(--paper-accent); box-shadow: inset 0 0 0 4px #fff, inset 0 0 0 5.5px var(--paper-accent); padding: 20px 22px; }
  .paper-watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%) rotate(-32deg); font-size: 52px; font-weight: 800; color: rgba(0,0,0,0.055); white-space: nowrap; z-index: 1; pointer-events: none; }
  .paper-basmala { text-align: center; font-family: 'Amiri', 'Amiri Offline', serif; font-size: 1.15em; font-weight: 700; margin-bottom: 5px; color: var(--paper-accent); }
  .paper-header-grid { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; padding-bottom: 9px; border-bottom: 3px double var(--paper-accent); margin-bottom: 8px; }
  .paper-header-col { display: flex; flex-direction: column; gap: 3px; font-size: 0.92em; font-weight: 700; }
  .paper-header-col.end-col { text-align: left; }
  .a4-paper.ltr .paper-header-col.end-col { text-align: right; }
  .paper-header-center { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .paper-logo { max-height: 58px; max-width: 88px; object-fit: contain; }
  .paper-exam-title { font-size: 1.1em; font-weight: 800; color: var(--paper-accent); border: 1.5px solid var(--paper-accent); padding: 2px 14px; border-radius: 6px; }
  .paper-exam-term { font-size: 0.92em; font-weight: 700; color: var(--paper-accent); margin-top: 2px; }
  .paper-cont-header { display: flex; justify-content: space-between; font-size: 0.86em; font-weight: 700; color: var(--paper-accent); padding-bottom: 6px; margin-bottom: 10px; border-bottom: 1.5px solid var(--paper-accent); }
  .paper-student-name-row { display: flex; align-items: baseline; gap: 8px; font-size: 0.94em; padding: 5px 4px 7px; border-bottom: 1px dashed #9CA3AF; margin-bottom: 6px; color: #111827; }
  .student-name-line { flex: 1; border-bottom: 1.5px dotted #4B5563; height: 1em; }
  .paper-note { text-align: center; font-weight: 700; font-size: 0.93em; padding: 4px 10px 6px; margin-bottom: 10px; border-bottom: 1px solid #D1D5DB; }
  .paper-questions { flex: 1; display: flex; flex-direction: column; gap: var(--q-gap); }
  .paper-questions.has-q-divider > .paper-q { position: relative; }
  .paper-questions.has-q-divider > .paper-q:not(.paper-section-header) + .paper-q::before { content: ""; position: absolute; top: calc(var(--q-gap, 14px) / -2 - 0.5px); left: 6px; right: 6px; border-top: 1px solid #9CA3AF; pointer-events: none; }
  .paper-section-header { margin-top: 4px; margin-bottom: 2px; padding-bottom: 2px; }
  .paper-section-title { display: inline-block; font-size: 1.08em; font-weight: 800; color: var(--paper-accent); border-bottom: 2px solid var(--paper-accent); padding: 0 4px 2px; line-height: 1.45; }
  .paper-section-marks { font-weight: 800; margin-inline-start: 4px; }
  .paper-q-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 4px; }
  .paper-q-no-title .paper-q-head { margin-bottom: 1px; }
  .paper-q-title { font-weight: 700; flex: 1; min-width: 0; display: flex; align-items: flex-start; gap: 6px; }
  .paper-q-num { color: var(--paper-accent); font-weight: 800; flex-shrink: 0; min-width: 2.45em; white-space: nowrap; unicode-bidi: isolate; }
  .paper-q-text { flex: 1; min-width: 0; unicode-bidi: isolate; }
  .paper-q-marks { flex-shrink: 0; font-weight: 700; font-size: 0.88em; color: var(--paper-accent); white-space: nowrap; }
  .paper-branches, .paper-tf-list, .paper-fill-list { padding-inline-start: calc(2.45em + 6px); display: flex; flex-direction: column; gap: 4px; margin-top: 3px; }
  .paper-branch-item, .paper-point-item { display: flex; align-items: flex-start; gap: 6px; }
  .paper-branch-item > strong, .paper-point-item > strong { flex-shrink: 0; min-width: 1.45em; white-space: nowrap; unicode-bidi: isolate; }
  .paper-item-content { flex: 1; min-width: 0; unicode-bidi: isolate; }
  .paper-sub-options { display: grid; gap: 4px 14px; margin-top: 4px; padding-inline-start: 6px; }
  .paper-sub-options.cols-2 { grid-template-columns: repeat(2, 1fr); }
  .paper-sub-options.cols-3 { grid-template-columns: repeat(3, 1fr); }
  .paper-sub-options.cols-4 { grid-template-columns: repeat(4, 1fr); }
  .paper-sub-list, .paper-sub-points { display: flex; flex-direction: column; gap: 3px; margin-top: 4px; padding-inline-start: 8px; }
  .paper-sub-points.horizontal { flex-direction: row; flex-wrap: wrap; align-items: baseline; gap: 4px 18px; }
  .paper-sub-points.cols-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 14px; }
  .paper-sub-points.cols-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px 12px; }
  .paper-sub-opt-item, .paper-sub-list-item, .paper-sub-point-item { display: flex; align-items: flex-start; gap: 6px; }
  .paper-sub-points.horizontal .paper-sub-point-item { display: inline-flex; align-items: baseline; max-width: 100%; }
  .paper-sub-opt-item > strong, .paper-sub-list-item > strong, .paper-sub-point-item > strong { flex-shrink: 0; white-space: nowrap; unicode-bidi: isolate; }
  .paper-sub-point-text { flex: 1; min-width: 0; unicode-bidi: isolate; }
  .paper-sub-points.horizontal .paper-sub-point-text { flex: 0 1 auto; }
  .paper-defs-horizontal { display: flex; flex-wrap: wrap; align-items: baseline; gap: 5px 22px; margin: 4px 0 0; padding-inline-start: calc(2.45em + 6px); line-height: 1.8; }
  .paper-def-item { display: inline-flex; align-items: baseline; gap: 5px; max-width: 100%; }
  .paper-def-item > strong { flex-shrink: 0; white-space: nowrap; unicode-bidi: isolate; }
  .paper-def-text { unicode-bidi: isolate; }
  .math-ltr-inline { display: inline-block; direction: ltr; unicode-bidi: isolate; }
  .paper-eq-line { display: block; direction: ltr; unicode-bidi: isolate; text-align: center; font-weight: 700; margin: 2px 0; overflow-wrap: break-word; }
  .paper-mcq-grid { display: grid; gap: 5px 16px; padding-inline-start: calc(2.45em + 6px); margin-top: 5px; }
  .paper-mcq-grid.cols-2 { grid-template-columns: 1fr 1fr; }
  .paper-mcq-grid.cols-3 { grid-template-columns: repeat(3, 1fr); }
  .paper-mcq-grid.cols-4 { grid-template-columns: repeat(4, 1fr); }
  .paper-poetry-table { width: 88%; margin: 6px auto; border-collapse: collapse; font-family: 'Amiri', 'Amiri Offline', serif; font-size: 1.08em; }
  .paper-poetry-table td { width: 47%; text-align: center; padding: 2px 8px; }
  .paper-poetry-table td.sep { width: 6%; }
  .paper-sub-poetry-table { width: 96%; margin: 4px auto; }
  .paper-quran-box { margin: 5px 20px; padding: 7px 14px; border-inline-start: 3px solid var(--paper-accent); background: #F9FAFB; font-family: 'Amiri', 'Amiri Offline', serif; font-size: 1.12em; text-align: center; }
  .paper-passage-box { margin: 5px 8px 7px; padding: 9px 13px; border: 1px solid #9CA3AF; border-radius: 6px; background: #FAFAFA; text-align: justify; }
  .paper-eq-block, .paper-chem-block { margin: 5px 14px; padding: 6px 12px; text-align: center; font-weight: 700; font-size: 1.04em; direction: ltr; }
  .paper-table-wrap { margin: 6px 14px; }
  .paper-custom-table { width: 100%; border-collapse: collapse; font-size: 0.94em; }
  .paper-custom-table th, .paper-custom-table td { border: 1.2px solid #4B5563; padding: 5px 8px; text-align: center; }
  .paper-custom-table th { background: #F3F4F6; font-weight: 800; color: var(--paper-accent); }
  .paper-matching-table td { text-align: start; }
  .paper-answer-lines { margin: 6px 18px; display: flex; flex-direction: column; gap: 14px; padding-top: 6px; }
  .paper-answer-line { height: 1px; width: 100%; }
  .paper-answer-line.dotted { border-bottom: 1.4px dotted #6B7280; }
  .paper-answer-line.solid { border-bottom: 1.2px solid #6B7280; }
  .paper-q-img-wrap { margin: 7px 0; text-align: center; }
  .paper-q-img-wrap.align-left { text-align: left; }
  .paper-q-img-wrap.align-right { text-align: right; }
  .paper-media-split, .paper-q-side-layout { display: flex; direction: ltr; align-items: flex-start; gap: 12px; margin-top: 4px; }
  .paper-media-split.align-left, .paper-q-side-layout.align-left { flex-direction: row; }
  .paper-media-split.align-right, .paper-q-side-layout.align-right { flex-direction: row-reverse; }
  .paper-media-fig-col { text-align: center; min-width: 0; }
  .paper-side-text, .paper-q-side-main { flex: 1; min-width: 0; line-height: 1.6; }
  .a4-paper.rtl .paper-side-text, .a4-paper.rtl .paper-q-side-main { direction: rtl; text-align: right; }
  .a4-paper.ltr .paper-side-text, .a4-paper.ltr .paper-q-side-main { direction: ltr; text-align: left; }
  .paper-media-split .paper-side-text { padding-inline-start: calc(2.45em + 6px); }
  .paper-media-split.align-right .paper-side-text { padding-inline-start: 0; }
  .paper-img-caption { font-size: 0.85em; color: #374151; margin-top: 3px; font-weight: 600; }
  .math-frac { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 3px; font-size: 0.9em; line-height: 1.15; direction: ltr; }
  .math-frac .num { border-bottom: 1.3px solid currentColor; padding: 0 4px 1px; }
  .math-sqrt { display: inline-flex; align-items: center; direction: ltr; margin: 0 2px; }
  .math-sqrt-body { border-top: 1.3px solid currentColor; padding: 0 3px; }
  .math-vec { display: inline-flex; flex-direction: column; align-items: center; line-height: 0.9; direction: ltr; margin: 0 2px; }
  .math-vec .vec-arrow { font-size: 0.72em; }
  .math-bar { text-decoration: overline; direction: ltr; display: inline-block; margin: 0 2px; }
  .math-op-wrap { display: inline-flex; align-items: center; direction: ltr; margin: 0 3px; }
  .math-op-col { display: inline-flex; flex-direction: column; align-items: center; line-height: 1; }
  .math-op-col sup, .math-op-col sub { font-size: 0.72em; }
  .math-op-sym { font-size: 1.3em; }
  .math-det{display:inline-table;vertical-align:middle;direction:ltr;border-collapse:collapse;border-left:1.8px solid currentColor;border-right:1.8px solid currentColor;margin:0 4px;}.math-log,.math-comb,.math-iso{display:inline-flex;align-items:center;vertical-align:middle;}.math-subsup{display:inline-flex;flex-direction:column;line-height:1;font-size:0.72em;margin:0 1px;}.chem-arrow .below{font-size:0.72em;white-space:nowrap;} .math-matrix-wrap{display:inline-flex;align-items:stretch;vertical-align:middle;direction:ltr;margin:0 4px;} .math-bracket-l,.math-bracket-r{width:5px;flex-shrink:0;border-top:1.6px solid currentColor;border-bottom:1.6px solid currentColor;} .math-bracket-l{border-left:1.8px solid currentColor;margin-right:2px;} .math-bracket-r{border-right:1.8px solid currentColor;margin-left:2px;} .math-matrix { display: inline-table; vertical-align: middle; border-left: 1.8px solid currentColor; border-right: 1.8px solid currentColor; border-radius: 4px; margin: 0 4px; direction: ltr; border-collapse: collapse; } .math-matrix-wrap .math-matrix{border:none;border-radius:0;margin:0;} .math-sys-wrap{display:inline-flex;align-items:stretch;vertical-align:middle;direction:ltr;margin:0 4px;} .math-sys-brace{width:11px;flex-shrink:0;margin-right:4px;overflow:visible;} .math-sys-rows{display:inline-flex;flex-direction:column;justify-content:center;gap:2px;text-align:left;line-height:1.45;padding:2px;} .math-sys-row{white-space:nowrap;}
  .chem-arrow { display: inline-flex; flex-direction: column; align-items: center; vertical-align: middle; margin: 0 5px; line-height: 1; }
  .chem-arrow .above { font-size: 0.75em; margin-bottom: -2px; }
  .paper-footer { margin-top: auto; padding-top: 7px; border-top: 1.5px solid var(--paper-accent); display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; font-weight: 700; font-size: 0.93em; color: var(--paper-accent); }
  .paper-footer-wish { text-align: center; align-self: center; }
  .paper-sig-img { max-height: 52px; object-fit: contain; mix-blend-mode: multiply; margin: 1px 0; }
  .paper-teacher-block { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 1px; line-height: 1.28; }
  .paper-teacher-label { font-size: 0.9em; }
  .paper-teacher-name { font-size: 0.98em; font-weight: 800; }
  .paper-page-num { text-align: center; font-size: 0.92em; font-weight: 800; color: var(--paper-accent); margin-top: 6px; padding-top: 4px; }
  .export-print-bar { position: sticky; top: 0; z-index: 50; background: #1E3A8A; color: #FFFFFF; padding: 10px 16px; display: flex; align-items: center; justify-content: space-between; gap: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.18); font-family: 'Cairo', 'Segoe UI', Tahoma, sans-serif; }
  .export-print-btn { background: #FFFFFF; color: #1E3A8A; border: none; border-radius: 8px; padding: 7px 14px; font-weight: 800; font-size: 13px; cursor: pointer; font-family: inherit; }
  @media print {
    html, body {
      background: #fff !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .no-print, .export-print-bar { display: none !important; }
    .pages-stack { gap: 0; padding: 0; }
    .a4-paper { box-shadow: none !important; margin: 0 !important; }
  }
`;
  },

  // تصدير صفحات A4 المقسّمة تماماً كما تظهر في المعاينة (100% مطابقة للطباعة وPDF مع دعم الخطوط المحلية بدون إنترنت)
  buildStandaloneHtml(exam, settings, opts = {}) {
    const res = this.buildPaginatedPages(exam, settings);
    const isLTR = exam.dir === 'ltr';
    const dirClass = isLTR ? 'ltr' : 'rtl';
    const selectedFontFam = this.getFontFamilyCss(settings.fontFamily, isLTR);
    const isExternal = !!opts.externalExport;
    const offlineFontsLink = isExternal ? '' : '\n<link rel="stylesheet" href="css/fonts-offline.css" />';
    const printBarHtml = isExternal
      ? `<div class="export-print-bar no-print"><span>${isLTR ? 'A4 Exam Paper Preview' : 'معاينة ورقة الامتحان A4'}</span><button type="button" class="export-print-btn" onclick="window.print()">${isLTR ? 'Print / Save PDF' : '🖨 طباعة / حفظ PDF'}</button></div>`
      : '';
    return `<!DOCTYPE html>
<html lang="${isLTR ? 'en' : 'ar'}" dir="${dirClass}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${window.ExamSymbols.escapeHtml(exam.docName || exam.examTitle || 'ورقة امتحان')}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@400;600;700;800&family=Great+Vibes&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" />${offlineFontsLink}
<style>${this.getStandaloneCss(selectedFontFam)}</style>
</head>
<body>
  ${printBarHtml}
  <div class="pages-stack">${res.html}</div>
</body>
</html>`;
  },

  buildAllExamsPaginatedPages(exams, settings) {
    const list = Array.isArray(exams) ? exams : [];
    if (!list.length) {
      return { html: '', totalPages: 0, examCount: 0, usedFontSize: Number(settings.fontSize) || 14 };
    }
    let totalPages = 0;
    let lastUsedFont = Number(settings.fontSize) || 14;
    const chunks = list.map((exam, idx) => {
      const res = this.buildPaginatedPages(exam, settings);
      totalPages += res.pages.length;
      lastUsedFont = res.usedFontSize;
      const isLastExam = idx === list.length - 1;
      return isLastExam ? res.html : res.html.replace(/\bis-last-page\b/g, '');
    });
    return { html: chunks.join(''), totalPages, examCount: list.length, usedFontSize: lastUsedFont };
  },

  buildAllExamsStandaloneHtml(exams, settings, opts = {}) {
    const res = this.buildAllExamsPaginatedPages(exams, settings);
    const selectedFontFam = this.getFontFamilyCss(settings.fontFamily, false);
    const isExternal = !!opts.externalExport;
    const offlineFontsLink = isExternal ? '' : '\n<link rel="stylesheet" href="css/fonts-offline.css" />';
    const printBarHtml = isExternal
      ? '<div class="export-print-bar no-print"><span>جميع النماذج الامتحانية (A4)</span><button type="button" class="export-print-btn" onclick="window.print()">🖨 طباعة / حفظ PDF</button></div>'
      : '';
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>جميع النماذج الامتحانية</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Aref+Ruqaa:wght@400;700&family=Cairo:wght@400;600;700;800&family=Great+Vibes&family=Tajawal:wght@400;500;700&display=swap" rel="stylesheet" />${offlineFontsLink}
<style>${this.getStandaloneCss(selectedFontFam)}</style>
</head>
<body>
  ${printBarHtml}
  <div class="pages-stack">${res.html}</div>
</body>
</html>`;
  }
};
