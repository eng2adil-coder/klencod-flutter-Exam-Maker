// استوديو الرسم الهندسي التفاعلي (SVG) مع دعم سحب الرؤوس وجميع الزوايا (قائمة، حادة، منفرجة، رموز)
window.ExamGeometry = {
  presets: [
    {
      id: 'triangle',
      name: 'مثلث عام (ABC)',
      kind: 'polygon',
      closed: true,
      fill: true,
      points: [
        { x: 200, y: 40, label: 'A', showAngle: true, angleType: 'arc', angleText: '60°' },
        { x: 90, y: 210, label: 'B', showAngle: true, angleType: 'arc', angleText: '60°' },
        { x: 310, y: 210, label: 'C', showAngle: true, angleType: 'arc', angleText: '60°' }
      ],
      edgeLabels: ['6 cm', '6 cm', '6 cm']
    },
    {
      id: 'right_triangle',
      name: 'مثلث قائم الزاوية',
      kind: 'polygon',
      closed: true,
      fill: true,
      points: [
        { x: 100, y: 45, label: 'A', showAngle: true, angleType: 'arc', angleText: '53°' },
        { x: 100, y: 215, label: 'B', showAngle: true, angleType: 'right', angleText: '90°' },
        { x: 310, y: 215, label: 'C', showAngle: true, angleType: 'arc', angleText: '37°' }
      ],
      edgeLabels: ['3 cm', '4 cm', '5 cm']
    },
    {
      id: 'iso_triangle',
      name: 'مثلث متساوي الساقين',
      kind: 'polygon',
      closed: true,
      fill: true,
      points: [
        { x: 200, y: 35, label: 'A', showAngle: true, angleType: 'arc', angleText: '40°' },
        { x: 110, y: 215, label: 'B', showAngle: true, angleType: 'arc', angleText: '70°' },
        { x: 290, y: 215, label: 'C', showAngle: true, angleType: 'arc', angleText: '70°' }
      ],
      edgeLabels: ['8 cm', '6 cm', '8 cm']
    },
    {
      id: 'rect',
      name: 'مستطيل / مربع',
      kind: 'polygon',
      closed: true,
      fill: true,
      points: [
        { x: 90, y: 55, label: 'A', showAngle: false, angleType: 'right', angleText: '90°' },
        { x: 310, y: 55, label: 'B', showAngle: false, angleType: 'right', angleText: '90°' },
        { x: 310, y: 200, label: 'C', showAngle: false, angleType: 'right', angleText: '90°' },
        { x: 90, y: 200, label: 'D', showAngle: true, angleType: 'right', angleText: '90°' }
      ],
      edgeLabels: ['8 cm', '5 cm', '', '']
    },
    {
      id: 'parallelogram',
      name: 'متوازي أضلاع',
      kind: 'polygon',
      closed: true,
      fill: true,
      points: [
        { x: 130, y: 55, label: 'A', showAngle: true, angleType: 'arc', angleText: '115°' },
        { x: 330, y: 55, label: 'B', showAngle: false, angleType: 'arc', angleText: '65°' },
        { x: 270, y: 205, label: 'C', showAngle: false, angleType: 'arc', angleText: '115°' },
        { x: 70, y: 205, label: 'D', showAngle: true, angleType: 'arc', angleText: '65°' }
      ],
      edgeLabels: ['10 cm', '6 cm', '', '']
    },
    {
      id: 'trapezoid',
      name: 'شبه منحرف',
      kind: 'polygon',
      closed: true,
      fill: true,
      points: [
        { x: 135, y: 55, label: 'A', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 265, y: 55, label: 'B', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 325, y: 205, label: 'C', showAngle: true, angleType: 'arc', angleText: '65°' },
        { x: 75, y: 205, label: 'D', showAngle: true, angleType: 'arc', angleText: '65°' }
      ],
      edgeLabels: ['6 cm', '7 cm', '12 cm', '7 cm']
    },
    {
      id: 'rhombus',
      name: 'معين',
      kind: 'polygon',
      closed: true,
      fill: true,
      points: [
        { x: 200, y: 40, label: 'A', showAngle: true, angleType: 'arc', angleText: '80°' },
        { x: 305, y: 130, label: 'B', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 200, y: 220, label: 'C', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 95, y: 130, label: 'D', showAngle: true, angleType: 'arc', angleText: '100°' }
      ],
      edgeLabels: ['5 cm', '5 cm', '5 cm', '5 cm']
    },
    {
      id: 'pentagon',
      name: 'مضلع خماسي',
      kind: 'polygon',
      closed: true,
      fill: true,
      points: [
        { x: 200, y: 38, label: 'A', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 295, y: 107, label: 'B', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 259, y: 218, label: 'C', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 141, y: 218, label: 'D', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 105, y: 107, label: 'E', showAngle: false, angleType: 'arc', angleText: '' }
      ],
      edgeLabels: ['5 cm', '', '', '', '']
    },
    {
      id: 'angle',
      name: 'زاوية هندسية (مفتوحة)',
      kind: 'polygon',
      closed: false,
      fill: false,
      points: [
        { x: 295, y: 55, label: 'A', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 100, y: 205, label: 'B', showAngle: true, angleType: 'arc', angleText: 'θ = 50°' },
        { x: 320, y: 205, label: 'C', showAngle: false, angleType: 'arc', angleText: '' }
      ],
      edgeLabels: ['', '']
    },
    {
      id: 'circle',
      name: 'دائرة ونصف قطر',
      kind: 'circle',
      closed: true,
      fill: true,
      points: [
        { x: 200, y: 130, label: 'O', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 290, y: 130, label: 'A', showAngle: false, angleType: 'arc', angleText: '' }
      ],
      edgeLabels: ['r = 7 cm']
    },
    {
      id: 'axes',
      name: 'المستوي الإحداثي (X, Y)',
      kind: 'axes',
      closed: false,
      fill: false,
      points: [
        { x: 200, y: 130, label: 'O', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 270, y: 75, label: 'P(3,2)', showAngle: false, angleType: 'arc', angleText: '' }
      ],
      edgeLabels: ['X', 'Y']
    },
    {
      id: 'cylinder',
      name: 'أسطوانة دائرية',
      kind: 'cylinder',
      closed: true,
      fill: true,
      points: [
        { x: 200, y: 55, label: 'r = 3 cm', showAngle: false, angleType: 'arc', angleText: '' },
        { x: 265, y: 205, label: 'h = 10 cm', showAngle: false, angleType: 'arc', angleText: '' }
      ],
      edgeLabels: ['r = 3 cm', 'h = 10 cm']
    },
    {
      id: 'circuit_kirchhoff',
      name: '⚡ دائرة كهربائية (حلقتين - كيرشوف)',
      kind: 'circuit',
      closed: false,
      fill: false,
      stroke: '#111827',
      points: [
        { x: 64, y: 52, label: 'A' },
        { x: 200, y: 52, label: 'B' },
        { x: 336, y: 52, label: 'C' },
        { x: 336, y: 208, label: 'D' },
        { x: 200, y: 208, label: 'E' },
        { x: 64, y: 208, label: 'F' }
      ],
      edgeLabels: [],
      components: [
        { from: 0, to: 5, type: 'battery', label: 'V₁', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.25 },
        { from: 0, to: 1, type: 'resistor', label: '1 Ohm', polarity: 1, labelSide: 'out', currentLabel: 'I₁', currentDir: 1, currentPos: 0.82 },
        { from: 1, to: 4, type: 'resistor', label: '1 Ohm', polarity: 1, labelSide: 'left', currentLabel: 'I₂', currentDir: 1, currentPos: 0.20 },
        { from: 2, to: 1, type: 'resistor', label: '2 Ohms', polarity: 1, labelSide: 'out', currentLabel: 'I₃', currentDir: 1, currentPos: 0.82 },
        { from: 2, to: 3, type: 'battery', label: 'V₂', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.25 },
        { from: 5, to: 4, type: 'wire', label: '', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 },
        { from: 4, to: 3, type: 'wire', label: '', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 }
      ]
    },
    {
      id: 'circuit_series',
      name: '⚡ دائرة كهربائية (ربط توالي)',
      kind: 'circuit',
      closed: false,
      fill: false,
      stroke: '#111827',
      points: [
        { x: 70, y: 56, label: 'A' },
        { x: 330, y: 56, label: 'B' },
        { x: 330, y: 204, label: 'C' },
        { x: 70, y: 204, label: 'D' }
      ],
      edgeLabels: [],
      components: [
        { from: 0, to: 3, type: 'battery', label: 'V = 12 V', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.25 },
        { from: 0, to: 1, type: 'resistor', label: 'R₁ = 4 Ω', polarity: 1, labelSide: 'out', currentLabel: 'I', currentDir: 1, currentPos: 0.80 },
        { from: 1, to: 2, type: 'resistor', label: 'R₂ = 2 Ω', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 },
        { from: 3, to: 2, type: 'switch_closed', label: 'K', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 }
      ]
    },
    {
      id: 'circuit_parallel',
      name: '⚡ دائرة كهربائية (ربط توازي)',
      kind: 'circuit',
      closed: false,
      fill: false,
      stroke: '#111827',
      points: [
        { x: 66, y: 52, label: 'A' },
        { x: 206, y: 52, label: 'B' },
        { x: 334, y: 52, label: 'C' },
        { x: 334, y: 208, label: 'D' },
        { x: 206, y: 208, label: 'E' },
        { x: 66, y: 208, label: 'F' }
      ],
      edgeLabels: [],
      components: [
        { from: 0, to: 5, type: 'battery', label: 'ΔV', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.25 },
        { from: 0, to: 1, type: 'ammeter', label: '', polarity: 1, labelSide: 'out', currentLabel: 'I', currentDir: 1, currentPos: 0.82 },
        { from: 1, to: 4, type: 'resistor', label: 'R₁ = 6 Ω', polarity: 1, labelSide: 'left', currentLabel: 'I₁', currentDir: 1, currentPos: 0.20 },
        { from: 1, to: 2, type: 'wire', label: '', polarity: 1, labelSide: 'out', currentLabel: 'I₂', currentDir: 1, currentPos: 0.55 },
        { from: 2, to: 3, type: 'resistor', label: 'R₂ = 3 Ω', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 },
        { from: 5, to: 4, type: 'switch_closed', label: 'K', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 },
        { from: 4, to: 3, type: 'wire', label: '', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 }
      ]
    },
    {
      id: 'circuit_capacitors',
      name: '⚡ دائرة متسعات (توالي / توازي)',
      kind: 'circuit',
      closed: false,
      fill: false,
      stroke: '#111827',
      points: [
        { x: 66, y: 52, label: 'A' },
        { x: 206, y: 52, label: 'B' },
        { x: 334, y: 52, label: 'C' },
        { x: 334, y: 208, label: 'D' },
        { x: 206, y: 208, label: 'E' },
        { x: 66, y: 208, label: 'F' }
      ],
      edgeLabels: [],
      components: [
        { from: 0, to: 5, type: 'battery', label: 'ΔV', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.25 },
        { from: 0, to: 1, type: 'capacitor', label: 'C₁ = 4 μF', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 },
        { from: 1, to: 4, type: 'capacitor', label: 'C₂ = 6 μF', polarity: 1, labelSide: 'left', currentLabel: '', currentDir: 0, currentPos: 0.5 },
        { from: 1, to: 2, type: 'wire', label: '', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 },
        { from: 2, to: 3, type: 'capacitor', label: 'C₃ = 3 μF', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 },
        { from: 5, to: 4, type: 'switch_open', label: 'K', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 },
        { from: 4, to: 3, type: 'wire', label: '', polarity: 1, labelSide: 'out', currentLabel: '', currentDir: 0, currentPos: 0.5 }
      ]
    }
  ],

  circuitComponentTypes: [
    { value: 'resistor', label: 'مقاومة (R)' },
    { value: 'battery', label: 'بطارية / مصدر (+ / -)' },
    { value: 'capacitor', label: 'متسعة (C)' },
    { value: 'inductor', label: 'ملف / محث (L)' },
    { value: 'switch_open', label: 'مفتاح مفتوح' },
    { value: 'switch_closed', label: 'مفتاح مغلق' },
    { value: 'ammeter', label: 'أميتر (A)' },
    { value: 'voltmeter', label: 'فولتميتر (V)' },
    { value: 'lamp', label: 'مصباح كهربائي' },
    { value: 'ac', label: 'مصدر متناوب (~)' },
    { value: 'wire', label: 'سلك توصيل' }
  ],

  esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  clonePreset(presetId) {
    const found = this.presets.find((p) => p.id === presetId) || this.presets[0];
    return JSON.parse(JSON.stringify({
      id: 'shp-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      presetId: found.id,
      name: found.name,
      kind: found.kind,
      closed: found.closed,
      fill: found.fill,
      stroke: found.stroke || '#1E3A8A',
      points: found.points,
      edgeLabels: found.edgeLabels || [],
      components: found.components || []
    }));
  },

  createDefaultScene(presetId = 'triangle') {
    return {
      width: 400,
      height: 260,
      paperWidthPct: 68,
      align: 'center',
      sideText: '',
      caption: '',
      showGridOnExport: false,
      selectedShapeIndex: 0,
      shapes: [this.clonePreset(presetId)]
    };
  },

  buildCircuitSVG(shape, isSel, interactive, font) {
    const pts = shape.points || [];
    const comps = shape.components || [];
    const stroke = shape.stroke || '#111827';
    const sw = isSel ? 2.4 : 2.1;
    if (!pts.length || !comps.length) return '';

    const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
    const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;
    const degMap = {};
    const out = [];

    const pickNormal = (p1, p2, side) => {
      const dx = p2.x - p1.x, dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      const n1 = { x: -dy / len, y: dx / len };
      const n2 = { x: dy / len, y: -dx / len };
      if (side === 'left') {
        if (Math.abs(dx) < Math.abs(dy)) return n1.x <= n2.x ? n1 : n2;
        return n1.y <= n2.y ? n1 : n2;
      }
      if (side === 'right') {
        if (Math.abs(dx) < Math.abs(dy)) return n1.x >= n2.x ? n1 : n2;
        return n1.y >= n2.y ? n1 : n2;
      }
      const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
      const d1 = (mx + n1.x * 12 - cx) ** 2 + (my + n1.y * 12 - cy) ** 2;
      const d2 = (mx + n2.x * 12 - cx) ** 2 + (my + n2.y * 12 - cy) ** 2;
      if (Math.abs(d1 - d2) < 4) {
        return Math.abs(dx) < Math.abs(dy) ? (n1.x <= n2.x ? n1 : n2) : (n1.y <= n2.y ? n1 : n2);
      }
      return d1 >= d2 ? n1 : n2;
    };

    comps.forEach((c) => {
      const p1 = pts[c.from];
      const p2 = pts[c.to];
      if (!p1 || !p2) return;
      degMap[c.from] = (degMap[c.from] || 0) + 1;
      degMap[c.to] = (degMap[c.to] || 0) + 1;

      const dx = p2.x - p1.x, dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy);
      if (len < 10) return;
      const ux = dx / len, uy = dy / len;
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      const norm = pickNormal(p1, p2, c.labelSide || 'out');

      // إذا كان هناك سهم تيار على نفس الفرع، نزح العنصر قليلاً للجهة المعاكسة حتى لا يتداخل مع السهم
      let compT = 0.5;
      const hasArrow = Number(c.currentDir || 0) !== 0;
      const arrT = typeof c.currentPos === 'number' ? c.currentPos : 0.80;
      if (hasArrow && c.type !== 'wire') {
        if (arrT > 0.65) compT = 0.42;
        else if (arrT < 0.35) compT = 0.58;
      }
      const compX = p1.x + dx * compT;
      const compY = p1.y + dy * compT;
      const halfSpanMap = {
        wire: 0,
        resistor: Math.min(22, len * 0.24),
        capacitor: 5,
        battery: 6,
        inductor: Math.min(22, len * 0.24),
        switch_open: 15,
        switch_closed: 15,
        ammeter: 14,
        voltmeter: 14,
        lamp: 14,
        ac: 14
      };
      const hs = halfSpanMap[c.type] !== undefined ? halfSpanMap[c.type] : 0;

      if (c.type === 'wire' || hs === 0) {
        out.push(`<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`);
      } else {
        const s1x = compX - ux * hs, s1y = compY - uy * hs;
        const s2x = compX + ux * hs, s2y = compY + uy * hs;
        out.push(`<line x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${s1x.toFixed(1)}" y2="${s1y.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`);
        out.push(`<line x1="${s2x.toFixed(1)}" y1="${s2y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`);

        if (c.type === 'resistor') {
          const z = hs;
          const amp = 8;
          const step = (2 * z) / 6;
          let d = `M ${(-z).toFixed(1)},0`;
          for (let k = 0; k < 6; k++) {
            const xPeak = -z + (k + 0.5) * step;
            const yPeak = k % 2 === 0 ? -amp : amp;
            d += ` L ${xPeak.toFixed(1)},${yPeak.toFixed(1)}`;
          }
          d += ` L ${z.toFixed(1)},0`;
          out.push(`<g transform="translate(${compX.toFixed(1)},${compY.toFixed(1)}) rotate(${ang.toFixed(2)})"><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/></g>`);
        } else if (c.type === 'capacitor') {
          out.push(`<g transform="translate(${compX.toFixed(1)},${compY.toFixed(1)}) rotate(${ang.toFixed(2)})"><line x1="-5" y1="-13" x2="-5" y2="13" stroke="${stroke}" stroke-width="2.5"/><line x1="5" y1="-13" x2="5" y2="13" stroke="${stroke}" stroke-width="2.5"/></g>`);
        } else if (c.type === 'battery') {
          const pol = Number(c.polarity) === -1 ? -1 : 1;
          // pol=1 => القطب الموجب الطويل جهة from (-6) والسالب السميك جهة to (+6)
          const posX = pol === 1 ? -5 : 5;
          const negX = pol === 1 ? 5 : -5;
          out.push(`<g transform="translate(${compX.toFixed(1)},${compY.toFixed(1)}) rotate(${ang.toFixed(2)})"><line x1="${posX}" y1="-15" x2="${posX}" y2="15" stroke="${stroke}" stroke-width="2.2"/><line x1="${negX}" y1="-7.5" x2="${negX}" y2="7.5" stroke="${stroke}" stroke-width="3.8"/></g>`);
          // إشارة + و - أفقية دائماً وغير مقلوبة
          const pxSign = compX + ux * (posX + (pol === 1 ? -9 : 9)) + norm.x * 13;
          const pySign = compY + uy * (posX + (pol === 1 ? -9 : 9)) + norm.y * 13 + 4;
          const nxSign = compX + ux * (negX + (pol === 1 ? 9 : -9)) + norm.x * 13;
          const nySign = compY + uy * (negX + (pol === 1 ? 9 : -9)) + norm.y * 13 + 4;
          out.push(`<text x="${pxSign.toFixed(1)}" y="${pySign.toFixed(1)}" text-anchor="middle" font-size="13" fill="#DC2626" ${font}>+</text>`);
          out.push(`<text x="${nxSign.toFixed(1)}" y="${nySign.toFixed(1)}" text-anchor="middle" font-size="13" fill="${stroke}" ${font}>−</text>`);
        } else if (c.type === 'inductor') {
          const z = hs;
          const rArc = (2 * z) / 8;
          let d = `M ${(-z).toFixed(1)},0`;
          for (let k = 0; k < 4; k++) {
            const xEnd = -z + (k + 1) * (2 * rArc);
            d += ` A ${rArc.toFixed(1)},${(rArc * 1.15).toFixed(1)} 0 0,1 ${xEnd.toFixed(1)},0`;
          }
          out.push(`<g transform="translate(${compX.toFixed(1)},${compY.toFixed(1)}) rotate(${ang.toFixed(2)})"><path d="${d}" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/></g>`);
        } else if (c.type === 'switch_open') {
          out.push(`<g transform="translate(${compX.toFixed(1)},${compY.toFixed(1)}) rotate(${ang.toFixed(2)})"><circle cx="-15" cy="0" r="2.6" fill="#FFFFFF" stroke="${stroke}" stroke-width="2"/><circle cx="15" cy="0" r="2.6" fill="#FFFFFF" stroke="${stroke}" stroke-width="2"/><line x1="-13" y1="-1" x2="12" y2="-13" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/></g>`);
        } else if (c.type === 'switch_closed') {
          out.push(`<g transform="translate(${compX.toFixed(1)},${compY.toFixed(1)}) rotate(${ang.toFixed(2)})"><circle cx="-15" cy="0" r="2.6" fill="${stroke}"/><circle cx="15" cy="0" r="2.6" fill="${stroke}"/><line x1="-15" y1="0" x2="15" y2="0" stroke="${stroke}" stroke-width="${sw}"/></g>`);
        } else if (c.type === 'ammeter' || c.type === 'voltmeter') {
          const ch = c.type === 'ammeter' ? 'A' : 'V';
          out.push(`<circle cx="${compX.toFixed(1)}" cy="${compY.toFixed(1)}" r="14" fill="#FFFFFF" stroke="${stroke}" stroke-width="${sw}"/>`);
          out.push(`<text x="${compX.toFixed(1)}" y="${(compY + 4.5).toFixed(1)}" text-anchor="middle" font-size="13" fill="${stroke}" ${font}>${ch}</text>`);
        } else if (c.type === 'lamp') {
          out.push(`<circle cx="${compX.toFixed(1)}" cy="${compY.toFixed(1)}" r="14" fill="#FFFFFF" stroke="${stroke}" stroke-width="${sw}"/>`);
          out.push(`<line x1="${(compX - 9.5).toFixed(1)}" y1="${(compY - 9.5).toFixed(1)}" x2="${(compX + 9.5).toFixed(1)}" y2="${(compY + 9.5).toFixed(1)}" stroke="${stroke}" stroke-width="1.9"/>`);
          out.push(`<line x1="${(compX + 9.5).toFixed(1)}" y1="${(compY - 9.5).toFixed(1)}" x2="${(compX - 9.5).toFixed(1)}" y2="${(compY + 9.5).toFixed(1)}" stroke="${stroke}" stroke-width="1.9"/>`);
        } else if (c.type === 'ac') {
          out.push(`<circle cx="${compX.toFixed(1)}" cy="${compY.toFixed(1)}" r="14" fill="#FFFFFF" stroke="${stroke}" stroke-width="${sw}"/>`);
          out.push(`<path d="M ${(compX - 8).toFixed(1)},${compY.toFixed(1)} Q ${(compX - 4).toFixed(1)},${(compY - 7).toFixed(1)} ${compX.toFixed(1)},${compY.toFixed(1)} T ${(compX + 8).toFixed(1)},${compY.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="1.9"/>`);
        }
      }

      // تسمية العنصر (أفقية دائماً بدون دوران)
      if (c.label && String(c.label).trim()) {
        const dist = (c.type === 'battery' || c.type === 'ammeter' || c.type === 'voltmeter' || c.type === 'lamp' || c.type === 'ac') ? 24 : 18;
        const isVert = Math.abs(dy) > Math.abs(dx);
        let lx = compX + norm.x * dist;
        let ly = compY + norm.y * dist + (isVert ? 4 : (norm.y < 0 ? -1 : 10));
        const anchor = isVert ? (norm.x < -0.3 ? 'end' : (norm.x > 0.3 ? 'start' : 'middle')) : 'middle';
        if (isVert && anchor === 'end') lx = compX - (dist - 4);
        if (isVert && anchor === 'start') lx = compX + (dist - 4);
        out.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" font-size="12.5" fill="${stroke}" ${font}>${this.esc(c.label)}</text>`);
      }

      // سهم التيار الكهربائي ورمزه (I₁, I₂, I₃...)
      if (hasArrow) {
        const ax = p1.x + dx * arrT;
        const ay = p1.y + dy * arrT;
        const dirSign = Number(c.currentDir) < 0 ? -1 : 1;
        const aAng = (Math.atan2(dy * dirSign, dx * dirSign) * 180) / Math.PI;
        out.push(`<g transform="translate(${ax.toFixed(1)},${ay.toFixed(1)}) rotate(${aAng.toFixed(2)})"><polygon points="6,0 -5,-4.8 -3,0 -5,4.8" fill="#DC2626"/></g>`);
        if (c.currentLabel && String(c.currentLabel).trim()) {
          // وضع رمز التيار في الجهة المعاكسة لتسمية العنصر لتجنب التداخل
          const invX = -norm.x, invY = -norm.y;
          const isVert = Math.abs(dy) > Math.abs(dx);
          const tx = ax + invX * (isVert ? 15 : 16);
          const ty = ay + invY * (isVert ? 15 : 16) + 4;
          const tAnchor = isVert ? (invX > 0.3 ? 'start' : 'end') : 'middle';
          out.push(`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="${tAnchor}" font-size="12.5" fill="#DC2626" ${font}>${this.esc(c.currentLabel)}</text>`);
        }
      }
    });

    // نقاط التفرّع (Junction dots) تلقائياً عند أي عقدة يتصل بها 3 فروع أو أكثر
    Object.keys(degMap).forEach((k) => {
      if (degMap[k] >= 3 && pts[k]) {
        out.push(`<circle cx="${pts[k].x.toFixed(1)}" cy="${pts[k].y.toFixed(1)}" r="3.8" fill="${stroke}"/>`);
      }
    });

    // إظهار حروف العقد بشكل خفيف في المحرر التفاعلي فقط لتسهيل ربط العناصر
    if (interactive) {
      pts.forEach((p, idx) => {
        const lbl = p.label || String.fromCharCode(65 + (idx % 26));
        out.push(`<text x="${(p.x - 10).toFixed(1)}" y="${(p.y - 10).toFixed(1)}" text-anchor="middle" font-size="10" fill="#64748B" ${font}>${this.esc(lbl)}</text>`);
      });
    }

    return out.join('');
  },

  // حساب الزاوية الهندسية الدقيقة عند الرأس i بالدرجات
  computeVertexAngleDeg(shape, i) {
    const pts = shape.points || [];
    const n = pts.length;
    if (n < 3) return null;
    if (!shape.closed && (i === 0 || i === n - 1)) return null;
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const v1x = prev.x - curr.x, v1y = prev.y - curr.y;
    const v2x = next.x - curr.x, v2y = next.y - curr.y;
    const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
    if (l1 < 1 || l2 < 1) return null;
    let cos = (v1x * v2x + v1y * v2y) / (l1 * l2);
    cos = Math.max(-1, Math.min(1, cos));
    return Math.round((Math.acos(cos) * 180) / Math.PI);
  },

  // رسم قوس الزاوية (حادة / منفرجة / أي قياس) أو مربع الزاوية القائمة 90°
  buildAngleMarkerSVG(shape, i, font) {
    const pts = shape.points || [];
    const n = pts.length;
    const curr = pts[i];
    if (!curr || !curr.showAngle || n < 3) return '';
    if (!shape.closed && (i === 0 || i === n - 1)) return '';

    const prev = pts[(i - 1 + n) % n];
    const next = pts[(i + 1) % n];
    const v1x = prev.x - curr.x, v1y = prev.y - curr.y;
    const v2x = next.x - curr.x, v2y = next.y - curr.y;
    const l1 = Math.hypot(v1x, v1y), l2 = Math.hypot(v2x, v2y);
    if (l1 < 8 || l2 < 8) return '';

    const u1x = v1x / l1, u1y = v1y / l1;
    const u2x = v2x / l2, u2y = v2y / l2;

    // متجه المنصّف الداخلي للزاوية
    let bx = u1x + u2x, by = u1y + u2y;
    let bl = Math.hypot(bx, by);
    if (bl < 0.001) {
      bx = -u1y; by = u1x; bl = 1;
    } else {
      bx /= bl; by /= bl;
    }

    const r = Math.min(26, Math.max(15, Math.min(l1, l2) * 0.28));
    const labelText = curr.angleText !== undefined && curr.angleText !== ''
      ? curr.angleText
      : (curr.angleType === 'right' ? '90°' : `${this.computeVertexAngleDeg(shape, i) || ''}°`);

    if (curr.angleType === 'right') {
      const sq = Math.min(16, Math.max(10, Math.min(l1, l2) * 0.2));
      const p1x = curr.x + u1x * sq, p1y = curr.y + u1y * sq;
      const p2x = curr.x + (u1x + u2x) * sq, p2y = curr.y + (u1y + u2y) * sq;
      const p3x = curr.x + u2x * sq, p3y = curr.y + u2y * sq;
      const lx = curr.x + bx * (sq + 17);
      const ly = curr.y + by * (sq + 17) + 4;
      return `
        <polyline points="${p1x.toFixed(1)},${p1y.toFixed(1)} ${p2x.toFixed(1)},${p2y.toFixed(1)} ${p3x.toFixed(1)},${p3y.toFixed(1)}" fill="none" stroke="#DC2626" stroke-width="2"/>
        ${labelText ? `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="11.5" fill="#DC2626" ${font}>${this.esc(labelText)}</text>` : ''}
      `;
    }

    // قوس دائري دقيق لأي زاوية بين الشعاعين u1 و u2
    const a1 = Math.atan2(u1y, u1x);
    const a2 = Math.atan2(u2y, u2x);
    let diff = a2 - a1;
    while (diff <= -Math.PI) diff += 2 * Math.PI;
    while (diff > Math.PI) diff -= 2 * Math.PI;

    const sweep = diff >= 0 ? 1 : 0;
    const sx = curr.x + u1x * r, sy = curr.y + u1y * r;
    const ex = curr.x + u2x * r, ey = curr.y + u2y * r;
    const lx = curr.x + bx * (r + 16);
    const ly = curr.y + by * (r + 16) + 4;

    return `
      <path d="M ${sx.toFixed(1)},${sy.toFixed(1)} A ${r.toFixed(1)},${r.toFixed(1)} 0 0,${sweep} ${ex.toFixed(1)},${ey.toFixed(1)}" fill="none" stroke="#DC2626" stroke-width="2"/>
      ${labelText ? `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="11.5" fill="#DC2626" ${font}>${this.esc(labelText)}</text>` : ''}
    `;
  },

  buildSceneSVG(scene, interactive = false) {
    const w = scene.width || 400;
    const h = scene.height || 260;
    const font = "font-family='Cairo, Cairo Offline, Tajawal, Tajawal Offline, Arial, sans-serif' font-weight='700'";
    let parts = [];

    // شبكة المربعات (تظهر في المحرر، وعند التصدير إذا اختار المستخدم ذلك)
    if (interactive || scene.showGridOnExport) {
      let gridLines = '';
      for (let x = 20; x < w; x += 20) {
        gridLines += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="#E5E7EB" stroke-width="0.8"/>`;
      }
      for (let y = 20; y < h; y += 20) {
        gridLines += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#E5E7EB" stroke-width="0.8"/>`;
      }
      parts.push(`<g class="geo-grid">${gridLines}</g>`);
    }

    (scene.shapes || []).forEach((shape, sIdx) => {
      const isSel = interactive && sIdx === scene.selectedShapeIndex;
      const stroke = shape.stroke || '#1E3A8A';
      const fillCol = shape.fill ? (isSel ? 'rgba(59,130,246,0.14)' : 'rgba(59,130,246,0.08)') : 'none';
      const pts = shape.points || [];

      if (shape.kind === 'circuit') {
        parts.push(this.buildCircuitSVG(shape, isSel, interactive, font));
      } else if (shape.kind === 'circle' && pts.length >= 2) {
        const c = pts[0], edge = pts[1];
        const r = Math.max(15, Math.hypot(edge.x - c.x, edge.y - c.y));
        const mx = (c.x + edge.x) / 2, my = (c.y + edge.y) / 2;
        parts.push(`
          <circle cx="${c.x}" cy="${c.y}" r="${r.toFixed(1)}" fill="${fillCol}" stroke="${stroke}" stroke-width="${isSel ? 2.8 : 2.3}"/>
          <line x1="${c.x}" y1="${c.y}" x2="${edge.x}" y2="${edge.y}" stroke="#DC2626" stroke-width="1.9" stroke-dasharray="5,3"/>
          <circle cx="${c.x}" cy="${c.y}" r="3.5" fill="#DC2626"/>
          <text x="${c.x - 10}" y="${c.y - 8}" font-size="13.5" fill="#111827" ${font}>${this.esc(c.label || 'O')}</text>
          <text x="${edge.x + 8}" y="${edge.y + 4}" font-size="13.5" fill="#111827" ${font}>${this.esc(edge.label || 'A')}</text>
          ${(shape.edgeLabels && shape.edgeLabels[0]) ? `<text x="${mx}" y="${my - 8}" text-anchor="middle" font-size="12.5" fill="#DC2626" ${font}>${this.esc(shape.edgeLabels[0])}</text>` : ''}
        `);
      } else if (shape.kind === 'axes' && pts.length >= 2) {
        const o = pts[0], p = pts[1];
        const xLbl = (shape.edgeLabels && shape.edgeLabels[0]) || 'X';
        const yLbl = (shape.edgeLabels && shape.edgeLabels[1]) || 'Y';
        parts.push(`
          <line x1="25" y1="${o.y}" x2="${w - 25}" y2="${o.y}" stroke="#111827" stroke-width="2"/>
          <line x1="${o.x}" y1="20" x2="${o.x}" y2="${h - 20}" stroke="#111827" stroke-width="2"/>
          <polygon points="${w - 25},${o.y} ${w - 34},${o.y - 5} ${w - 34},${o.y + 5}" fill="#111827"/>
          <polygon points="${o.x},20 ${o.x - 5},29 ${o.x + 5},29" fill="#111827"/>
          <line x1="${o.x}" y1="${p.y}" x2="${p.x}" y2="${p.y}" stroke="${stroke}" stroke-width="1.4" stroke-dasharray="4,3"/>
          <line x1="${p.x}" y1="${o.y}" x2="${p.x}" y2="${p.y}" stroke="${stroke}" stroke-width="1.4" stroke-dasharray="4,3"/>
          <circle cx="${p.x}" cy="${p.y}" r="4.5" fill="#DC2626"/>
          <text x="${w - 18}" y="${o.y + 4}" font-size="13" fill="${stroke}" ${font}>${this.esc(xLbl)}</text>
          <text x="${o.x + 8}" y="26" font-size="13" fill="${stroke}" ${font}>${this.esc(yLbl)}</text>
          <text x="${o.x - 14}" y="${o.y + 16}" font-size="12.5" fill="#111827" ${font}>${this.esc(o.label || 'O')}</text>
          <text x="${p.x + 8}" y="${p.y - 6}" font-size="12.5" fill="#DC2626" ${font}>${this.esc(p.label || 'P')}</text>
        `);
      } else if (shape.kind === 'cylinder' && pts.length >= 2) {
        const topC = pts[0], botR = pts[1];
        const rx = Math.max(28, Math.abs(botR.x - topC.x));
        const ry = Math.min(22, Math.max(12, rx * 0.3));
        const topY = topC.y;
        const botY = Math.max(topY + 55, botR.y);
        const rLbl = (shape.edgeLabels && shape.edgeLabels[0]) || topC.label || 'r';
        const hLbl = (shape.edgeLabels && shape.edgeLabels[1]) || botR.label || 'h';
        parts.push(`
          <ellipse cx="${topC.x}" cy="${topY}" rx="${rx}" ry="${ry}" fill="${shape.fill ? '#DBEAFE' : 'none'}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M ${topC.x - rx},${topY} L ${topC.x - rx},${botY} A ${rx},${ry} 0 0,0 ${topC.x + rx},${botY} L ${topC.x + rx},${topY}" fill="${fillCol}" stroke="${stroke}" stroke-width="2.2"/>
          <path d="M ${topC.x - rx},${botY} A ${rx},${ry} 0 0,1 ${topC.x + rx},${botY}" fill="none" stroke="${stroke}" stroke-width="1.5" stroke-dasharray="4,3"/>
          <line x1="${topC.x}" y1="${topY}" x2="${topC.x + rx}" y2="${topY}" stroke="#DC2626" stroke-width="2"/>
          <text x="${topC.x + rx * 0.5}" y="${topY - 6}" text-anchor="middle" font-size="12.5" fill="#DC2626" ${font}>${this.esc(rLbl)}</text>
          <text x="${topC.x + rx + 10}" y="${(topY + botY) / 2 + 4}" font-size="12.5" fill="${stroke}" ${font}>${this.esc(hLbl)}</text>
        `);
      } else if (pts.length >= 2) {
        // مضلع أو خط منكسر مفتوح (مثلث، مستطيل، زاوية، إلخ)
        const ptsStr = pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        if (shape.closed) {
          parts.push(`<polygon points="${ptsStr}" fill="${fillCol}" stroke="${stroke}" stroke-width="${isSel ? 2.8 : 2.3}" stroke-linejoin="round"/>`);
        } else {
          parts.push(`<polyline points="${ptsStr}" fill="none" stroke="${stroke}" stroke-width="${isSel ? 2.8 : 2.3}" stroke-linecap="round" stroke-linejoin="round"/>`);
        }

        // حساب المركز الهندسي لتحديد اتجاه تسميات الرؤوس والأضلاع للخارج
        const cx = pts.reduce((a, p) => a + p.x, 0) / pts.length;
        const cy = pts.reduce((a, p) => a + p.y, 0) / pts.length;

        // جميع الزوايا المفعّلة على أي رأس
        pts.forEach((_, idx) => {
          parts.push(this.buildAngleMarkerSVG(shape, idx, font));
        });

        // تسميات الأضلاع
        const edgeCount = shape.closed ? pts.length : pts.length - 1;
        for (let e = 0; e < edgeCount; e++) {
          const lbl = shape.edgeLabels && shape.edgeLabels[e];
          if (!lbl) continue;
          const p1 = pts[e];
          const p2 = pts[(e + 1) % pts.length];
          const mx = (p1.x + p2.x) / 2;
          const my = (p1.y + p2.y) / 2;
          // متجه عمودي للخارج
          let dx = p2.x - p1.x, dy = p2.y - p1.y;
          const len = Math.hypot(dx, dy) || 1;
          let nx = -dy / len, ny = dx / len;
          if ((mx + nx * 10 - cx) ** 2 + (my + ny * 10 - cy) ** 2 < (mx - cx) ** 2 + (my - cy) ** 2) {
            nx = -nx; ny = -ny;
          }
          const tx = mx + nx * 16;
          const ty = my + ny * 16 + 4;
          parts.push(`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" font-size="12.5" fill="${stroke}" ${font}>${this.esc(lbl)}</text>`);
        }

        // تسميات الرؤوس
        pts.forEach((p) => {
          if (!p.label) return;
          let vx = p.x - cx, vy = p.y - cy;
          const vl = Math.hypot(vx, vy) || 1;
          vx /= vl; vy /= vl;
          const lx = p.x + vx * 16;
          const ly = p.y + vy * 16 + 4;
          parts.push(`<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="14" fill="#111827" ${font}>${this.esc(p.label)}</text>`);
        });
      }

      // مقابض السحب التفاعلية في المحرر فقط
      if (interactive) {
        pts.forEach((p, pIdx) => {
          parts.push(`
            <circle class="geo-handle" data-shape="${sIdx}" data-pt="${pIdx}"
              cx="${p.x}" cy="${p.y}" r="${isSel ? 9 : 7}"
              fill="${isSel ? '#3B49DF' : '#64748B'}" fill-opacity="0.22"
              stroke="${isSel ? '#3B49DF' : '#64748B'}" stroke-width="2"
              style="cursor:grab;"/>
            <circle cx="${p.x}" cy="${p.y}" r="3.2" fill="${isSel ? '#3B49DF' : '#64748B'}" pointer-events="none"/>
          `);
        });
      }
    });

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="max-width:100%;height:auto;display:block;">${parts.join('')}</svg>`;
  },

  svgToDataUrl(svgString) {
    const encoded = encodeURIComponent(svgString)
      .replace(/'/g, '%27')
      .replace(/"/g, '%22');
    return `data:image/svg+xml;charset=utf-8,${encoded}`;
  }
};
