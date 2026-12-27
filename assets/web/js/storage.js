// إدارة التخزين المحلي (LocalStorage) مع ذاكرة احتياطية لضمان العمل في جميع بيئات WebView وأندرويد 5-15
window.ExamStorage = {
  EXAMS_KEY: 'exammaker_exams_v1',
  SETTINGS_KEY: 'exammaker_settings_v1',
  WELCOME_KEY: 'exammaker_welcome_seen_v18',
  _memExams: null,
  _memSettings: null,

  defaultSettings: {
    darkMode: false,
    fontSize: 14,
    questionGap: 14,
    borderStyle: 'classic',
    fontFamily: 'Cairo',
    paperAccent: '#111827',
    watermark: false,
    questionDivider: false,
    autoFillPage: true,
    previewMode: 'multi',
    defMinistry: 'جمهورية العراق - وزارة التربية',
    defSchool: 'مدرسة الأمل النموذجية',
    defTeacher: 'أ. محمد علي',
    defGrade: 'السادس الإعدادي',
    defSignature: '',
    defSignatureWidth: 110,
    defShowSignature: true,
    defPrincipal: '',
    defShowPrincipal: false,
    defPrincipalSignature: '',
    defPrincipalSignatureWidth: 110
  },

  getSettings: function () {
    try {
      var raw = localStorage.getItem(this.SETTINGS_KEY);
      if (raw) {
        this._memSettings = Object.assign({}, this.defaultSettings, JSON.parse(raw));
        return this._memSettings;
      }
    } catch (_e) {}
    if (!this._memSettings) {
      this._memSettings = Object.assign({}, this.defaultSettings);
    }
    return this._memSettings;
  },

  saveSettings: function (settings) {
    this._memSettings = Object.assign({}, settings);
    try {
      localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: e };
    }
  },

  getExams: function () {
    try {
      var raw = localStorage.getItem(this.EXAMS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this._memExams = parsed;
          return parsed;
        }
      }
    } catch (_e) {}
    if (Array.isArray(this._memExams)) {
      return this._memExams;
    }
    // بداية نظيفة فارغة عند أول تشغيل (مع الحفاظ التام على أي نماذج قديمة مخزنة مسبقاً)
    this._memExams = [];
    this.saveExams([]);
    return [];
  },

  saveExams: function (exams) {
    this._memExams = exams;
    try {
      localStorage.setItem(this.EXAMS_KEY, JSON.stringify(exams));
      return { ok: true };
    } catch (e) {
      return { ok: false, quota: true, error: e };
    }
  },

  isWelcomeDismissed: function () {
    try {
      return localStorage.getItem(this.WELCOME_KEY) === '1';
    } catch (_e) {
      return false;
    }
  },

  setWelcomeDismissed: function (dismissed) {
    try {
      if (dismissed) {
        localStorage.setItem(this.WELCOME_KEY, '1');
      } else {
        localStorage.removeItem(this.WELCOME_KEY);
      }
    } catch (_e) {}
  },

  resetToSamples: function () {
    var samples = window.ExamTemplates.getSampleExams();
    this.saveExams(samples);
    return samples;
  }
};
