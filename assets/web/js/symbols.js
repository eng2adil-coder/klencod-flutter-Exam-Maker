// لوحة الرموز العلمية + محرك عرض المعادلات الشامل لمناهج الدراسة المتوسطة والإعدادية في العراق (بدون إنترنت)
window.ExamSymbols = {
  categories: {
    math: [
      { label: 'a/b كسر', insert: '[frac:1|2]' },
      { label: '√ جذر', insert: '[sqrt:x]' },
      { label: 'ⁿ√ جذر نوني', insert: '[nthroot:3|x]' },
      { label: 'x²', insert: 'x²' },
      { label: 'x³', insert: 'x³' },
      { label: 'xⁿ', insert: 'x^[n]' },
      { label: 'x₁', insert: 'x_[1]' },
      { label: '∫ تكامل', insert: '[int:a|b|f(x) dx]' },
      { label: '∑ مجموع', insert: '[sum:i=1|n|a_[i]]' },
      { label: 'lim غاية', insert: '[lim:x→0|f(x)]' },
      { label: 'log لوغاريتم', insert: '[log:a|x]' },
      { label: 'C توافيق', insert: '[comb:n|r]' },
      { label: 'P تباديل', insert: '[perm:n|r]' },
      { label: '|x| مطلق', insert: '[abs:x]' },
      { label: 'AB⃗ متجه', insert: '[vec:AB]' },
      { label: 'AB̅ قطعة', insert: '[bar:AB]' },
      { label: 'مصفوفة 2×2', insert: '[matrix:a,b;c,d]' },
      { label: 'مصفوفة 3×3', insert: '[matrix:a,b,c;d,e,f;g,h,i]' },
      { label: 'محدد 2×2', insert: '[det:a,b;c,d]' },
      { label: 'محدد 3×3', insert: '[det:a,b,c;d,e,f;g,h,i]' },
      { label: 'نظام { }', insert: '[sys:2x + y = 5;x - y = 1]' },
      { label: 'π', insert: 'π' },
      { label: 'θ', insert: 'θ' },
      { label: '∞', insert: '∞' },
      { label: '±', insert: '±' },
      { label: '×', insert: '×' },
      { label: '÷', insert: '÷' },
      { label: '≤', insert: '≤' },
      { label: '≥', insert: '≥' },
      { label: '≠', insert: '≠' },
      { label: '≈', insert: '≈' },
      { label: '∠', insert: '∠' },
      { label: '△', insert: '△' },
      { label: '∥', insert: '∥' },
      { label: '⊥', insert: '⊥' },
      { label: '∈', insert: '∈' },
      { label: '∪', insert: '∪' },
      { label: '∩', insert: '∩' },
      { label: '°', insert: '°' }
    ],
    physics: [
      { label: 'a/b كسر', insert: '[frac:F|m]' },
      { label: '√ جذر', insert: '[sqrt:2gh]' },
      { label: 'F⃗ متجه', insert: '[vec:F]' },
      { label: 'Ω', insert: 'Ω' },
      { label: 'μ', insert: 'μ' },
      { label: 'λ', insert: 'λ' },
      { label: 'Δ', insert: 'Δ' },
      { label: 'ω', insert: 'ω' },
      { label: 'α', insert: 'α' },
      { label: 'β', insert: 'β' },
      { label: 'γ', insert: 'γ' },
      { label: 'ρ', insert: 'ρ' },
      { label: 'Φ', insert: 'Φ' },
      { label: 'ε₀', insert: 'ε₀' },
      { label: 'μ₀', insert: 'μ₀' },
      { label: '×10⁻⁶', insert: '×10⁻⁶' },
      { label: '×10⁻⁹', insert: '×10⁻⁹' },
      { label: '×10⁸', insert: '×10⁸' },
      { label: 'm/s²', insert: 'm/s²' },
      { label: '°C', insert: '°C' },
      { label: 'N·m', insert: 'N·m' },
      { label: 'eV', insert: 'eV' },
      { label: 'Hz', insert: 'Hz' },
      { label: 'Wb', insert: 'Wb' },
      { label: 'T', insert: 'T' },
      { label: 'نظير نووي', insert: '[iso:238|92|U]' }
    ],
    chemistry: [
      { label: '→ سهم', insert: ' → ' },
      { label: '⇌ انعكاسي', insert: ' ⇌ ' },
      { label: '→Δ تسخين', insert: '[arrow:Δ]' },
      { label: '→عامل', insert: '[arrow:عامل مساعد]' },
      { label: '⇌ شروط', insert: '[rev:ضغط|Δ]' },
      { label: '↑ غاز', insert: '↑' },
      { label: '↓ راسب', insert: '↓' },
      { label: '(s)', insert: '(s)' },
      { label: '(l)', insert: '(l)' },
      { label: '(g)', insert: '(g)' },
      { label: '(aq)', insert: '(aq)' },
      { label: 'H₂O', insert: 'H₂O' },
      { label: 'CO₂', insert: 'CO₂' },
      { label: 'H₂SO₄', insert: 'H₂SO₄' },
      { label: 'HNO₃', insert: 'HNO₃' },
      { label: 'NaOH', insert: 'NaOH' },
      { label: 'HCl', insert: 'HCl' },
      { label: 'NH₃', insert: 'NH₃' },
      { label: 'CH₄', insert: 'CH₄' },
      { label: 'SO₄²⁻', insert: 'SO₄²⁻' },
      { label: 'CO₃²⁻', insert: 'CO₃²⁻' },
      { label: 'OH⁻', insert: 'OH⁻' },
      { label: 'H₃O⁺', insert: 'H₃O⁺' },
      { label: 'ΔH°', insert: 'ΔH°' },
      { label: 'ΔG°', insert: 'ΔG°' },
      { label: 'ΔS°', insert: 'ΔS°' },
      { label: '— رابطة', insert: '—' },
      { label: '≡ ثلاثية', insert: '≡' },
      { label: '₀', insert: '₀' },
      { label: '₁', insert: '₁' },
      { label: '₂', insert: '₂' },
      { label: '₃', insert: '₃' },
      { label: '₄', insert: '₄' },
      { label: '⁺', insert: '⁺' },
      { label: '⁻', insert: '⁻' },
      { label: '²⁺', insert: '²⁺' },
      { label: '²⁻', insert: '²⁻' }
    ],
    arabic: [
      { label: 'U̲ خط تحت كلمة', insert: '[u:]' },
      { label: 'B تغميق كلمة', insert: '[b:]' },
      { label: '﴿ ﴾', insert: '﴿  ﴾' },
      { label: '« »', insert: '«  »' },
      { label: 'ﷺ', insert: 'ﷺ' },
      { label: 'عليه السلام', insert: '(عليه السلام)' },
      { label: 'رضي الله عنه', insert: '(رضي الله عنه)' },
      { label: 'قال تعالى:', insert: 'قال تعالى: ﴿  ﴾' },
      { label: 'قال ﷺ:', insert: 'قال رسول الله ﷺ: «  »' },
      { label: 'ـَ', insert: 'َ' },
      { label: 'ـُ', insert: 'ُ' },
      { label: 'ـِ', insert: 'ِ' },
      { label: 'ـً', insert: 'ً' },
      { label: 'ـّ', insert: 'ّ' },
      { label: 'ـْ', insert: 'ْ' },
      { label: 'ــــــــــ', insert: '....................' }
    ]
  },

  // تبويبات الرموز داخل محرر المعادلات
  equationTabs: {
    math: [
      { label: 'x²', insert: 'x²' },
      { label: 'x³', insert: 'x³' },
      { label: 'y²', insert: 'y²' },
      { label: 'π', insert: 'π' },
      { label: 'θ', insert: 'θ' },
      { label: '∞', insert: '∞' },
      { label: 'i (تخيلي)', insert: 'i' },
      { label: 'e', insert: 'e' },
      { label: 'sin(θ)', insert: 'sin(θ)' },
      { label: 'cos(θ)', insert: 'cos(θ)' },
      { label: 'tan(θ)', insert: 'tan(θ)' },
      { label: 'sec(θ)', insert: 'sec(θ)' },
      { label: 'csc(θ)', insert: 'csc(θ)' },
      { label: 'cot(θ)', insert: 'cot(θ)' },
      { label: 'ln(x)', insert: 'ln(x)' },
      { label: 'log(x)', insert: 'log(x)' },
      { label: 'dx', insert: ' dx' },
      { label: 'dy/dx', insert: '[frac:dy|dx]' },
      { label: "f'(x)", insert: "f'(x)" },
      { label: "f''(x)", insert: "f''(x)" },
      { label: 'n!', insert: 'n!' },
      { label: '±', insert: ' ± ' },
      { label: '≤', insert: ' ≤ ' },
      { label: '≥', insert: ' ≥ ' },
      { label: '≠', insert: ' ≠ ' },
      { label: '≈', insert: ' ≈ ' },
      { label: '∈', insert: ' ∈ ' },
      { label: '∉', insert: ' ∉ ' },
      { label: '∪', insert: ' ∪ ' },
      { label: '∩', insert: ' ∩ ' },
      { label: '∅', insert: '∅' },
      { label: 'ℝ', insert: 'ℝ' },
      { label: 'ℂ', insert: 'ℂ' },
      { label: 'ℤ', insert: 'ℤ' },
      { label: 'ℕ', insert: 'ℕ' },
      { label: '⇒', insert: ' ⇒ ' },
      { label: '⇔', insert: ' ⇔ ' },
      { label: '∴', insert: '∴ ' },
      { label: '∠', insert: '∠' },
      { label: '△', insert: '△' },
      { label: '⊥', insert: ' ⊥ ' },
      { label: '∥', insert: ' ∥ ' },
      { label: '≅', insert: ' ≅ ' },
      { label: '°', insert: '°' }
    ],
    physics: [
      { label: 'Δ', insert: 'Δ' },
      { label: 'Ω', insert: 'Ω' },
      { label: 'μ', insert: 'μ' },
      { label: 'λ', insert: 'λ' },
      { label: 'ω', insert: 'ω' },
      { label: 'φ', insert: 'φ' },
      { label: 'Φ', insert: 'Φ' },
      { label: 'ρ', insert: 'ρ' },
      { label: 'σ', insert: 'σ' },
      { label: 'τ', insert: 'τ' },
      { label: 'α', insert: 'α' },
      { label: 'β', insert: 'β' },
      { label: 'γ', insert: 'γ' },
      { label: 'ε₀', insert: 'ε₀' },
      { label: 'μ₀', insert: 'μ₀' },
      { label: 'ε_ind', insert: 'ε_[ind]' },
      { label: '×10⁻⁶', insert: '×10⁻⁶' },
      { label: '×10⁻⁹', insert: '×10⁻⁹' },
      { label: '×10⁻¹²', insert: '×10⁻¹²' },
      { label: '×10⁸', insert: '×10⁸' },
      { label: '×10⁹', insert: '×10⁹' },
      { label: 'm/s', insert: ' m/s' },
      { label: 'm/s²', insert: ' m/s²' },
      { label: 'N/C', insert: ' N/C' },
      { label: 'J/s', insert: ' J/s' },
      { label: 'eV', insert: ' eV' },
      { label: 'MeV', insert: ' MeV' },
      { label: 'Hz', insert: ' Hz' },
      { label: '°C', insert: '°C' },
      { label: 'K', insert: ' K' },
      { label: 'F⃗', insert: '[vec:F]' },
      { label: 'E⃗', insert: '[vec:E]' },
      { label: 'B⃗', insert: '[vec:B]' },
      { label: 'v⃗', insert: '[vec:v]' },
      { label: 'a⃗', insert: '[vec:a]' },
      { label: 'P⃗', insert: '[vec:P]' }
    ],
    chemistry: [
      { label: '→', insert: ' → ' },
      { label: '⇌', insert: ' ⇌ ' },
      { label: '→Δ', insert: '[arrow:Δ]' },
      { label: '→عامل', insert: '[arrow:عامل مساعد]' },
      { label: '⇌شروط', insert: '[rev:ضغط|Δ]' },
      { label: '↑ غاز', insert: '↑' },
      { label: '↓ راسب', insert: '↓' },
      { label: '(s)', insert: '(s)' },
      { label: '(l)', insert: '(l)' },
      { label: '(g)', insert: '(g)' },
      { label: '(aq)', insert: '(aq)' },
      { label: 'H₂O', insert: 'H₂O' },
      { label: 'CO₂', insert: 'CO₂' },
      { label: 'O₂', insert: 'O₂' },
      { label: 'H₂', insert: 'H₂' },
      { label: 'N₂', insert: 'N₂' },
      { label: 'Cl₂', insert: 'Cl₂' },
      { label: 'HCl', insert: 'HCl' },
      { label: 'H₂SO₄', insert: 'H₂SO₄' },
      { label: 'HNO₃', insert: 'HNO₃' },
      { label: 'NaOH', insert: 'NaOH' },
      { label: 'KOH', insert: 'KOH' },
      { label: 'NH₃', insert: 'NH₃' },
      { label: 'CH₄', insert: 'CH₄' },
      { label: 'CH₃COOH', insert: 'CH₃COOH' },
      { label: 'C₆H₆', insert: 'C₆H₆' },
      { label: 'NaCl', insert: 'NaCl' },
      { label: 'CaCO₃', insert: 'CaCO₃' },
      { label: 'H⁺', insert: 'H⁺' },
      { label: 'OH⁻', insert: 'OH⁻' },
      { label: 'SO₄²⁻', insert: 'SO₄²⁻' },
      { label: 'NO₃⁻', insert: 'NO₃⁻' },
      { label: 'CO₃²⁻', insert: 'CO₃²⁻' },
      { label: 'NH₄⁺', insert: 'NH₄⁺' },
      { label: 'Fe³⁺', insert: 'Fe³⁺' },
      { label: 'Cu²⁺', insert: 'Cu²⁺' },
      { label: 'ΔH°', insert: 'ΔH°' },
      { label: 'ΔG°', insert: 'ΔG°' },
      { label: 'ΔS°', insert: 'ΔS°' },
      { label: 'K_c', insert: 'K_[c]' },
      { label: 'K_p', insert: 'K_[p]' },
      { label: 'K_sp', insert: 'K_[sp]' },
      { label: 'pH', insert: 'pH' },
      { label: 'pOH', insert: 'pOH' },
      { label: '—', insert: '—' },
      { label: '≡', insert: '≡' },
      { label: '₀', insert: '₀' },
      { label: '₁', insert: '₁' },
      { label: '₂', insert: '₂' },
      { label: '₃', insert: '₃' },
      { label: '₄', insert: '₄' },
      { label: '⁺', insert: '⁺' },
      { label: '⁻', insert: '⁻' },
      { label: '²⁺', insert: '²⁺' },
      { label: '²⁻', insert: '²⁻' }
    ]
  },

  // قوالب معادلات مناهج الدراسة المتوسطة والإعدادية في العراق
  iraqTemplates: {
    math: [
      { title: 'قانون الدستور (الثالث المتوسط)', formula: 'x = [frac:-b ± [sqrt:b² - 4ac]|2a]' },
      { title: 'نظرية فيثاغورس', formula: 'c² = a² + b²' },
      { title: 'الفرق بين مربعين', formula: 'a² - b² = (a - b)(a + b)' },
      { title: 'مجموع مكعبين', formula: 'a³ + b³ = (a + b)(a² - ab + b²)' },
      { title: 'المسافة بين نقطتين', formula: 'd = [sqrt:(x_[2] - x_[1])² + (y_[2] - y_[1])²]' },
      { title: 'معادلة المستقيم (نقطة وميل)', formula: 'y - y_[1] = m(x - x_[1])' },
      { title: 'المتتابعة الحسابية', formula: 'U_[n] = a + (n - 1)d' },
      { title: 'المتطابقة المثلثية الذهبية', formula: 'sin²(θ) + cos²(θ) = 1' },
      { title: 'مبرهنة ديموافر (السادس الإعدادي)', formula: 'z^[n] = r^[n](cos nθ + i sin nθ)' },
      { title: 'القطع المكافئ', formula: 'y² = 4px' },
      { title: 'القطع الناقص', formula: '[frac:x²|a²] + [frac:y²|b²] = 1' },
      { title: 'القطع الزائد', formula: '[frac:x²|a²] - [frac:y²|b²] = 1' },
      { title: 'المشتقة والتفاضل', formula: "[frac:dy|dx] = f'(x)" },
      { title: 'الغاية (النهاية)', formula: '[lim:x→0|[frac:sin(x)|x]] = 1' },
      { title: 'التكامل المحدد', formula: '[int:a|b|f(x) dx] = F(b) - F(a)' },
      { title: 'التكامل غير المحدد', formula: '[int:||x^[n] dx] = [frac:x^[n+1]|n + 1] + C' },
      { title: 'اللوغاريتم', formula: '[log:a|x] = y ⇔ x = a^[y]' },
      { title: 'التوافيق', formula: '[comb:n|r] = [frac:n!|r!(n - r)!]' },
      { title: 'التباديل', formula: '[perm:n|r] = [frac:n!|(n - r)!]' },
      { title: 'مجموع متسلسلة', formula: '[sum:i=1|n|a_[i]]' },
      { title: 'مصفوفة 2×2', formula: 'A = [matrix:a,b;c,d]' },
      { title: 'مصفوفة 3×3', formula: 'A = [matrix:a,b,c;d,e,f;g,h,i]' },
      { title: 'محدد 2×2', formula: '[det:a,b;c,d] = ad - bc' },
      { title: 'محدد 3×3', formula: '[det:a,b,c;d,e,f;g,h,i]' },
      { title: 'نظام معادلتين (الثالث المتوسط)', formula: '[sys:2x + y = 5;x - y = 1]' },
      { title: 'دالة شطرية (السادس الإعدادي)', formula: 'f(x) = [sys:x² + 1 , x ≥ 0;2x - 1 , x < 0]' }
    ],
    physics: [
      { title: 'قانون نيوتن الثاني', formula: '[vec:F] = m · [vec:a]' },
      { title: 'قانون أوم (الثالث المتوسط)', formula: 'R = [frac:V|I]' },
      { title: 'القدرة الكهربائية', formula: 'P = I · V = I² R = [frac:V²|R]' },
      { title: 'قانون كولوم', formula: 'F = k [frac:q_[1] q_[2]|r²]' },
      { title: 'المتسعة (السادس الإعدادي)', formula: 'C = [frac:Q|ΔV]' },
      { title: 'طاقة المتسعة', formula: 'PE_[elec] = [frac:1|2] C (ΔV)²' },
      { title: 'قانون فاراداي للحث الكهرومغناطيسي', formula: 'ε_[ind] = -N [frac:ΔΦ_[B]|Δt]' },
      { title: 'رادة الحث (التيار المتناوب)', formula: 'X_[L] = 2π f L' },
      { title: 'رادة السعة', formula: 'X_[C] = [frac:1|2π f C]' },
      { title: 'الممانعة الكلية (RLC)', formula: 'Z = [sqrt:R² + (X_[L] - X_[C])²]' },
      { title: 'معادلة الحركة الخطية', formula: 'v_[f]² = v_[i]² + 2 a Δx' },
      { title: 'الطاقة الحركية', formula: 'KE = [frac:1|2] m v²' },
      { title: 'قانون سنل للانكسار', formula: 'n_[1] sin(θ_[1]) = n_[2] sin(θ_[2])' },
      { title: 'قانون العدسة الرقيقة', formula: '[frac:1|f] = [frac:1|u] + [frac:1|v]' },
      { title: 'طاقة الفوتون (الفيزياء الحديثة)', formula: 'E = h f = [frac:h c|λ]' },
      { title: 'معادلة أينشتاين الكهروضوئية', formula: 'KE_[max] = h f - W' },
      { title: 'طول موجة دي برولي', formula: 'λ = [frac:h|m v]' },
      { title: 'تداخل شقي يونك', formula: 'Δy = [frac:λ L|d]' },
      { title: 'طاقة الربط النووية', formula: 'E_[b] = Δm · c²' },
      { title: 'معادلة التحلل النووي', formula: '[iso:238|92|U] → [iso:234|90|Th] + [iso:4|2|He]' }
    ],
    chemistry: [
      { title: 'تكوين الماء بالتسخين', formula: '2H₂(g) + O₂(g) [arrow:Δ] 2H₂O(l)' },
      { title: 'تفاعل هابر الانعكاسي', formula: 'N₂(g) + 3H₂(g) [rev:ضغط|Δ, Fe] 2NH₃(g)' },
      { title: 'تحلل كربونات الكالسيوم', formula: 'CaCO₃(s) [arrow:Δ] CaO(s) + CO₂↑' },
      { title: 'تفاعل تعادل (حامض + قاعدة)', formula: 'HCl(aq) + NaOH(aq) → NaCl(aq) + H₂O(l)' },
      { title: 'ثابت الاتزان بدلالة التراكيز', formula: 'K_[c] = [frac:[C]^[c] [D]^[d]|[A]^[a] [B]^[b]]' },
      { title: 'العلاقة بين Kp و Kc', formula: 'K_[p] = K_[c] (R T)^[Δn_[g]]' },
      { title: 'علاقة كبس الحرة (الثرموداينمك)', formula: 'ΔG° = ΔH° - T ΔS°' },
      { title: 'قانون المجموع للإنثالبي (هيس)', formula: 'ΔH°_[r] = ∑ n ΔH°_[f](نواتج) - ∑ n ΔH°_[f](متفاعلات)' },
      { title: 'كمية الحرارة الممتصة/المنبعثة', formula: 'q = ζ · m · ΔT' },
      { title: 'الأس الهيدروجيني pH', formula: 'pH = -log[H⁺]' },
      { title: 'العلاقة بين pH و pOH', formula: 'pH + pOH = 14' },
      { title: 'معادلة محلول بفر (حامض وملحه)', formula: 'pH = pK_[a] + log [frac:[Salt]|[Acid]]' },
      { title: 'ثابت حاصل الإذابة Ksp', formula: 'K_[sp] = [Ag⁺][Cl⁻]' },
      { title: 'جهد الخلية القياسي', formula: 'E°_[cell] = E°_[anode] + E°_[cathode]' },
      { title: 'معادلة نيرنست', formula: 'E_[cell] = E°_[cell] - [frac:0.026|n] ln Q' },
      { title: 'قانون فاراداي للتحليل الكهربائي', formula: 'Q = [frac:I × t|96500]' },
      { title: 'قانون الغاز المثالي', formula: 'P V = n R T' },
      { title: 'التركيز المولاري (المولارية)', formula: 'M = [frac:n|V(L)] = [frac:m|M_[wt] × V(L)]' },
      { title: 'قانون التخفيف', formula: 'M_[1] V_[1] = M_[2] V_[2]' },
      { title: 'معادلة عضوية (أسترة)', formula: 'CH₃COOH + C₂H₅OH [rev:H₂SO₄|Δ] CH₃COOC₂H₅ + H₂O' }
    ]
  },

  escapeHtml: function (str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  formatRichText: function (text) {
    var html = this.escapeHtml(text || '');

    html = html.replace(/\^\[([^\]]+)\]/g, '<sup>$1</sup>');
    html = html.replace(/_\[([^\]]+)\]/g, '<sub>$1</sub>');
    for (var fmtPass = 0; fmtPass < 3; fmtPass++) {
      html = html.replace(/\[u:([^\[\]]+)\]/g, '<span class="text-underline">$1</span>');
      html = html.replace(/\[b:([^\[\]]+)\]/g, '<strong class="text-bold-mark">$1</strong>');
    }

    for (var pass = 0; pass < 4; pass++) {
      html = html.replace(/\[sqrt:([^\[\]]+)\]/g, function (_, body) {
        return '<span class="math-sqrt"><span class="math-sqrt-sign">√</span><span class="math-sqrt-body">' + body + '</span></span>';
      });
      html = html.replace(/\[nthroot:([^|\[\]]+)\|([^\[\]]+)\]/g, function (_, idx, body) {
        return '<span class="math-sqrt"><sup style="font-size:0.7em;margin-right:1px;">' + idx + '</sup><span class="math-sqrt-sign">√</span><span class="math-sqrt-body">' + body + '</span></span>';
      });
      html = html.replace(/\[vec:([^\[\]]+)\]/g, function (_, v) {
        return '<span class="math-vec"><span class="vec-arrow">→</span><span>' + v + '</span></span>';
      });
      html = html.replace(/\[bar:([^\[\]]+)\]/g, function (_, v) {
        return '<span class="math-bar">' + v + '</span>';
      });
      html = html.replace(/\[abs:([^\[\]]+)\]/g, function (_, v) {
        return '<span class="math-abs">|' + v + '|</span>';
      });
      html = html.replace(/\[log:([^|\[\]]*)\|([^\[\]]+)\]/g, function (_, base, val) {
        return '<span class="math-log">log' + (base ? '<sub>' + base + '</sub>' : '') + '(' + val + ')</span>';
      });
      html = html.replace(/\[comb:([^|\[\]]+)\|([^\[\]]+)\]/g, function (_, n, r) {
        return '<span class="math-comb">C<span class="math-subsup"><sup>' + n + '</sup><sub>' + r + '</sub></span></span>';
      });
      html = html.replace(/\[perm:([^|\[\]]+)\|([^\[\]]+)\]/g, function (_, n, r) {
        return '<span class="math-comb">P<span class="math-subsup"><sup>' + n + '</sup><sub>' + r + '</sub></span></span>';
      });
      html = html.replace(/\[iso:([^|\[\]]*)\|([^|\[\]]*)\|([^\[\]]+)\]/g, function (_, mass, atomic, sym) {
        return '<span class="math-iso"><span class="math-subsup" style="text-align:right;margin-right:1px;"><sup>' + mass + '</sup><sub>' + atomic + '</sub></span><span>' + sym + '</span></span>';
      });
      html = html.replace(/\[frac:([^|\[\]]+)\|([^\[\]]+)\]/g, function (_, num, den) {
        return '<span class="math-frac"><span class="num">' + num + '</span><span class="den">' + den + '</span></span>';
      });
      html = html.replace(/\[int:([^|\[\]]*)\|([^|\[\]]*)\|([^\[\]]+)\]/g, function (_, low, high, expr) {
        return '<span class="math-op-wrap"><span class="math-op-col">' + (high ? '<sup>' + high + '</sup>' : '') + '<span class="math-op-sym">∫</span>' + (low ? '<sub>' + low + '</sub>' : '') + '</span><span style="margin-left:3px;">' + expr + '</span></span>';
      });
      html = html.replace(/\[sum:([^|\[\]]*)\|([^|\[\]]*)\|([^\[\]]+)\]/g, function (_, low, high, expr) {
        return '<span class="math-op-wrap"><span class="math-op-col">' + (high ? '<sup>' + high + '</sup>' : '') + '<span class="math-op-sym">∑</span>' + (low ? '<sub>' + low + '</sub>' : '') + '</span><span style="margin-left:3px;">' + expr + '</span></span>';
      });
      html = html.replace(/\[lim:([^|\[\]]+)\|([^\[\]]+)\]/g, function (_, cond, expr) {
        return '<span class="math-op-wrap"><span class="math-op-col"><span>lim</span><sub>' + cond + '</sub></span><span style="margin-left:4px;">' + expr + '</span></span>';
      });
      var splitSafe = function (str, delim) {
        var out = [];
        var cur = '';
        var inTag = false;
        for (var idx = 0; idx < str.length; idx++) {
          var ch = str[idx];
          if (ch === '<') { inTag = true; cur += ch; continue; }
          if (ch === '>') { inTag = false; cur += ch; continue; }
          if (!inTag && ch === delim) {
            if (delim === ';' && /&[a-zA-Z0-9#]{1,10}$/.test(cur)) {
              cur += ch;
              continue;
            }
            out.push(cur);
            cur = '';
            continue;
          }
          cur += ch;
        }
        out.push(cur);
        return out;
      };
      html = html.replace(/\[matrix:([^\[\]]+)\]/g, function (_, raw) {
        var rows = splitSafe(raw, ';').map(function (r) {
          var cells = splitSafe(r, ',').map(function (c) {
            return '<td style="padding:1px 6px;text-align:center;">' + c.trim() + '</td>';
          }).join('');
          return '<tr>' + cells + '</tr>';
        }).join('');
        return '<span class="math-matrix-wrap"><span class="math-bracket-l"></span><table class="math-matrix">' + rows + '</table><span class="math-bracket-r"></span></span>';
      });
      html = html.replace(/\[det:([^\[\]]+)\]/g, function (_, raw) {
        var rows = splitSafe(raw, ';').map(function (r) {
          var cells = splitSafe(r, ',').map(function (c) {
            return '<td style="padding:1px 6px;text-align:center;">' + c.trim() + '</td>';
          }).join('');
          return '<tr>' + cells + '</tr>';
        }).join('');
        return '<table class="math-det">' + rows + '</table>';
      });
      html = html.replace(/\[sys:([^\[\]]+)\]/g, function (_, raw) {
        var rows = splitSafe(raw, ';').map(function (r) {
          return '<span class="math-sys-row">' + r.trim() + '</span>';
        }).join('');
        var brace = '<svg class="math-sys-brace" viewBox="0 0 14 100" preserveAspectRatio="none" aria-hidden="true"><path d="M12,2 C6,2 6,8 6,16 L6,38 C6,45 3,49 1,50 C3,51 6,55 6,62 L6,84 C6,92 6,98 12,98" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';
        return '<span class="math-sys-wrap">' + brace + '<span class="math-sys-rows">' + rows + '</span></span>';
      });
      html = html.replace(/\[arrow:([^|\[\]]*)\|([^\[\]]*)\]/g, function (_, top, bot) {
        return '<span class="chem-arrow"><span class="above">' + top + '</span><span class="arrow-shaft">───→</span><span class="below">' + bot + '</span></span>';
      });
      html = html.replace(/\[arrow:([^\[\]]+)\]/g, function (_, cond) {
        return '<span class="chem-arrow"><span class="above">' + cond + '</span><span class="arrow-shaft">───→</span></span>';
      });
      html = html.replace(/\[rev:([^|\[\]]*)\|([^\[\]]*)\]/g, function (_, top, bot) {
        return '<span class="chem-arrow"><span class="above">' + top + '</span><span class="arrow-shaft">⇌</span><span class="below">' + bot + '</span></span>';
      });
    }

    html = html.replace(/\n/g, '<br/>');
    return html;
  }
};
