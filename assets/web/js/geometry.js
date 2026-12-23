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
    }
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
      stroke: '#1E3A8A',
      points: found.points,
      edgeLabels: found.edgeLabels
    }));
  },

  createDefaultScene(presetId = 'triangle') {
    return {
      width: 400,
      height: 260,
      paperWidthPct: 68,
      caption: '',
      showGridOnExport: false,
      selectedShapeIndex: 0,
      shapes: [this.clonePreset(presetId)]
    };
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

      if (shape.kind === 'circle' && pts.length >= 2) {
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
