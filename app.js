/**
 * رصد (Rasad) — نظام إدارة الحضور والدرجات المدرسي
 * Pure ES6+ Vanilla JavaScript — Zero external frameworks.
 */

const STORAGE_KEY = 'rasad_school_state_v1';
const THEME_KEY = 'rasad_theme_v1';

/* ==========================================================================
   1. Date & Formatting Utilities
   ========================================================================== */
function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getOffsetDateISO(daysAgo) {
  const dt = new Date();
  dt.setDate(dt.getDate() - daysAgo);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatArabicDate(isoDate) {
  if (!isoDate) return '—';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat('ar-EG', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(dateObj);
}

function formatTimestamp(isoString) {
  if (!isoString) return '—';
  const dt = new Date(isoString);
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(dt);
}

function escapeHTML(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function roundOne(num) {
  return Math.round(num * 10) / 10;
}

function uid(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/* ==========================================================================
   2. Inline SVG Icons (Clean Affordance Icons Only)
   ========================================================================== */
const ICONS = {
  check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
  x: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
  clock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
  fileText: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,
  alert: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
  printer: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>`,
  sun: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`,
  moon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
  plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
  download: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
};

const STATUS_META = {
  present: { label: 'حاضر', className: 'present', icon: ICONS.check },
  absent: { label: 'غائب', className: 'absent', icon: ICONS.x },
  late: { label: 'متأخر', className: 'late', icon: ICONS.clock },
  excused: { label: 'بعذر', className: 'excused', icon: ICONS.fileText },
};

const ROLE_LABELS = {
  teacher: 'المعلم',
  admin: 'مسؤول النظام',
  vice_principal: 'الوكيل',
  principal: 'المدير',
  parent: 'ولي الأمر',
};

const TABLE_ARABIC_NAMES = {
  attendance: 'سجل الحضور',
  grades: 'سجل الدرجات',
  students: 'الطلاب',
  enrollments: 'تسكين الفصول',
  classes: 'الفصول',
  users: 'المستخدمين',
  parents: 'أولياء الأمور',
  assessmentWeights: 'أوزان التقييم',
  gradeScale: 'سلم التقديرات',
  sheetApprovals: 'اعتماد الكشوف',
  config: 'إعدادات النظام',
};

/* ==========================================================================
   3. Rich Preloaded Preparatory Demo Data (3NF Normalized)
   ========================================================================== */
function createSeedData() {
  const today = getTodayISO();
  const academicYear = '2026 - 2027';

  const classes = [
    {
      id: 'cls_1_1',
      gradeLevel: 'الصف الأول الإعدادي',
      section: 'فصل 1/1',
      academicYear,
      supervisorId: 'usr_t1',
    },
    {
      id: 'cls_1_2',
      gradeLevel: 'الصف الأول الإعدادي',
      section: 'فصل 1/2',
      academicYear,
      supervisorId: 'usr_t2',
    },
  ];

  const subjects = [
    { id: 'sub_ar', name: 'اللغة العربية' },
    { id: 'sub_math', name: 'الرياضيات' },
    { id: 'sub_sci', name: 'العلوم' },
    { id: 'sub_soc', name: 'الدراسات الاجتماعية' },
    { id: 'sub_en', name: 'اللغة الإنجليزية' },
  ];

  const users = [
    {
      id: 'usr_t1',
      username: 'ahmed.attar',
      role: 'teacher',
      name: 'أ. أحمد محمود العطار',
      phone: '01012345671',
      subjectId: 'sub_ar',
      assignedClassIds: ['cls_1_1', 'cls_1_2'],
      active: true,
    },
    {
      id: 'usr_t2',
      username: 'sara.menshawy',
      role: 'teacher',
      name: 'أ. سارة حسن المنشاوي',
      phone: '01023456782',
      subjectId: 'sub_math',
      assignedClassIds: ['cls_1_1', 'cls_1_2'],
      active: true,
    },
    {
      id: 'usr_t3',
      username: 'khaled.fouad',
      role: 'teacher',
      name: 'أ. خالد إبراهيم فؤاد',
      phone: '01034567893',
      subjectId: 'sub_sci',
      assignedClassIds: ['cls_1_1'],
      active: true,
    },
    {
      id: 'usr_admin',
      username: 'hossam.admin',
      role: 'admin',
      name: 'م. حسام الدين مصطفى',
      phone: '01112233445',
      subjectId: null,
      assignedClassIds: [],
      active: true,
    },
    {
      id: 'usr_vp',
      username: 'mona.vp',
      role: 'vice_principal',
      name: 'أ. منى عبد الرحمن',
      phone: '01223344556',
      subjectId: null,
      assignedClassIds: [],
      active: true,
    },
    {
      id: 'usr_prin',
      username: 'tarek.principal',
      role: 'principal',
      name: 'د. طارق عبد العزيز',
      phone: '01099887766',
      subjectId: null,
      assignedClassIds: [],
      active: true,
    },
  ];

  const class1Names = [
    'يوسف محمد عبد الله',
    'سلمى أحمد إبراهيم',
    'طارق وليد السيد', // Chronic absence > 15%
    'مريم خالد حسن',
    'عمر حسام الدين',
    'هنا محمود فاروق',
    'زياد أيمن كمال',
    'نور الهدى مصطفى',
    'كريم أشرف صابر', // Chronic absence > 15%
    'جنى عادل شكري',
    'أدهم سامح لطفي',
    'رقية تامر سعد',
    'بلال مصطفى رمضان',
    'لينا وائل جمال',
  ];

  const class2Names = [
    'حمزة علاء الدين',
    'فرح ياسر محمود',
    'مؤمن شريف نبيل',
    'ندى مصطفى كامل', // Chronic absence > 15%
    'ياسين هاني فتحي',
    'حبيبة طارق زكي',
    'آدم محمد صلاح',
    'ملك عصام عبد الحميد',
    'سيف الدين عماد',
    'ريتاج عمرو نصر',
    'معاذ ناصر عبد الغني',
    'شهد مجدي رشاد',
    'باسم وليد أنور',
    'دينا رامي توفيق',
  ];

  const students = [];
  const enrollments = [];
  const parents = [];
  const parentStudents = [];

  const parentLastNames = [
    'محمد عبد الله',
    'أحمد إبراهيم',
    'وليد السيد',
    'خالد حسن',
    'حسام الدين',
    'محمود فاروق',
    'أيمن كمال',
    'مصطفى',
    'أشرف صابر',
    'عادل شكري',
    'سامح لطفي',
    'تامر سعد',
    'مصطفى رمضان',
    'وائل جمال',
    'علاء الدين',
    'ياسر محمود',
    'شريف نبيل',
    'مصطفى كامل',
    'هاني فتحي',
    'طارق زكي',
    'محمد صلاح',
    'عصام عبد الحميد',
    'عماد الدين',
    'عمرو نصر',
    'ناصر عبد الغني',
    'مجدي رشاد',
    'وليد أنور',
    'رامي توفيق',
  ];

  class1Names.forEach((name, idx) => {
    const num = idx + 1;
    const stuId = `stu_1_${num}`;
    const seatNumber = String(1000 + num);
    students.push({
      id: stuId,
      name,
      birthDate: `2014-${String((idx % 12) + 1).padStart(2, '0')}-${String(10 + idx).padStart(2, '0')}`,
      status: 'active',
    });
    enrollments.push({
      id: `enr_1_${num}`,
      studentId: stuId,
      classId: 'cls_1_1',
      academicYear,
      seatNumber,
    });
    const parId = `par_1_${num}`;
    parents.push({
      id: parId,
      name: `ولي أمر: ${parentLastNames[idx]}`,
      phone: `010${String(5510000 + num * 137)}`,
      accessCode: `RSD-${1100 + num * 17}`,
    });
    parentStudents.push({
      parentId: parId,
      studentId: stuId,
      relation: 'الأب / الوصي',
      isPrimary: true,
    });
  });

  class2Names.forEach((name, idx) => {
    const num = idx + 1;
    const stuId = `stu_2_${num}`;
    const seatNumber = String(2000 + num);
    students.push({
      id: stuId,
      name,
      birthDate: `2014-${String(((idx + 3) % 12) + 1).padStart(2, '0')}-${String(11 + idx).padStart(2, '0')}`,
      status: 'active',
    });
    enrollments.push({
      id: `enr_2_${num}`,
      studentId: stuId,
      classId: 'cls_1_2',
      academicYear,
      seatNumber,
    });
    const parId = `par_2_${num}`;
    parents.push({
      id: parId,
      name: `ولي أمر: ${parentLastNames[14 + idx]}`,
      phone: `011${String(4410000 + num * 149)}`,
      accessCode: `RSD-${2200 + num * 19}`,
    });
    parentStudents.push({
      parentId: parId,
      studentId: stuId,
      relation: 'الأب / الوصي',
      isPrimary: true,
    });
  });

  const assessmentTypes = [
    { id: 'at_weekly', name: 'تقييم أسبوعي', maxScore: 20, period: 'أسبوعي' },
    { id: 'at_conduct', name: 'مواظبة', maxScore: 10, period: 'شهري' },
    { id: 'at_activity', name: 'نشاط', maxScore: 10, period: 'شهري' },
    { id: 'at_monthly', name: 'اختبار شهري', maxScore: 30, period: 'شهري' },
    { id: 'at_termwork', name: 'أعمال السنة', maxScore: 30, period: 'فصلي' },
  ];

  // Weights sum to 100% per subject
  const assessmentWeights = [];
  const weightPresets = {
    sub_ar: [20, 10, 10, 30, 30],
    sub_math: [20, 10, 10, 35, 25],
    sub_sci: [15, 10, 15, 30, 30],
    sub_soc: [20, 10, 15, 25, 30],
    sub_en: [20, 10, 10, 30, 30],
  };

  subjects.forEach((sub) => {
    const preset = weightPresets[sub.id] || [20, 10, 10, 30, 30];
    assessmentTypes.forEach((at, i) => {
      assessmentWeights.push({
        subjectId: sub.id,
        typeId: at.id,
        weightPercentage: preset[i],
      });
    });
  });

  // Deterministic realistic grades across all students & subjects
  const grades = [];
  students.forEach((stu, sIdx) => {
    // Give varied performance levels (muntaz, gayed gedan, gayed, maqbool, daeef)
    const baseAbility =
      sIdx % 7 === 2
        ? 0.44 // weak
        : sIdx % 5 === 4
          ? 0.58 // acceptable
          : sIdx % 3 === 1
            ? 0.93 // excellent
            : sIdx % 2 === 0
              ? 0.84 // very good
              : 0.72; // good

    subjects.forEach((sub, subIdx) => {
      const teacherId =
        sub.id === 'sub_math' ? 'usr_t2' : sub.id === 'sub_sci' ? 'usr_t3' : 'usr_t1';
      assessmentTypes.forEach((at, atIdx) => {
        const variance = ((sIdx * 3 + subIdx * 5 + atIdx * 2) % 9) - 4; // -4..+4%
        const ratio = Math.min(1, Math.max(0.25, baseAbility + variance / 100));
        const score = Math.round(at.maxScore * ratio);
        grades.push({
          id: `grd_${stu.id}_${sub.id}_${at.id}`,
          studentId: stu.id,
          typeId: at.id,
          subjectId: sub.id,
          teacherId,
          score,
          date: getOffsetDateISO(2),
          notes: '',
        });
      });
    });
  });

  // Attendance logs across past 10 school days
  // Term days = 40; >15% means >= 7 unexcused absent days!
  // Chronic students: stu_1_3 (طارق وليد - 8 absent days = 20%),
  // stu_1_9 (كريم أشرف - 7 absent days = 17.5%),
  // stu_2_4 (ندى مصطفى - 8 absent days = 20%)
  const attendance = [];
  const chronicMap = {
    stu_1_3: 8,
    stu_1_9: 7,
    stu_2_4: 8,
  };

  // Class 1/1 is marked for today as well; Class 1/2 is NOT marked for today so VP sees delayed entry!
  for (let dayOffset = 1; dayOffset <= 10; dayOffset += 1) {
    const dateISO = getOffsetDateISO(dayOffset);
    students.forEach((stu, idx) => {
      let status = 'present';
      let absenceReason = '';
      const chronicCount = chronicMap[stu.id] || 0;
      if (chronicCount > 0 && dayOffset <= chronicCount) {
        status = 'absent';
        absenceReason = dayOffset % 2 === 0 ? 'غياب متكرر بدون عذر' : 'تغيب عن الحصص';
      } else if (dayOffset === 2 && idx % 6 === 0) {
        status = 'late';
      } else if (dayOffset === 4 && idx % 9 === 0) {
        status = 'excused';
        absenceReason = 'ظرف صحي بإخطار ولي الأمر';
      } else if (dayOffset === 6 && idx % 11 === 0) {
        status = 'absent';
        absenceReason = '';
      }

      attendance.push({
        id: `att_${stu.id}_${dateISO}`,
        studentId: stu.id,
        teacherId: stu.id.startsWith('stu_1_') ? 'usr_t1' : 'usr_t2',
        date: dateISO,
        status,
        absenceReason,
      });
    });
  }

  // Mark today for Class 1/1 only
  students
    .filter((s) => s.id.startsWith('stu_1_'))
    .forEach((stu, idx) => {
      let status = 'present';
      let absenceReason = '';
      if (stu.id === 'stu_1_3') {
        status = 'absent';
        absenceReason = 'لم يحضر اليوم';
      } else if (idx === 5) {
        status = 'late';
      }
      attendance.push({
        id: `att_${stu.id}_${today}`,
        studentId: stu.id,
        teacherId: 'usr_t1',
        date: today,
        status,
        absenceReason,
      });
    });

  const gradeScale = [
    { id: 'gs_1', label: 'ممتاز', minPercentage: 90 },
    { id: 'gs_2', label: 'جيد جداً', minPercentage: 80 },
    { id: 'gs_3', label: 'جيد', minPercentage: 65 },
    { id: 'gs_4', label: 'مقبول', minPercentage: 50 },
    { id: 'gs_5', label: 'ضعيف', minPercentage: 0 },
  ];

  const sheetApprovals = [
    {
      id: 'app_cls_1_1_sub_ar',
      classId: 'cls_1_1',
      subjectId: 'sub_ar',
      status: 'approved',
      reviewedBy: 'أ. منى عبد الرحمن',
      reviewedAt: getOffsetDateISO(1),
      note: 'تمت مراجعة الأوزان والدرجات واعتماد الكشف.',
    },
    {
      id: 'app_cls_1_2_sub_ar',
      classId: 'cls_1_2',
      subjectId: 'sub_ar',
      status: 'pending',
      reviewedBy: null,
      reviewedAt: null,
      note: '',
    },
  ];

  const auditLogs = [
    {
      id: 'aud_1',
      userId: 'usr_t1',
      userName: 'أ. أحمد محمود العطار',
      tableName: 'attendance',
      recordId: `att_stu_1_3_${today}`,
      fieldName: 'الحالة اليومية (طارق وليد السيد)',
      oldValue: 'غير مرصود',
      newValue: 'غائب',
      timestamp: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
    },
    {
      id: 'aud_2',
      userId: 'usr_vp',
      userName: 'أ. منى عبد الرحمن',
      tableName: 'sheetApprovals',
      recordId: 'app_cls_1_1_sub_ar',
      fieldName: 'اعتماد كشف اللغة العربية - فصل 1/1',
      oldValue: 'قيد المراجعة',
      newValue: 'معتمد',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
    },
    {
      id: 'aud_3',
      userId: 'usr_admin',
      userName: 'م. حسام الدين مصطفى',
      tableName: 'assessmentWeights',
      recordId: 'sub_math',
      fieldName: 'وزن اختبار شهري (الرياضيات)',
      oldValue: '30%',
      newValue: '35%',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 40).toISOString(),
    },
  ];

  return {
    config: {
      schoolName: 'مدرسة النور الإعدادية النموذجية',
      academicYear,
      termName: 'الفصل الدراسي الأول',
      termDays: 40,
      absenceThresholdPct: 15,
    },
    classes,
    subjects,
    users,
    students,
    enrollments,
    parents,
    parentStudents,
    assessmentTypes,
    assessmentWeights,
    grades,
    attendance,
    gradeScale,
    sheetApprovals,
    auditLogs,
  };
}

/* ==========================================================================
   4. Store, Persistence & Non-Destructive Audit Engine
   ========================================================================== */
let db = loadDB();

const uiState = {
  theme: loadTheme(),
  activeRole: 'teacher',
  activeTeacherId: 'usr_t1',
  activeTab: 'attendance',
  selectedClassId: 'cls_1_1',
  selectedDate: getTodayISO(),
  selectedSubjectId: 'sub_ar',
  searchQuery: '',
  attendanceFilter: 'all',
  reportType: 'grades',
  vpClassId: 'cls_1_1',
  vpSubjectId: 'sub_ar',
  auditFilterTable: 'all',
  auditSearch: '',
  parentSession: {
    authenticated: false,
    parentId: null,
    selectedStudentId: null,
    error: '',
  },
};

function loadDB() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.classes)) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn('Resetting corrupted state:', err);
  }
  const seed = createSeedData();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

function saveDB() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function loadTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  return saved === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme) {
  uiState.theme = theme;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(THEME_KEY, theme);
  const label = document.getElementById('theme-label');
  const icon = document.getElementById('theme-icon');
  if (label) label.textContent = theme === 'dark' ? 'فاتح' : 'داكن';
  if (icon) icon.innerHTML = theme === 'dark' ? ICONS.sun : ICONS.moon;
}

function getActiveUser() {
  if (uiState.activeRole === 'teacher') {
    return db.users.find((u) => u.id === uiState.activeTeacherId && u.active) ||
      db.users.find((u) => u.role === 'teacher' && u.active);
  }
  if (uiState.activeRole === 'parent') {
    const par = db.parents.find((p) => p.id === uiState.parentSession.parentId);
    return {
      id: par ? par.id : 'parent_guest',
      name: par ? par.name : 'زائر ولي الأمر',
      role: 'parent',
    };
  }
  return db.users.find((u) => u.role === uiState.activeRole) || db.users[0];
}

function appendAudit(tableName, recordId, fieldName, oldValue, newValue) {
  const actor = getActiveUser();
  db.auditLogs.unshift({
    id: uid('aud'),
    userId: actor ? actor.id : 'system',
    userName: actor ? actor.name : 'النظام',
    tableName,
    recordId,
    fieldName,
    oldValue: oldValue === undefined || oldValue === null || oldValue === '' ? '—' : String(oldValue),
    newValue: newValue === undefined || newValue === null || newValue === '' ? '—' : String(newValue),
    timestamp: new Date().toISOString(),
  });
}

let toastTimer = null;
function showToast(message, isError = false) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  root.innerHTML = `<div class="toast-item ${isError ? 'is-error' : ''}">${isError ? ICONS.alert : ICONS.check}<span>${escapeHTML(message)}</span></div>`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    root.innerHTML = '';
  }, 2400);
}

/* ==========================================================================
   5. Dynamic Calculation Engine (Never Hardcoded)
   ========================================================================== */
function getStudentsByClass(classId) {
  const classEnrollments = db.enrollments
    .filter((e) => e.classId === classId)
    .sort((a, b) => Number(a.seatNumber) - Number(b.seatNumber));
  return classEnrollments
    .map((enr) => {
      const stu = db.students.find((s) => s.id === enr.studentId);
      if (!stu) return null;
      return { ...stu, seatNumber: enr.seatNumber, classId: enr.classId };
    })
    .filter(Boolean);
}

function getStudentEnrollment(studentId) {
  return db.enrollments.find((e) => e.studentId === studentId) || null;
}

function getStudentAttendanceSummary(studentId) {
  const logs = db.attendance.filter((a) => a.studentId === studentId);
  let present = 0;
  let absent = 0;
  let late = 0;
  let excused = 0;
  logs.forEach((l) => {
    if (l.status === 'present') present += 1;
    else if (l.status === 'absent') absent += 1;
    else if (l.status === 'late') late += 1;
    else if (l.status === 'excused') excused += 1;
  });
  const termDays = Math.max(1, Number(db.config.termDays) || 40);
  const absenceRate = roundOne((absent / termDays) * 100);
  const threshold = Number(db.config.absenceThresholdPct) || 15;
  return {
    present,
    absent,
    late,
    excused,
    loggedDays: logs.length,
    termDays,
    absenceRate,
    isChronic: absenceRate > threshold,
    logs: logs.sort((a, b) => b.date.localeCompare(a.date)),
  };
}

function getSubjectWeight(subjectId, typeId) {
  const row = db.assessmentWeights.find(
    (w) => w.subjectId === subjectId && w.typeId === typeId
  );
  return row ? Number(row.weightPercentage) : 0;
}

function getSubjectWeightTotal(subjectId) {
  return db.assessmentTypes.reduce(
    (acc, at) => acc + getSubjectWeight(subjectId, at.id),
    0
  );
}

function getGradeEntry(studentId, subjectId, typeId) {
  return db.grades.find(
    (g) => g.studentId === studentId && g.subjectId === subjectId && g.typeId === typeId
  );
}

function getRatingForPercentage(pct) {
  const sorted = [...db.gradeScale].sort(
    (a, b) => Number(b.minPercentage) - Number(a.minPercentage)
  );
  const match = sorted.find((s) => pct >= Number(s.minPercentage));
  return match ? match.label : 'ضعيف';
}

function getRatingTagClass(label) {
  if (label === 'ممتاز' || label === 'جيد جداً') return 'present';
  if (label === 'جيد') return 'excused';
  if (label === 'مقبول') return 'late';
  return 'absent';
}

function computeStudentSubjectResult(studentId, subjectId) {
  let weightedTotal = 0;
  let totalWeightsUsed = 0;
  let enteredCount = 0;

  db.assessmentTypes.forEach((at) => {
    const w = getSubjectWeight(subjectId, at.id);
    const entry = getGradeEntry(studentId, subjectId, at.id);
    totalWeightsUsed += w;
    if (entry && entry.score !== null && entry.score !== '' && !Number.isNaN(Number(entry.score))) {
      const ratio = Number(entry.score) / Math.max(1, Number(at.maxScore));
      weightedTotal += ratio * w;
      enteredCount += 1;
    }
  });

  const normalizedPct =
    totalWeightsUsed > 0 ? roundOne((weightedTotal / totalWeightsUsed) * 100) : 0;
  const rating = getRatingForPercentage(normalizedPct);

  return {
    weightedTotal: roundOne(weightedTotal),
    totalWeightsUsed,
    percentage: normalizedPct,
    rating,
    enteredCount,
  };
}

function computeClassSubjectAverage(classId, subjectId) {
  const students = getStudentsByClass(classId);
  if (!students.length) return 0;
  const sum = students.reduce(
    (acc, stu) => acc + computeStudentSubjectResult(stu.id, subjectId).percentage,
    0
  );
  return roundOne(sum / students.length);
}

function computeStudentOverallAverage(studentId) {
  if (!db.subjects.length) return 0;
  const sum = db.subjects.reduce(
    (acc, sub) => acc + computeStudentSubjectResult(studentId, sub.id).percentage,
    0
  );
  return roundOne(sum / db.subjects.length);
}

function getClassDailyProgress(classId, dateISO) {
  const students = getStudentsByClass(classId);
  const total = students.length;
  let present = 0;
  let absent = 0;
  let late = 0;
  let excused = 0;
  let marked = 0;

  students.forEach((stu) => {
    const rec = db.attendance.find((a) => a.studentId === stu.id && a.date === dateISO);
    if (rec) {
      marked += 1;
      if (rec.status === 'present') present += 1;
      else if (rec.status === 'absent') absent += 1;
      else if (rec.status === 'late') late += 1;
      else if (rec.status === 'excused') excused += 1;
    }
  });

  const attendanceRate = marked > 0 ? roundOne(((present + late) / marked) * 100) : 0;
  return {
    total,
    marked,
    unmarked: total - marked,
    present,
    absent,
    late,
    excused,
    attendanceRate,
    isCompleted: total > 0 && marked === total,
    isDelayed: total > 0 && marked < total,
  };
}

function getSheetApproval(classId, subjectId) {
  return (
    db.sheetApprovals.find((a) => a.classId === classId && a.subjectId === subjectId) || {
      classId,
      subjectId,
      status: 'pending',
      reviewedBy: null,
      reviewedAt: null,
      note: '',
    }
  );
}

/* ==========================================================================
   6. Role-Protected Mutations (With Audit Trail)
   ========================================================================== */
function upsertAttendance(studentId, dateISO, status, reasonOverride) {
  if (uiState.activeRole !== 'teacher') {
    showToast('التعديل متاح للمعلم فقط.', true);
    return;
  }
  const teacher = getActiveUser();
  const stu = db.students.find((s) => s.id === studentId);
  if (!stu) return;

  const existing = db.attendance.find(
    (a) => a.studentId === studentId && a.date === dateISO
  );
  const oldStatusLabel = existing ? STATUS_META[existing.status]?.label || existing.status : 'غير مرصود';
  const newStatusLabel = STATUS_META[status]?.label || status;

  const cleanReason =
    reasonOverride !== undefined
      ? reasonOverride
      : status === 'present' || status === 'late'
        ? ''
        : existing?.absenceReason || '';

  if (existing) {
    const changed = existing.status !== status || existing.absenceReason !== cleanReason;
    if (!changed) return;
    if (existing.status !== status) {
      appendAudit(
        'attendance',
        existing.id,
        `حالة الحضور (${stu.name} - ${dateISO})`,
        oldStatusLabel,
        newStatusLabel
      );
    }
    if (reasonOverride !== undefined && existing.absenceReason !== cleanReason) {
      appendAudit(
        'attendance',
        existing.id,
        `سبب الغياب (${stu.name} - ${dateISO})`,
        existing.absenceReason || '—',
        cleanReason || '—'
      );
    }
    existing.status = status;
    existing.absenceReason = cleanReason;
    existing.teacherId = teacher.id;
  } else {
    const newId = `att_${studentId}_${dateISO}`;
    db.attendance.push({
      id: newId,
      studentId,
      teacherId: teacher.id,
      date: dateISO,
      status,
      absenceReason: cleanReason,
    });
    appendAudit(
      'attendance',
      newId,
      `حالة الحضور (${stu.name} - ${dateISO})`,
      'غير مرصود',
      newStatusLabel
    );
  }

  saveDB();
  showToast(`تم الحفظ التلقائي: ${stu.name} (${newStatusLabel})`);
}

function markAllPresentForClass(classId, dateISO) {
  if (uiState.activeRole !== 'teacher') return;
  const students = getStudentsByClass(classId);
  const teacher = getActiveUser();
  let updatedCount = 0;

  students.forEach((stu) => {
    const existing = db.attendance.find(
      (a) => a.studentId === stu.id && a.date === dateISO
    );
    if (!existing) {
      const newId = `att_${stu.id}_${dateISO}`;
      db.attendance.push({
        id: newId,
        studentId: stu.id,
        teacherId: teacher.id,
        date: dateISO,
        status: 'present',
        absenceReason: '',
      });
      updatedCount += 1;
    }
  });

  if (updatedCount > 0) {
    appendAudit(
      'attendance',
      `${classId}_${dateISO}`,
      `تحضير سريع للفصل (${dateISO})`,
      'غير مرصود',
      `تحديد ${updatedCount} طالب حاضر`
    );
    saveDB();
    showToast(`تم تسجيل ${updatedCount} طالب كحاضر تلقائياً.`);
  } else {
    showToast('جميع طلاب الفصل مرصودون بالفعل لهذا اليوم.');
  }
}

function upsertGrade(studentId, subjectId, typeId, rawValue, shouldCommitAudit = true) {
  if (uiState.activeRole !== 'teacher') {
    showToast('لا يملك هذا الدور صلاحية تعديل الدرجات.', true);
    return { valid: false };
  }
  const at = db.assessmentTypes.find((t) => t.id === typeId);
  const sub = db.subjects.find((s) => s.id === subjectId);
  const stu = db.students.find((s) => s.id === studentId);
  if (!at || !sub || !stu) return { valid: false };

  const trimmed = String(rawValue).trim();
  if (trimmed === '') return { valid: false, empty: true };
  const num = Number(trimmed);
  if (Number.isNaN(num) || num < 0 || num > Number(at.maxScore)) {
    return { valid: false, message: `القيمة يجب أن تكون بين 0 و ${at.maxScore}` };
  }

  const teacher = getActiveUser();
  const existing = getGradeEntry(studentId, subjectId, typeId);

  if (existing) {
    if (Number(existing.score) !== num) {
      if (shouldCommitAudit) {
        appendAudit(
          'grades',
          existing.id,
          `${sub.name} · ${at.name} (${stu.name})`,
          existing.score,
          num
        );
      }
      existing.score = num;
      existing.date = getTodayISO();
      existing.teacherId = teacher.id;
      saveDB();
    }
  } else {
    const newId = `grd_${studentId}_${subjectId}_${typeId}`;
    db.grades.push({
      id: newId,
      studentId,
      typeId,
      subjectId,
      teacherId: teacher.id,
      score: num,
      date: getTodayISO(),
      notes: '',
    });
    if (shouldCommitAudit) {
      appendAudit(
        'grades',
        newId,
        `${sub.name} · ${at.name} (${stu.name})`,
        '—',
        num
      );
    }
    saveDB();
  }

  return { valid: true, score: num };
}

/* ==========================================================================
   7. Navigation & Role Configuration
   ========================================================================== */
const ROLE_TABS = {
  teacher: [
    { id: 'attendance', label: 'الرصد اليومي' },
    { id: 'grades', label: 'رصد الدرجات' },
    { id: 'reports', label: 'التقارير والطباعة' },
  ],
  admin: [
    { id: 'roster', label: 'الفصول والطلاب' },
    { id: 'users', label: 'المستخدمون' },
    { id: 'weights', label: 'الأوزان والتقديرات' },
    { id: 'audit', label: 'سجل العمليات والنسخ' },
  ],
  vice_principal: [
    { id: 'oversight', label: 'متابعة الحضور والغياب' },
    { id: 'approvals', label: 'مراجعة الدرجات والأوزان' },
  ],
  principal: [
    { id: 'dashboard', label: 'المؤشرات الاستراتيجية' },
    { id: 'executive_report', label: 'التقارير الرسمية' },
  ],
  parent: [{ id: 'portal', label: 'متابعة الطالب' }],
};

function switchRole(role) {
  uiState.activeRole = role;
  const tabs = ROLE_TABS[role] || [];
  uiState.activeTab = tabs[0] ? tabs[0].id : '';
  if (role === 'teacher') {
    const teacher = getActiveUser();
    if (teacher && teacher.assignedClassIds?.length) {
      if (!teacher.assignedClassIds.includes(uiState.selectedClassId)) {
        uiState.selectedClassId = teacher.assignedClassIds[0];
      }
      if (teacher.subjectId) {
        uiState.selectedSubjectId = teacher.subjectId;
      }
    }
  }
  renderApp();
}

/* ==========================================================================
   8. Shell Renderers (Topbar, Role Switcher, Drawer, Context)
   ========================================================================== */
function renderNavigation() {
  const tabs = ROLE_TABS[uiState.activeRole] || [];
  const topNav = document.getElementById('topbar-nav');
  const drawerNav = document.getElementById('drawer-nav');

  if (topNav) {
    topNav.innerHTML = tabs
      .map(
        (t) => `<button type="button" class="nav-link ${uiState.activeTab === t.id ? 'is-active' : ''}" data-action="switch-tab" data-tab="${t.id}">${escapeHTML(t.label)}</button>`
      )
      .join('');
  }

  if (drawerNav) {
    drawerNav.innerHTML = tabs
      .map(
        (t) => `<button type="button" class="drawer-link ${uiState.activeTab === t.id ? 'is-active' : ''}" data-action="switch-tab-drawer" data-tab="${t.id}">${escapeHTML(t.label)}</button>`
      )
      .join('');
  }
}

function renderRoleSwitcher() {
  const container = document.getElementById('role-switcher');
  const contextEl = document.getElementById('active-user-context');
  if (container) {
    const roles = ['teacher', 'admin', 'vice_principal', 'principal', 'parent'];
    container.innerHTML = roles
      .map(
        (r) => `<button type="button" role="tab" aria-selected="${uiState.activeRole === r}" class="segment-btn ${uiState.activeRole === r ? 'is-active' : ''}" data-action="switch-role" data-role="${r}">${ROLE_LABELS[r]}</button>`
      )
      .join('');
  }

  if (contextEl) {
    const actor = getActiveUser();
    if (uiState.activeRole === 'teacher') {
      const teachers = db.users.filter((u) => u.role === 'teacher' && u.active);
      const subName = db.subjects.find((s) => s.id === actor?.subjectId)?.name || '—';
      contextEl.innerHTML = `
        <label for="teacher-account-select" class="field-label" style="margin:0;">المعلم النشط:</label>
        <select id="teacher-account-select" class="select-control" style="min-height:36px; width:auto; padding:4px 10px;" data-action="change-teacher">
          ${teachers
            .map((t) => {
              const sName = db.subjects.find((s) => s.id === t.subjectId)?.name || '';
              return `<option value="${t.id}" ${t.id === actor.id ? 'selected' : ''}>${escapeHTML(t.name)} (${escapeHTML(sName)})</option>`;
            })
            .join('')}
        </select>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>المادة: <strong class="context-strong">${escapeHTML(subName)}</strong></span>
      `;
    } else if (uiState.activeRole === 'parent') {
      contextEl.innerHTML = uiState.parentSession.authenticated
        ? `<span class="context-strong">${escapeHTML(actor.name)}</span> <span class="meta-sep">·</span> <button type="button" class="btn btn-ghost btn-sm" data-action="parent-logout">تسجيل خروج</button>`
        : `<span>دخول ولي الأمر برقم الجلوس وكود الدخول</span>`;
    } else {
      contextEl.innerHTML = `
        <span class="context-strong">${escapeHTML(actor?.name || '—')}</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>${ROLE_LABELS[uiState.activeRole]}</span>
      `;
    }
  }

  const footerMeta = document.getElementById('footer-school-meta');
  if (footerMeta) {
    footerMeta.innerHTML = `${escapeHTML(db.config.schoolName)} <span class="meta-sep">·</span> ${escapeHTML(db.config.termName)} (${escapeHTML(db.config.academicYear)})`;
  }
}

/* ==========================================================================
   9. Teacher Views (Attendance, Grades, Printable Reports)
   ========================================================================== */
function renderTeacherView() {
  const teacher = getActiveUser();
  const assignedClasses = db.classes.filter((c) =>
    teacher.assignedClassIds.includes(c.id)
  );
  if (!assignedClasses.length) {
    return `<div class="surface-panel"><div class="empty-state"><p>لا توجد فصول مسندة لهذا المعلم حالياً. تواصل مع مسؤول النظام.</p></div></div>`;
  }
  if (!assignedClasses.some((c) => c.id === uiState.selectedClassId)) {
    uiState.selectedClassId = assignedClasses[0].id;
  }

  if (uiState.activeTab === 'attendance') {
    return renderTeacherAttendance(teacher, assignedClasses);
  }
  if (uiState.activeTab === 'grades') {
    return renderTeacherGrades(teacher, assignedClasses);
  }
  return renderTeacherReports(teacher, assignedClasses);
}

function renderTeacherAttendance(teacher, assignedClasses) {
  const cls = db.classes.find((c) => c.id === uiState.selectedClassId) || assignedClasses[0];
  const dateISO = uiState.selectedDate || getTodayISO();
  const isToday = dateISO === getTodayISO();
  const students = getStudentsByClass(cls.id);
  const progress = getClassDailyProgress(cls.id, dateISO);

  const chronicCount = students.filter((s) => getStudentAttendanceSummary(s.id).isChronic).length;

  const filteredStudents = students.filter((stu) => {
    const q = uiState.searchQuery.trim();
    if (q && !stu.name.includes(q) && !stu.seatNumber.includes(q)) return false;
    const rec = db.attendance.find((a) => a.studentId === stu.id && a.date === dateISO);
    const f = uiState.attendanceFilter;
    if (f === 'all') return true;
    if (f === 'unmarked') return !rec;
    if (f === 'chronic') return getStudentAttendanceSummary(stu.id).isChronic;
    return rec && rec.status === f;
  });

  return `
    <div class="page-header">
      <div class="page-title-block">
        <h1 class="page-title">شاشة الرصد اليومي للحضور والغياب</h1>
        <p class="page-subtitle">
          ${escapeHTML(cls.gradeLevel)} <span class="meta-sep">·</span> ${escapeHTML(cls.section)}
          <span class="meta-sep">·</span> ${formatArabicDate(dateISO)}
          ${isToday ? '<span class="meta-sep">·</span> التعديل متاح طوال اليوم مع التوثيق التلقائي' : ''}
        </p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-primary" data-action="mark-all-present" data-class-id="${cls.id}">
          ${ICONS.check}
          <span>تحديد غير المرصود حاضر</span>
        </button>
        <button type="button" class="btn btn-secondary" data-action="print-absence-quick">
          ${ICONS.printer}
          <span>طباعة تقرير الغياب</span>
        </button>
      </div>
    </div>

    ${
      chronicCount > 0
        ? `<div class="notice-banner" role="alert">
            <div class="notice-main">
              ${ICONS.alert}
              <span>تنبيه: يوجد <span class="num-inline">${chronicCount}</span> طلاب في هذا الفصل تجاوزوا حد الغياب المسموح (${db.config.absenceThresholdPct}% من أيام الفصل).</span>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-action="filter-chronic-only">عرض المتجاوزين فقط</button>
          </div>`
        : ''
    }

    <div class="kpi-grid">
      <div class="kpi-cell">
        <span class="kpi-label">إجمالي الفصل</span>
        <span class="kpi-value tabular-nums">${progress.total}</span>
        <span class="kpi-note">مرصود: ${progress.marked} · متبقي: ${progress.unmarked}</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">حاضر</span>
        <span class="kpi-value is-accent tabular-nums">${progress.present}</span>
        <span class="kpi-note">نسبة الحضور: ${progress.attendanceRate}%</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">غائب بدون عذر</span>
        <span class="kpi-value ${progress.absent > 0 ? 'is-danger' : ''} tabular-nums">${progress.absent}</span>
        <span class="kpi-note">متجاوزو 15%: ${chronicCount}</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">متأخر / بعذر</span>
        <span class="kpi-value tabular-nums">${progress.late + progress.excused}</span>
        <span class="kpi-note">متأخر: ${progress.late} · بعذر: ${progress.excused}</span>
      </div>
    </div>

    <section class="surface-panel">
      <div class="controls-grid">
        <div class="field-group">
          <label class="field-label" for="att-class-select">الفصل</label>
          <select id="att-class-select" class="select-control" data-action="change-class">
            ${assignedClasses
              .map(
                (c) => `<option value="${c.id}" ${c.id === cls.id ? 'selected' : ''}>${escapeHTML(c.gradeLevel)} — ${escapeHTML(c.section)}</option>`
              )
              .join('')}
          </select>
        </div>
        <div class="field-group">
          <label class="field-label" for="att-date-input">تاريخ الرصد</label>
          <input id="att-date-input" type="date" class="input-control tabular-nums" value="${escapeHTML(dateISO)}" max="${getTodayISO()}" data-action="change-date" />
        </div>
        <div class="field-group">
          <label class="field-label" for="att-filter-select">تصفية القائمة</label>
          <select id="att-filter-select" class="select-control" data-action="change-att-filter">
            <option value="all" ${uiState.attendanceFilter === 'all' ? 'selected' : ''}>الكل (${students.length})</option>
            <option value="unmarked" ${uiState.attendanceFilter === 'unmarked' ? 'selected' : ''}>غير مرصود (${progress.unmarked})</option>
            <option value="present" ${uiState.attendanceFilter === 'present' ? 'selected' : ''}>حاضر (${progress.present})</option>
            <option value="absent" ${uiState.attendanceFilter === 'absent' ? 'selected' : ''}>غائب (${progress.absent})</option>
            <option value="late" ${uiState.attendanceFilter === 'late' ? 'selected' : ''}>متأخر (${progress.late})</option>
            <option value="excused" ${uiState.attendanceFilter === 'excused' ? 'selected' : ''}>بعذر (${progress.excused})</option>
            <option value="chronic" ${uiState.attendanceFilter === 'chronic' ? 'selected' : ''}>تجاوز 15% غياب (${chronicCount})</option>
          </select>
        </div>
        <div class="field-group">
          <label class="field-label" for="att-search-input">بحث بالاسم أو رقم الجلوس</label>
          <input id="att-search-input" type="search" class="input-control" placeholder="اكتب اسم الطالب أو رقم الجلوس..." value="${escapeHTML(uiState.searchQuery)}" data-action="search-students" />
        </div>
      </div>

      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th class="col-num">رقم الجلوس</th>
              <th>اسم الطالب ونسبة الغياب</th>
              <th>حالة الحضور (بلمسة واحدة)</th>
              <th>سبب الغياب / العذر</th>
            </tr>
          </thead>
          <tbody>
            ${
              filteredStudents.length
                ? filteredStudents
                    .map((stu) => {
                      const rec = db.attendance.find(
                        (a) => a.studentId === stu.id && a.date === dateISO
                      );
                      const sum = getStudentAttendanceSummary(stu.id);
                      const curStatus = rec ? rec.status : '';
                      const allowReason = curStatus === 'absent' || curStatus === 'excused';
                      return `
                        <tr class="${sum.isChronic ? 'is-chronic-row' : ''}">
                          <td class="col-num tabular-nums"><strong>${escapeHTML(stu.seatNumber)}</strong></td>
                          <td class="student-name-cell">
                            <div>${escapeHTML(stu.name)}</div>
                            <div class="student-sub-meta">
                              <span>غياب الفصل: <strong class="tabular-nums">${sum.absent}</strong> يوم (<span class="tabular-nums">${sum.absenceRate}%</span>)</span>
                              ${
                                sum.isChronic
                                  ? `<span class="meta-sep">·</span><span class="chronic-flag-text">تجاوز حد الغياب (${db.config.absenceThresholdPct}%)</span>`
                                  : ''
                              }
                            </div>
                          </td>
                          <td>
                            <div class="att-toggle-group" role="group" aria-label="حالة حضور ${escapeHTML(stu.name)}">
                              ${['present', 'absent', 'late', 'excused']
                                .map((st) => {
                                  const meta = STATUS_META[st];
                                  const selected = curStatus === st;
                                  return `<button type="button" class="att-btn is-${st} ${selected ? 'is-selected' : ''}" aria-pressed="${selected}" data-action="set-attendance" data-student-id="${stu.id}" data-status="${st}">${meta.icon}<span>${meta.label}</span></button>`;
                                })
                                .join('')}
                            </div>
                          </td>
                          <td>
                            <input
                              type="text"
                              class="reason-input"
                              placeholder="${allowReason ? 'اكتب سبب الغياب أو العذر...' : 'متاح عند اختيار غائب أو بعذر'}"
                              value="${escapeHTML(rec?.absenceReason || '')}"
                              ${allowReason ? '' : 'disabled'}
                              data-action="update-absence-reason"
                              data-student-id="${stu.id}"
                            />
                          </td>
                        </tr>
                      `;
                    })
                    .join('')
                : `<tr><td colspan="4"><div class="empty-state"><p>لا يوجد طلاب مطابقون لمعايير البحث أو التصفية الحالية.</p></div></td></tr>`
            }
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderTeacherGrades(teacher, assignedClasses) {
  const cls = db.classes.find((c) => c.id === uiState.selectedClassId) || assignedClasses[0];
  const subjectId = teacher.subjectId || uiState.selectedSubjectId;
  const subject = db.subjects.find((s) => s.id === subjectId) || db.subjects[0];
  const students = getStudentsByClass(cls.id);
  const approval = getSheetApproval(cls.id, subject.id);
  const weightSum = getSubjectWeightTotal(subject.id);

  const filtered = students.filter((stu) => {
    const q = uiState.searchQuery.trim();
    return !q || stu.name.includes(q) || stu.seatNumber.includes(q);
  });

  const classAvg = computeClassSubjectAverage(cls.id, subject.id);

  return `
    <div class="page-header">
      <div class="page-title-block">
        <h1 class="page-title">شاشة رصد الدرجات والحساب الفوري</h1>
        <p class="page-subtitle">
          ${escapeHTML(subject.name)} <span class="meta-sep">·</span> ${escapeHTML(cls.gradeLevel)} — ${escapeHTML(cls.section)}
          <span class="meta-sep">·</span> مجموع الأوزان: <strong class="tabular-nums">${weightSum}%</strong>
          <span class="meta-sep">·</span> متوسط الفصل: <strong class="tabular-nums">${classAvg}%</strong>
        </p>
      </div>
      <div class="page-actions">
        <span class="status-tag ${approval.status === 'approved' ? 'present' : 'neutral'}">
          ${approval.status === 'approved' ? ICONS.check : ICONS.clock}
          <span>${approval.status === 'approved' ? 'كشف معتمد من الوكيل' : 'قيد المراجعة'}</span>
        </span>
        <button type="button" class="btn btn-primary" data-action="go-grade-report">
          ${ICONS.printer}
          <span>معاينة وطباعة كشف الدرجات</span>
        </button>
      </div>
    </div>

    <section class="surface-panel">
      <div class="controls-grid">
        <div class="field-group">
          <label class="field-label" for="grd-class-select">الفصل المسند</label>
          <select id="grd-class-select" class="select-control" data-action="change-class">
            ${assignedClasses
              .map(
                (c) => `<option value="${c.id}" ${c.id === cls.id ? 'selected' : ''}>${escapeHTML(c.gradeLevel)} — ${escapeHTML(c.section)}</option>`
              )
              .join('')}
          </select>
        </div>
        <div class="field-group">
          <label class="field-label">المادة الدراسية</label>
          <input type="text" class="input-control" value="${escapeHTML(subject.name)}" readonly />
        </div>
        <div class="field-group">
          <label class="field-label" for="grd-search-input">بحث عن طالب</label>
          <input id="grd-search-input" type="search" class="input-control" placeholder="الاسم أو رقم الجلوس..." value="${escapeHTML(uiState.searchQuery)}" data-action="search-students" />
        </div>
      </div>

      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th class="col-num">رقم الجلوس</th>
              <th>اسم الطالب</th>
              ${db.assessmentTypes
                .map((at) => {
                  const w = getSubjectWeight(subject.id, at.id);
                  return `<th class="col-num">${escapeHTML(at.name)}<br><span class="grade-max-hint">من ${at.maxScore} · وزن ${w}%</span></th>`;
                })
                .join('')}
              <th class="col-num">المجموع الموزون</th>
              <th class="col-num">التقدير</th>
            </tr>
          </thead>
          <tbody>
            ${filtered
              .map((stu) => {
                const res = computeStudentSubjectResult(stu.id, subject.id);
                const rClass = getRatingTagClass(res.rating);
                return `
                  <tr data-student-row="${stu.id}">
                    <td class="col-num tabular-nums"><strong>${escapeHTML(stu.seatNumber)}</strong></td>
                    <td class="student-name-cell">${escapeHTML(stu.name)}</td>
                    ${db.assessmentTypes
                      .map((at) => {
                        const entry = getGradeEntry(stu.id, subject.id, at.id);
                        const val = entry ? entry.score : '';
                        return `
                          <td class="col-num">
                            <div class="grade-input-wrap">
                              <input
                                type="number"
                                min="0"
                                max="${at.maxScore}"
                                step="1"
                                class="grade-input"
                                value="${val}"
                                aria-label="${escapeHTML(at.name)} للطالب ${escapeHTML(stu.name)}"
                                data-action="grade-input"
                                data-student-id="${stu.id}"
                                data-subject-id="${subject.id}"
                                data-type-id="${at.id}"
                                data-max="${at.maxScore}"
                              />
                            </div>
                          </td>
                        `;
                      })
                      .join('')}
                    <td class="col-num tabular-nums" data-live-total="${stu.id}">
                      <strong>${res.weightedTotal}</strong> / ${res.totalWeightsUsed}
                      <div class="grade-max-hint">${res.percentage}%</div>
                    </td>
                    <td class="col-num" data-live-rating="${stu.id}">
                      <span class="status-tag ${rClass}">${escapeHTML(res.rating)}</span>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderTeacherReports(teacher, assignedClasses) {
  const cls = db.classes.find((c) => c.id === uiState.selectedClassId) || assignedClasses[0];
  const subject = db.subjects.find((s) => s.id === teacher.subjectId) || db.subjects[0];
  const students = getStudentsByClass(cls.id);
  const approval = getSheetApproval(cls.id, subject.id);

  const isGradesReport = uiState.reportType !== 'absence';

  return `
    <div class="page-header no-print">
      <div class="page-title-block">
        <h1 class="page-title">التقارير الرسمية والطباعة</h1>
        <p class="page-subtitle">تجهيز وطباعة كشف الدرجات أو تقرير الغياب بمقاس A4</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-primary" data-action="trigger-print">
          ${ICONS.printer}
          <span>طباعة الكشف / تصدير تقرير</span>
        </button>
      </div>
    </div>

    <section class="surface-panel">
      <div class="controls-grid no-print">
        <div class="field-group">
          <label class="field-label" for="rep-type-select">نوع التقرير</label>
          <select id="rep-type-select" class="select-control" data-action="change-report-type">
            <option value="grades" ${isGradesReport ? 'selected' : ''}>كشف الدرجات النهائي (${escapeHTML(subject.name)})</option>
            <option value="absence" ${!isGradesReport ? 'selected' : ''}>تقرير الحضور والغياب التراكمي</option>
          </select>
        </div>
        <div class="field-group">
          <label class="field-label" for="rep-class-select">الفصل</label>
          <select id="rep-class-select" class="select-control" data-action="change-class">
            ${assignedClasses
              .map(
                (c) => `<option value="${c.id}" ${c.id === cls.id ? 'selected' : ''}>${escapeHTML(c.gradeLevel)} — ${escapeHTML(c.section)}</option>`
              )
              .join('')}
          </select>
        </div>
      </div>

      <!-- Official A4 Print Header -->
      <div class="print-only print-letterhead">
        <div>
          <div class="print-letterhead-title">${escapeHTML(db.config.schoolName)}</div>
          <div class="print-letterhead-meta">
            ${escapeHTML(db.config.termName)} · العام الدراسي ${escapeHTML(db.config.academicYear)}
          </div>
        </div>
        <div style="text-align: left;">
          <div class="print-letterhead-title">${isGradesReport ? `كشف درجات مادة ${escapeHTML(subject.name)}` : 'تقرير الغياب والإنذارات'}</div>
          <div class="print-letterhead-meta">
            ${escapeHTML(cls.gradeLevel)} (${escapeHTML(cls.section)}) · تاريخ الطباعة: ${formatArabicDate(getTodayISO())}
          </div>
        </div>
      </div>

      ${
        isGradesReport
          ? `
            <div class="surface-header no-print">
              <h2 class="surface-title">كشف درجات ${escapeHTML(subject.name)} — ${escapeHTML(cls.section)}</h2>
              <span class="status-tag ${approval.status === 'approved' ? 'present' : 'neutral'}">
                ${approval.status === 'approved' ? 'معتمد من الوكيل' : 'قيد المراجعة'}
              </span>
            </div>
            <div class="table-scroll">
              <table class="data-table">
                <thead>
                  <tr>
                    <th class="col-num">م</th>
                    <th class="col-num">رقم الجلوس</th>
                    <th>اسم الطالب</th>
                    ${db.assessmentTypes
                      .map((at) => `<th class="col-num">${escapeHTML(at.name)} (${at.maxScore})</th>`)
                      .join('')}
                    <th class="col-num">المجموع (%)</th>
                    <th class="col-num">التقدير</th>
                  </tr>
                </thead>
                <tbody>
                  ${students
                    .map((stu, idx) => {
                      const res = computeStudentSubjectResult(stu.id, subject.id);
                      return `
                        <tr>
                          <td class="col-num tabular-nums">${idx + 1}</td>
                          <td class="col-num tabular-nums">${escapeHTML(stu.seatNumber)}</td>
                          <td class="student-name-cell">${escapeHTML(stu.name)}</td>
                          ${db.assessmentTypes
                            .map((at) => {
                              const entry = getGradeEntry(stu.id, subject.id, at.id);
                              return `<td class="col-num tabular-nums">${entry ? entry.score : '—'}</td>`;
                            })
                            .join('')}
                          <td class="col-num tabular-nums"><strong>${res.percentage}%</strong></td>
                          <td class="col-num"><span class="status-tag ${getRatingTagClass(res.rating)}">${escapeHTML(res.rating)}</span></td>
                        </tr>
                      `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          `
          : `
            <div class="surface-header no-print">
              <h2 class="surface-title">تقرير الغياب التراكمي — ${escapeHTML(cls.section)}</h2>
              <span class="kpi-note">حد الإنذار: أكثر من ${db.config.absenceThresholdPct}% من ${db.config.termDays} يوم دراسي</span>
            </div>
            <div class="table-scroll">
              <table class="data-table">
                <thead>
                  <tr>
                    <th class="col-num">رقم الجلوس</th>
                    <th>اسم الطالب</th>
                    <th class="col-num">أيام الحضور</th>
                    <th class="col-num">غياب بدون عذر</th>
                    <th class="col-num">تأخير</th>
                    <th class="col-num">غياب بعذر</th>
                    <th class="col-num">نسبة الغياب</th>
                    <th>حالة الإنذار</th>
                  </tr>
                </thead>
                <tbody>
                  ${students
                    .map((stu) => {
                      const sum = getStudentAttendanceSummary(stu.id);
                      return `
                        <tr class="${sum.isChronic ? 'is-chronic-row' : ''}">
                          <td class="col-num tabular-nums">${escapeHTML(stu.seatNumber)}</td>
                          <td class="student-name-cell">${escapeHTML(stu.name)}</td>
                          <td class="col-num tabular-nums">${sum.present}</td>
                          <td class="col-num tabular-nums"><strong>${sum.absent}</strong></td>
                          <td class="col-num tabular-nums">${sum.late}</td>
                          <td class="col-num tabular-nums">${sum.excused}</td>
                          <td class="col-num tabular-nums"><strong>${sum.absenceRate}%</strong></td>
                          <td>
                            ${
                              sum.isChronic
                                ? `<span class="status-tag absent">${ICONS.alert}<span>تجاوز 15% غياب</span></span>`
                                : `<span class="status-tag present">${ICONS.check}<span>منتظم</span></span>`
                            }
                          </td>
                        </tr>
                      `;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          `
      }

      <!-- Official Signatures for Print -->
      <div class="print-only print-signatures">
        <div class="signature-box">
          <span>معلم المادة</span>
          <div class="signature-line">${escapeHTML(teacher.name)}</div>
        </div>
        <div class="signature-box">
          <span>وكيل المدرسة</span>
          <div class="signature-line">أ. منى عبد الرحمن</div>
        </div>
        <div class="signature-box">
          <span>مدير المدرسة</span>
          <div class="signature-line">د. طارق عبد العزيز</div>
        </div>
      </div>
    </section>
  `;
}

/* ==========================================================================
   10. System Admin Views (Roster, Users, Weights/Scale, Audit & Backup)
   ========================================================================== */
function renderAdminView() {
  if (uiState.activeTab === 'users') return renderAdminUsers();
  if (uiState.activeTab === 'weights') return renderAdminWeightsAndScale();
  if (uiState.activeTab === 'audit') return renderAdminAuditAndBackup();
  return renderAdminRoster();
}

function renderAdminRoster() {
  const cls = db.classes.find((c) => c.id === uiState.selectedClassId) || db.classes[0];
  const students = getStudentsByClass(cls.id);

  return `
    <div class="page-header">
      <div class="page-title-block">
        <h1 class="page-title">إدارة الفصول والطلاب وأكواد أولياء الأمور</h1>
        <p class="page-subtitle">مسؤول النظام يدير القوائم وأرقام الجلوس وأكواد الدخول دون صلاحية لتعديل الدرجات</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-secondary" data-action="open-add-class-modal">
          ${ICONS.plus}
          <span>إضافة فصل</span>
        </button>
        <button type="button" class="btn btn-primary" data-action="open-add-student-modal">
          ${ICONS.plus}
          <span>إضافة طالب وتوليد كود</span>
        </button>
      </div>
    </div>

    <div class="notice-banner is-info">
      <div class="notice-main">
        ${ICONS.fileText}
        <span>قيد أمني: صلاحية مسؤول النظام مقتصرة على إدارة الفصول والأوزان والمستخدمين؛ لا يمكن تعديل درجات الطلاب من هذا الحساب.</span>
      </div>
    </div>

    <section class="surface-panel">
      <div class="controls-grid">
        <div class="field-group">
          <label class="field-label" for="adm-class-select">الفصل الدراسي</label>
          <select id="adm-class-select" class="select-control" data-action="change-class">
            ${db.classes
              .map((c) => {
                const count = getStudentsByClass(c.id).length;
                return `<option value="${c.id}" ${c.id === cls.id ? 'selected' : ''}>${escapeHTML(c.gradeLevel)} — ${escapeHTML(c.section)} (${count} طالب)</option>`;
              })
              .join('')}
          </select>
        </div>
        <div class="field-group">
          <label class="field-label" for="adm-search-stu">بحث</label>
          <input id="adm-search-stu" type="search" class="input-control" placeholder="اسم الطالب أو رقم الجلوس..." value="${escapeHTML(uiState.searchQuery)}" data-action="search-students" />
        </div>
      </div>

      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th class="col-num">رقم الجلوس</th>
              <th>اسم الطالب</th>
              <th>تاريخ الميلاد</th>
              <th>كود ولي الأمر</th>
              <th>هاتف ولي الأمر</th>
              <th>الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            ${students
              .filter(
                (s) =>
                  !uiState.searchQuery.trim() ||
                  s.name.includes(uiState.searchQuery.trim()) ||
                  s.seatNumber.includes(uiState.searchQuery.trim())
              )
              .map((stu) => {
                const link = db.parentStudents.find((ps) => ps.studentId === stu.id);
                const parent = link ? db.parents.find((p) => p.id === link.parentId) : null;
                return `
                  <tr>
                    <td class="col-num tabular-nums"><strong>${escapeHTML(stu.seatNumber)}</strong></td>
                    <td class="student-name-cell">${escapeHTML(stu.name)}</td>
                    <td class="tabular-nums">${escapeHTML(stu.birthDate || '—')}</td>
                    <td class="tabular-nums"><strong>${escapeHTML(parent?.accessCode || 'غير مولد')}</strong></td>
                    <td class="tabular-nums">${escapeHTML(parent?.phone || '—')}</td>
                    <td>
                      <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button type="button" class="btn btn-secondary btn-sm" data-action="regen-parent-code" data-student-id="${stu.id}">تحديث الكود</button>
                        <button type="button" class="btn btn-ghost btn-sm" data-action="open-edit-student-modal" data-student-id="${stu.id}">تعديل</button>
                      </div>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderAdminUsers() {
  return `
    <div class="page-header">
      <div class="page-title-block">
        <h1 class="page-title">إدارة حسابات المستخدمين والصلاحيات</h1>
        <p class="page-subtitle">المعلمون وإدارة المدرسة ومهام الفصول والمواد</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-primary" data-action="open-add-user-modal">
          ${ICONS.plus}
          <span>إضافة مستخدم</span>
        </button>
      </div>
    </div>

    <section class="surface-panel">
      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th>الاسم</th>
              <th>اسم الدخول</th>
              <th>الدور</th>
              <th>المادة المسندة</th>
              <th>الفصول</th>
              <th>الحالة</th>
              <th>إجراء</th>
            </tr>
          </thead>
          <tbody>
            ${db.users
              .map((u) => {
                const subName = u.subjectId
                  ? db.subjects.find((s) => s.id === u.subjectId)?.name || '—'
                  : 'إداري';
                const clsLabels = (u.assignedClassIds || [])
                  .map((cid) => db.classes.find((c) => c.id === cid)?.section)
                  .filter(Boolean)
                  .join('، ');
                return `
                  <tr>
                    <td class="student-name-cell">${escapeHTML(u.name)}</td>
                    <td class="tabular-nums">${escapeHTML(u.username)}</td>
                    <td>${ROLE_LABELS[u.role] || u.role}</td>
                    <td>${escapeHTML(subName)}</td>
                    <td>${escapeHTML(clsLabels || 'كافة الفصول')}</td>
                    <td>
                      <span class="status-tag ${u.active ? 'present' : 'absent'}">
                        ${u.active ? ICONS.check : ICONS.x}
                        <span>${u.active ? 'نشط' : 'موقوف'}</span>
                      </span>
                    </td>
                    <td>
                      <button type="button" class="btn btn-secondary btn-sm" data-action="toggle-user-active" data-user-id="${u.id}">
                        ${u.active ? 'تعطيل' : 'تفعيل'}
                      </button>
                    </td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderAdminWeightsAndScale() {
  const subjectId = uiState.selectedSubjectId || db.subjects[0].id;
  const totalWeight = getSubjectWeightTotal(subjectId);

  return `
    <div class="page-header">
      <div class="page-title-block">
        <h1 class="page-title">تكوين الأوزان النسبية وسلم التقديرات</h1>
        <p class="page-subtitle">أي تعديل في الأوزان أو حدود التقديرات ينعكس فورياً على كافة حسابات النظام</p>
      </div>
    </div>

    <div class="two-col-grid">
      <section class="surface-panel">
        <div class="surface-header">
          <h2 class="surface-title">أوزان التقييمات لكل مادة</h2>
          <span class="status-tag ${totalWeight === 100 ? 'present' : 'absent'}">
            المجموع: <span class="tabular-nums">${totalWeight}%</span>
          </span>
        </div>

        <div class="field-group">
          <label class="field-label" for="adm-weight-sub">اختر المادة</label>
          <select id="adm-weight-sub" class="select-control" data-action="change-subject">
            ${db.subjects
              .map(
                (s) => `<option value="${s.id}" ${s.id === subjectId ? 'selected' : ''}>${escapeHTML(s.name)}</option>`
              )
              .join('')}
          </select>
        </div>

        <form data-action="save-weights-form" data-subject-id="${subjectId}">
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>نوع التقييم</th>
                  <th class="col-num">الدرجة العظمى</th>
                  <th class="col-num">الوزن النسبي (%)</th>
                </tr>
              </thead>
              <tbody>
                ${db.assessmentTypes
                  .map((at) => {
                    const w = getSubjectWeight(subjectId, at.id);
                    return `
                      <tr>
                        <td><strong>${escapeHTML(at.name)}</strong> <span class="grade-max-hint">(${escapeHTML(at.period)})</span></td>
                        <td class="col-num">
                          <input type="number" min="1" max="100" class="grade-input" name="max_${at.id}" value="${at.maxScore}" required />
                        </td>
                        <td class="col-num">
                          <input type="number" min="0" max="100" class="grade-input" name="weight_${at.id}" value="${w}" required />
                        </td>
                      </tr>
                    `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
          <div style="margin-top:14px; display:flex; justify-content:flex-end;">
            <button type="submit" class="btn btn-primary">حفظ الأوزان والدرجات العظمى</button>
          </div>
        </form>
      </section>

      <section class="surface-panel">
        <div class="surface-header">
          <h2 class="surface-title">سلم التقديرات وإعدادات الفصل</h2>
        </div>

        <form data-action="save-scale-config-form">
          <div class="controls-grid" style="margin-bottom:14px;">
            <div class="field-group">
              <label class="field-label" for="cfg-school-name">اسم المدرسة</label>
              <input id="cfg-school-name" name="schoolName" type="text" class="input-control" value="${escapeHTML(db.config.schoolName)}" required />
            </div>
            <div class="field-group">
              <label class="field-label" for="cfg-term-days">أيام الفصل الدراسي</label>
              <input id="cfg-term-days" name="termDays" type="number" min="10" max="200" class="input-control tabular-nums" value="${db.config.termDays}" required />
            </div>
            <div class="field-group">
              <label class="field-label" for="cfg-abs-limit">نسبة إنذار الغياب (%)</label>
              <input id="cfg-abs-limit" name="absenceThresholdPct" type="number" min="5" max="50" class="input-control tabular-nums" value="${db.config.absenceThresholdPct}" required />
            </div>
          </div>

          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>التقدير اللفظي</th>
                  <th class="col-num">الحد الأدنى (%)</th>
                </tr>
              </thead>
              <tbody>
                ${db.gradeScale
                  .map(
                    (gs) => `
                    <tr>
                      <td>
                        <input type="text" class="input-control" name="label_${gs.id}" value="${escapeHTML(gs.label)}" required />
                      </td>
                      <td class="col-num">
                        <input type="number" min="0" max="100" class="grade-input" name="min_${gs.id}" value="${gs.minPercentage}" required />
                      </td>
                    </tr>
                  `
                  )
                  .join('')}
              </tbody>
            </table>
          </div>
          <div style="margin-top:14px; display:flex; justify-content:flex-end;">
            <button type="submit" class="btn btn-primary">حفظ التقديرات والإعدادات</button>
          </div>
        </form>
      </section>
    </div>
  `;
}

function renderAdminAuditAndBackup() {
  const q = uiState.auditSearch.trim();
  const filtered = db.auditLogs.filter((log) => {
    if (uiState.auditFilterTable !== 'all' && log.tableName !== uiState.auditFilterTable) {
      return false;
    }
    if (!q) return true;
    return (
      log.userName.includes(q) ||
      log.fieldName.includes(q) ||
      String(log.oldValue).includes(q) ||
      String(log.newValue).includes(q)
    );
  });

  return `
    <div class="page-header">
      <div class="page-title-block">
        <h1 class="page-title">سجل العمليات (Audit Log) والنسخ الاحتياطي</h1>
        <p class="page-subtitle">سجل غير قابل للحذف يوثق كل تعديل في الحضور أو الدرجات أو الإعدادات</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-secondary" data-action="export-json">
          ${ICONS.download}
          <span>تصدير نسخة JSON</span>
        </button>
        <label class="btn btn-primary" style="cursor:pointer;">
          <span>استرجاع نسخة JSON</span>
          <input type="file" accept=".json,application/json" hidden data-action="import-json" />
        </label>
      </div>
    </div>

    <section class="surface-panel">
      <div class="controls-grid">
        <div class="field-group">
          <label class="field-label" for="aud-table-filter">تصفية حسب السجل</label>
          <select id="aud-table-filter" class="select-control" data-action="filter-audit-table">
            <option value="all" ${uiState.auditFilterTable === 'all' ? 'selected' : ''}>جميع العمليات (${db.auditLogs.length})</option>
            <option value="attendance" ${uiState.auditFilterTable === 'attendance' ? 'selected' : ''}>الحضور والغياب</option>
            <option value="grades" ${uiState.auditFilterTable === 'grades' ? 'selected' : ''}>الدرجات</option>
            <option value="assessmentWeights" ${uiState.auditFilterTable === 'assessmentWeights' ? 'selected' : ''}>أوزان التقييم</option>
            <option value="sheetApprovals" ${uiState.auditFilterTable === 'sheetApprovals' ? 'selected' : ''}>الاعتمادات</option>
            <option value="students" ${uiState.auditFilterTable === 'students' ? 'selected' : ''}>الطلاب</option>
          </select>
        </div>
        <div class="field-group">
          <label class="field-label" for="aud-search-input">بحث في السجل</label>
          <input id="aud-search-input" type="search" class="input-control" placeholder="اسم المستخدم، الطالب، أو القيمة..." value="${escapeHTML(uiState.auditSearch)}" data-action="search-audit" />
        </div>
      </div>

      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th>التوقيت</th>
              <th>المستخدم</th>
              <th>السجل</th>
              <th>البيان المعدل</th>
              <th>القيمة السابقة</th>
              <th>القيمة الجديدة</th>
            </tr>
          </thead>
          <tbody>
            ${
              filtered.length
                ? filtered
                    .slice(0, 100)
                    .map(
                      (log) => `
                      <tr>
                        <td class="tabular-nums">${formatTimestamp(log.timestamp)}</td>
                        <td><strong>${escapeHTML(log.userName)}</strong></td>
                        <td>${escapeHTML(TABLE_ARABIC_NAMES[log.tableName] || log.tableName)}</td>
                        <td>${escapeHTML(log.fieldName)}</td>
                        <td class="tabular-nums">${escapeHTML(log.oldValue)}</td>
                        <td class="tabular-nums"><strong>${escapeHTML(log.newValue)}</strong></td>
                      </tr>
                    `
                    )
                    .join('')
                : `<tr><td colspan="6"><div class="empty-state"><p>لا توجد عمليات مطابقة.</p></div></td></tr>`
            }
          </tbody>
        </table>
      </div>
    </section>
  `;
}

/* ==========================================================================
   11. Vice Principal Views (Tactical Oversight & Approvals)
   ========================================================================== */
function renderVicePrincipalView() {
  if (uiState.activeTab === 'approvals') return renderVPApprovals();
  return renderVPOversight();
}

function renderVPOversight() {
  const today = getTodayISO();
  const classRows = db.classes.map((cls) => {
    const prog = getClassDailyProgress(cls.id, today);
    const sup = db.users.find((u) => u.id === cls.supervisorId);
    return { cls, prog, sup };
  });

  const delayedCount = classRows.filter((r) => r.prog.isDelayed).length;
  const chronicStudents = db.students
    .map((stu) => {
      const enr = getStudentEnrollment(stu.id);
      const cls = enr ? db.classes.find((c) => c.id === enr.classId) : null;
      const sum = getStudentAttendanceSummary(stu.id);
      const link = db.parentStudents.find((ps) => ps.studentId === stu.id);
      const parent = link ? db.parents.find((p) => p.id === link.parentId) : null;
      return { stu, enr, cls, sum, parent };
    })
    .filter((item) => item.sum.isChronic)
    .sort((a, b) => b.sum.absenceRate - a.sum.absenceRate);

  return `
    <div class="page-header">
      <div class="page-title-block">
        <h1 class="page-title">متابعة الرصد اليومي وحالات الغياب المتكرر</h1>
        <p class="page-subtitle">رؤية إشرافية لليوم (${formatArabicDate(today)}) — للقراءة والمتابعة فقط</p>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-cell">
        <span class="kpi-label">إجمالي الفصول</span>
        <span class="kpi-value tabular-nums">${db.classes.length}</span>
        <span class="kpi-note">مكتمل اليوم: ${db.classes.length - delayedCount}</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">فصول متأخرة في الرصد</span>
        <span class="kpi-value ${delayedCount > 0 ? 'is-danger' : 'is-accent'} tabular-nums">${delayedCount}</span>
        <span class="kpi-note">${delayedCount > 0 ? 'يتطلب تنبيه المعلم' : 'جميع الفصول مرصودة'}</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">الطلاب المتجاوزون (${db.config.absenceThresholdPct}%)</span>
        <span class="kpi-value ${chronicStudents.length > 0 ? 'is-danger' : 'is-accent'} tabular-nums">${chronicStudents.length}</span>
        <span class="kpi-note">قائمة الإنذار النشطة</span>
      </div>
    </div>

    <section class="surface-panel">
      <div class="surface-header">
        <h2 class="surface-title">حالة الرصد اليومي للفصول</h2>
      </div>
      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th>الصف والفصل</th>
              <th>رائد الفصل</th>
              <th class="col-num">المرصود / الإجمالي</th>
              <th class="col-num">نسبة الحضور اليوم</th>
              <th>حالة الإدخال</th>
            </tr>
          </thead>
          <tbody>
            ${classRows
              .map(
                ({ cls, prog, sup }) => `
                <tr>
                  <td class="student-name-cell">${escapeHTML(cls.gradeLevel)} — ${escapeHTML(cls.section)}</td>
                  <td>${escapeHTML(sup?.name || '—')}</td>
                  <td class="col-num tabular-nums">${prog.marked} / ${prog.total}</td>
                  <td class="col-num tabular-nums"><strong>${prog.marked ? `${prog.attendanceRate}%` : '—'}</strong></td>
                  <td>
                    ${
                      prog.isCompleted
                        ? `<span class="status-tag present">${ICONS.check}<span>مكتمل الرصد اليوم</span></span>`
                        : `<span class="status-tag absent">${ICONS.clock}<span>تأخر في الرصد اليومي (${prog.unmarked} متبقي)</span></span>`
                    }
                  </td>
                </tr>
              `
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </section>

    <section class="surface-panel">
      <div class="surface-header">
        <h2 class="surface-title">قائمة الإنذار بالغياب المتكرر (&gt; ${db.config.absenceThresholdPct}%)</h2>
      </div>
      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th class="col-num">رقم الجلوس</th>
              <th>اسم الطالب</th>
              <th>الفصل</th>
              <th class="col-num">أيام الغياب</th>
              <th class="col-num">نسبة الغياب</th>
              <th>هاتف ولي الأمر</th>
            </tr>
          </thead>
          <tbody>
            ${
              chronicStudents.length
                ? chronicStudents
                    .map(
                      ({ stu, enr, cls, sum, parent }) => `
                      <tr class="is-chronic-row">
                        <td class="col-num tabular-nums"><strong>${escapeHTML(enr?.seatNumber || '—')}</strong></td>
                        <td class="student-name-cell">${escapeHTML(stu.name)}</td>
                        <td>${escapeHTML(cls?.section || '—')}</td>
                        <td class="col-num tabular-nums"><strong>${sum.absent}</strong> من ${sum.termDays}</td>
                        <td class="col-num tabular-nums"><span class="status-tag absent">${sum.absenceRate}%</span></td>
                        <td class="tabular-nums">${escapeHTML(parent?.phone || '—')}</td>
                      </tr>
                    `
                    )
                    .join('')
                : `<tr><td colspan="6"><div class="empty-state"><p>لا يوجد طلاب متجاوزون لنسبة الغياب المحددة.</p></div></td></tr>`
            }
          </tbody>
        </table>
      </div>
    </section>
  `;
}

function renderVPApprovals() {
  const cls = db.classes.find((c) => c.id === uiState.vpClassId) || db.classes[0];
  const sub = db.subjects.find((s) => s.id === uiState.vpSubjectId) || db.subjects[0];
  const students = getStudentsByClass(cls.id);
  const approval = getSheetApproval(cls.id, sub.id);

  return `
    <div class="page-header">
      <div class="page-title-block">
        <h1 class="page-title">مقارنة متوسطات الفصول واعتماد الكشوف</h1>
        <p class="page-subtitle">مراجعة الدرجات والأوزان واعتماد الكشوف الشهرية (قراءة فقط)</p>
      </div>
      <div class="page-actions">
        ${
          approval.status === 'approved'
            ? `<span class="status-tag present">${ICONS.check}<span>معتمد بتاريخ ${formatArabicDate(approval.reviewedAt)}</span></span>`
            : `<button type="button" class="btn btn-primary" data-action="vp-approve-sheet" data-class-id="${cls.id}" data-subject-id="${sub.id}">${ICONS.check}<span>اعتماد هذا الكشف</span></button>`
        }
      </div>
    </div>

    <section class="surface-panel">
      <div class="surface-header">
        <h2 class="surface-title">مقارنة متوسط الفصول في ${escapeHTML(sub.name)}</h2>
      </div>
      <div class="bar-list">
        ${db.classes
          .map((c) => {
            const avg = computeClassSubjectAverage(c.id, sub.id);
            return `
              <div class="bar-item">
                <div class="bar-meta">
                  <strong>${escapeHTML(c.gradeLevel)} — ${escapeHTML(c.section)}</strong>
                  <span class="tabular-nums">${avg}% (${getRatingForPercentage(avg)})</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill" style="width:${Math.min(100, avg)}%"></div>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </section>

    <section class="surface-panel">
      <div class="controls-grid">
        <div class="field-group">
          <label class="field-label" for="vp-class-sel">الفصل</label>
          <select id="vp-class-sel" class="select-control" data-action="vp-change-class">
            ${db.classes
              .map(
                (c) => `<option value="${c.id}" ${c.id === cls.id ? 'selected' : ''}>${escapeHTML(c.gradeLevel)} — ${escapeHTML(c.section)}</option>`
              )
              .join('')}
          </select>
        </div>
        <div class="field-group">
          <label class="field-label" for="vp-sub-sel">المادة</label>
          <select id="vp-sub-sel" class="select-control" data-action="vp-change-subject">
            ${db.subjects
              .map(
                (s) => `<option value="${s.id}" ${s.id === sub.id ? 'selected' : ''}>${escapeHTML(s.name)}</option>`
              )
              .join('')}
          </select>
        </div>
      </div>

      <div class="table-scroll">
        <table class="data-table">
          <thead>
            <tr>
              <th class="col-num">رقم الجلوس</th>
              <th>اسم الطالب</th>
              ${db.assessmentTypes
                .map((at) => `<th class="col-num">${escapeHTML(at.name)} (${getSubjectWeight(sub.id, at.id)}%)</th>`)
                .join('')}
              <th class="col-num">المتوسط</th>
              <th class="col-num">التقدير</th>
            </tr>
          </thead>
          <tbody>
            ${students
              .map((stu) => {
                const res = computeStudentSubjectResult(stu.id, sub.id);
                return `
                  <tr>
                    <td class="col-num tabular-nums">${escapeHTML(stu.seatNumber)}</td>
                    <td class="student-name-cell">${escapeHTML(stu.name)}</td>
                    ${db.assessmentTypes
                      .map((at) => {
                        const entry = getGradeEntry(stu.id, sub.id, at.id);
                        return `<td class="col-num tabular-nums">${entry ? entry.score : '—'} / ${at.maxScore}</td>`;
                      })
                      .join('')}
                    <td class="col-num tabular-nums"><strong>${res.percentage}%</strong></td>
                    <td class="col-num"><span class="status-tag ${getRatingTagClass(res.rating)}">${escapeHTML(res.rating)}</span></td>
                  </tr>
                `;
              })
              .join('')}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

/* ==========================================================================
   12. School Principal Views (Strategic KPIs & Official Summary Reports)
   ========================================================================== */
function renderPrincipalView() {
  const today = getTodayISO();
  const totalStudents = db.students.length;
  const chronicCount = db.students.filter((s) => getStudentAttendanceSummary(s.id).isChronic).length;

  const classStats = db.classes.map((cls) => {
    const prog = getClassDailyProgress(cls.id, today);
    const students = getStudentsByClass(cls.id);
    const avg = students.length
      ? roundOne(
          students.reduce((acc, stu) => acc + computeStudentOverallAverage(stu.id), 0) /
            students.length
        )
      : 0;
    return { cls, prog, avg, count: students.length };
  });

  const overallAcademicAvg = classStats.length
    ? roundOne(classStats.reduce((a, c) => a + c.avg, 0) / classStats.length)
    : 0;

  const markedToday = classStats.reduce((a, c) => a + c.prog.marked, 0);
  const presentToday = classStats.reduce((a, c) => a + c.prog.present + c.prog.late, 0);
  const overallAttRate = markedToday > 0 ? roundOne((presentToday / markedToday) * 100) : 0;

  const subjectAverages = db.subjects.map((sub) => {
    const avg = db.classes.length
      ? roundOne(
          db.classes.reduce((a, c) => a + computeClassSubjectAverage(c.id, sub.id), 0) /
            db.classes.length
        )
      : 0;
    return { sub, avg };
  });

  const isReportTab = uiState.activeTab === 'executive_report';

  return `
    <div class="page-header">
      <div class="page-title-block">
        <h1 class="page-title">${isReportTab ? 'التقرير التنفيذي الرسمي للمدرسة' : 'لوحة المؤشرات الاستراتيجية للمدير'}</h1>
        <p class="page-subtitle">
          ${escapeHTML(db.config.schoolName)} <span class="meta-sep">·</span> ${escapeHTML(db.config.termName)}
          <span class="meta-sep">·</span> ${formatArabicDate(today)}
        </p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-primary" data-action="trigger-print">
          ${ICONS.printer}
          <span>طباعة التقرير الرسمي</span>
        </button>
      </div>
    </div>

    <div class="print-only print-letterhead">
      <div>
        <div class="print-letterhead-title">${escapeHTML(db.config.schoolName)}</div>
        <div class="print-letterhead-meta">التقرير التنفيذي العام للأداء والحضور</div>
      </div>
      <div style="text-align:left;">
        <div class="print-letterhead-meta">${escapeHTML(db.config.termName)} · ${escapeHTML(db.config.academicYear)}</div>
        <div class="print-letterhead-meta">تاريخ الإصدار: ${formatArabicDate(today)}</div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi-cell">
        <span class="kpi-label">إجمالي الطلاب المقيدين</span>
        <span class="kpi-value tabular-nums">${totalStudents}</span>
        <span class="kpi-note">موزعون على ${db.classes.length} فصول</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">نسبة الحضور اليومية</span>
        <span class="kpi-value is-accent tabular-nums">${overallAttRate}%</span>
        <span class="kpi-note">مرصود اليوم: ${markedToday} طالب</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">المتوسط الأكاديمي العام</span>
        <span class="kpi-value tabular-nums">${overallAcademicAvg}%</span>
        <span class="kpi-note">التقدير العام: ${getRatingForPercentage(overallAcademicAvg)}</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">حالات الغياب الحرجة (&gt;${db.config.absenceThresholdPct}%)</span>
        <span class="kpi-value ${chronicCount > 0 ? 'is-danger' : 'is-accent'} tabular-nums">${chronicCount}</span>
        <span class="kpi-note">نسبة من المدرسة: ${roundOne((chronicCount / Math.max(1, totalStudents)) * 100)}%</span>
      </div>
    </div>

    <div class="two-col-grid">
      <section class="surface-panel">
        <div class="surface-header">
          <h2 class="surface-title">أداء الفصول والالتزام بالرصد</h2>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>الفصل</th>
                <th class="col-num">الطلاب</th>
                <th class="col-num">متوسط الدرجات</th>
                <th>الرصد اليومي</th>
              </tr>
            </thead>
            <tbody>
              ${classStats
                .map(
                  ({ cls, prog, avg, count }) => `
                  <tr>
                    <td class="student-name-cell">${escapeHTML(cls.gradeLevel)} — ${escapeHTML(cls.section)}</td>
                    <td class="col-num tabular-nums">${count}</td>
                    <td class="col-num tabular-nums"><strong>${avg}%</strong> (${getRatingForPercentage(avg)})</td>
                    <td>
                      ${
                        prog.isCompleted
                          ? `<span class="status-tag present">مكتمل</span>`
                          : `<span class="status-tag absent">متأخر (${prog.unmarked})</span>`
                      }
                    </td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="surface-panel">
        <div class="surface-header">
          <h2 class="surface-title">متوسط التحصيل حسب المادة</h2>
        </div>
        <div class="bar-list">
          ${subjectAverages
            .map(
              ({ sub, avg }) => `
              <div class="bar-item">
                <div class="bar-meta">
                  <strong>${escapeHTML(sub.name)}</strong>
                  <span class="tabular-nums">${avg}% · ${getRatingForPercentage(avg)}</span>
                </div>
                <div class="bar-track">
                  <div class="bar-fill ${avg < 65 ? 'is-warning' : ''}" style="width:${Math.min(100, avg)}%"></div>
                </div>
              </div>
            `
            )
            .join('')}
        </div>
      </section>
    </div>

    <div class="print-only print-signatures">
      <div class="signature-box">
        <span>إحصائيات المدرسة</span>
        <div class="signature-line">م. حسام الدين مصطفى</div>
      </div>
      <div class="signature-box">
        <span>وكيل المدرسة</span>
        <div class="signature-line">أ. منى عبد الرحمن</div>
      </div>
      <div class="signature-box">
        <span>اعتماد مدير المدرسة</span>
        <div class="signature-line">د. طارق عبد العزيز</div>
      </div>
    </div>
  `;
}

/* ==========================================================================
   13. Parent Portal (Seat Number + Access Code Authentication)
   ========================================================================== */
function renderParentView() {
  if (!uiState.parentSession.authenticated) {
    // Pick 2 demo accounts: 1 normal student, 1 chronic absence student
    const normalStu = db.enrollments.find((e) => e.studentId === 'stu_1_1');
    const normalLink = db.parentStudents.find((ps) => ps.studentId === 'stu_1_1');
    const normalParent = normalLink
      ? db.parents.find((p) => p.id === normalLink.parentId)
      : null;

    const chronicStu = db.enrollments.find((e) => e.studentId === 'stu_1_3');
    const chronicLink = db.parentStudents.find((ps) => ps.studentId === 'stu_1_3');
    const chronicParent = chronicLink
      ? db.parents.find((p) => p.id === chronicLink.parentId)
      : null;

    return `
      <div class="parent-auth-wrapper">
        <section class="surface-panel">
          <div class="surface-header">
            <h1 class="surface-title">بوابة ولي الأمر — المتابعة الفورية</h1>
          </div>
          <p class="page-subtitle">أدخل رقم الجلوس وكود الدخول الخاص بولي الأمر للاطلاع على الحضور والدرجات.</p>

          ${
            uiState.parentSession.error
              ? `<div class="notice-banner" role="alert"><div class="notice-main">${ICONS.alert}<span>${escapeHTML(uiState.parentSession.error)}</span></div></div>`
              : ''
          }

          <form id="parent-login-form" data-action="parent-login" style="display:flex; flex-direction:column; gap:14px;">
            <div class="field-group">
              <label class="field-label" for="par-seat-input">رقم الجلوس</label>
              <input id="par-seat-input" name="seatNumber" type="text" class="input-control tabular-nums" placeholder="مثال: 1001" required />
            </div>
            <div class="field-group">
              <label class="field-label" for="par-code-input">كود دخول ولي الأمر</label>
              <input id="par-code-input" name="accessCode" type="text" class="input-control tabular-nums" placeholder="مثال: RSD-1117" required />
            </div>
            <button type="submit" class="btn btn-primary">عرض تقرير الطالب</button>
          </form>

          <div style="border-top:1px solid var(--border-hairline); padding-top:14px;">
            <span class="field-label">بيانات تجريبية سريعة للمعاينة:</span>
            <div class="demo-creds-grid">
              ${
                normalStu && normalParent
                  ? `<button type="button" class="demo-cred-btn" data-action="fill-parent-demo" data-seat="${escapeHTML(normalStu.seatNumber)}" data-code="${escapeHTML(normalParent.accessCode)}">
                      <div>
                        <strong>طالب منتظم: يوسف محمد عبد الله</strong>
                        <div class="kpi-note">فصل 1/1</div>
                      </div>
                      <span class="tabular-nums">${escapeHTML(normalStu.seatNumber)} · ${escapeHTML(normalParent.accessCode)}</span>
                    </button>`
                  : ''
              }
              ${
                chronicStu && chronicParent
                  ? `<button type="button" class="demo-cred-btn" data-action="fill-parent-demo" data-seat="${escapeHTML(chronicStu.seatNumber)}" data-code="${escapeHTML(chronicParent.accessCode)}">
                      <div>
                        <strong>حالة إنذار غياب (&gt;15%): طارق وليد السيد</strong>
                        <div class="kpi-note">فصل 1/1</div>
                      </div>
                      <span class="tabular-nums">${escapeHTML(chronicStu.seatNumber)} · ${escapeHTML(chronicParent.accessCode)}</span>
                    </button>`
                  : ''
              }
            </div>
          </div>
        </section>
      </div>
    `;
  }

  const parent = db.parents.find((p) => p.id === uiState.parentSession.parentId);
  const linkedIds = db.parentStudents
    .filter((ps) => ps.parentId === parent?.id)
    .map((ps) => ps.studentId);
  const activeStudentId = linkedIds.includes(uiState.parentSession.selectedStudentId)
    ? uiState.parentSession.selectedStudentId
    : linkedIds[0];

  const stu = db.students.find((s) => s.id === activeStudentId);
  const enr = stu ? getStudentEnrollment(stu.id) : null;
  const cls = enr ? db.classes.find((c) => c.id === enr.classId) : null;
  const attSum = stu ? getStudentAttendanceSummary(stu.id) : null;
  const overallAvg = stu ? computeStudentOverallAverage(stu.id) : 0;

  if (!stu || !attSum) {
    return `<div class="surface-panel"><p>تعذر العثور على بيانات الطالب.</p></div>`;
  }

  return `
    <div class="page-header">
      <div class="page-title-block">
        <h1 class="page-title">تقرير الطالب: ${escapeHTML(stu.name)}</h1>
        <p class="page-subtitle">
          رقم الجلوس: <strong class="tabular-nums">${escapeHTML(enr?.seatNumber || '—')}</strong>
          <span class="meta-sep">·</span> ${escapeHTML(cls?.gradeLevel || '')} — ${escapeHTML(cls?.section || '')}
          <span class="meta-sep">·</span> ${escapeHTML(db.config.academicYear)}
        </p>
      </div>
      <div class="page-actions">
        ${
          linkedIds.length > 1
            ? `<select class="select-control" style="width:auto;" data-action="parent-switch-child">
                ${linkedIds
                  .map((sid) => {
                    const child = db.students.find((s) => s.id === sid);
                    return `<option value="${sid}" ${sid === stu.id ? 'selected' : ''}>${escapeHTML(child?.name || '')}</option>`;
                  })
                  .join('')}
              </select>`
            : ''
        }
        <button type="button" class="btn btn-primary" data-action="trigger-print">
          ${ICONS.printer}
          <span>طباعة تقرير ولي الأمر</span>
        </button>
      </div>
    </div>

    ${
      attSum.isChronic
        ? `<div class="notice-banner" role="alert">
            <div class="notice-main">
              ${ICONS.alert}
              <span>تنبيه هام لولي الأمر: تجاوز الطالب نسبة الغياب المسموح بها (${attSum.absenceRate}% من أيام الفصل مقابل الحد المسموح ${db.config.absenceThresholdPct}%). يرجى التواصل مع إدارة المدرسة.</span>
            </div>
          </div>`
        : ''
    }

    <div class="kpi-grid">
      <div class="kpi-cell">
        <span class="kpi-label">المعدل الدراسي العام</span>
        <span class="kpi-value is-accent tabular-nums">${overallAvg}%</span>
        <span class="kpi-note">التقدير العام: ${getRatingForPercentage(overallAvg)}</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">أيام الحضور</span>
        <span class="kpi-value tabular-nums">${attSum.present}</span>
        <span class="kpi-note">من إجمالي ${attSum.loggedDays} يوم مرصود</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">غياب بدون عذر</span>
        <span class="kpi-value ${attSum.isChronic ? 'is-danger' : ''} tabular-nums">${attSum.absent}</span>
        <span class="kpi-note">نسبة الغياب: ${attSum.absenceRate}%</span>
      </div>
      <div class="kpi-cell">
        <span class="kpi-label">التأخير والغياب بعذر</span>
        <span class="kpi-value tabular-nums">${attSum.late + attSum.excused}</span>
        <span class="kpi-note">تأخير: ${attSum.late} · بعذر: ${attSum.excused}</span>
      </div>
    </div>

    <div class="two-col-grid">
      <section class="surface-panel">
        <div class="surface-header">
          <h2 class="surface-title">بيان الدرجات والتقديرات</h2>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>المادة</th>
                <th class="col-num">الدرجة الموزونة</th>
                <th class="col-num">النسبة</th>
                <th class="col-num">التقدير</th>
              </tr>
            </thead>
            <tbody>
              ${db.subjects
                .map((sub) => {
                  const res = computeStudentSubjectResult(stu.id, sub.id);
                  return `
                    <tr>
                      <td class="student-name-cell">${escapeHTML(sub.name)}</td>
                      <td class="col-num tabular-nums">${res.weightedTotal} / ${res.totalWeightsUsed}</td>
                      <td class="col-num tabular-nums"><strong>${res.percentage}%</strong></td>
                      <td class="col-num"><span class="status-tag ${getRatingTagClass(res.rating)}">${escapeHTML(res.rating)}</span></td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </section>

      <section class="surface-panel">
        <div class="surface-header">
          <h2 class="surface-title">أحدث سجلات الحضور والغياب</h2>
        </div>
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>الحالة</th>
                <th>الملاحظات / السبب</th>
              </tr>
            </thead>
            <tbody>
              ${attSum.logs
                .slice(0, 12)
                .map((log) => {
                  const meta = STATUS_META[log.status] || { label: log.status, className: 'neutral', icon: '' };
                  return `
                    <tr>
                      <td class="tabular-nums">${formatArabicDate(log.date)}</td>
                      <td><span class="status-tag ${meta.className}">${meta.icon}<span>${meta.label}</span></span></td>
                      <td>${escapeHTML(log.absenceReason || '—')}</td>
                    </tr>
                  `;
                })
                .join('')}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  `;
}

/* ==========================================================================
   14. Modals (Admin Add/Edit Student, Add Class, Add User)
   ========================================================================== */
function openModal(title, bodyHTML) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.hidden = false;
  root.innerHTML = `
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-header">
        <h2 id="modal-title" class="surface-title">${escapeHTML(title)}</h2>
        <button type="button" class="icon-btn" data-action="close-modal" aria-label="إغلاق النافذة">${ICONS.x}</button>
      </div>
      <div>${bodyHTML}</div>
    </div>
  `;
}

function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.hidden = true;
  root.innerHTML = '';
}

function openAddStudentModal() {
  openModal(
    'إضافة طالب جديد وتوليد كود ولي الأمر',
    `
      <form data-action="submit-add-student" style="display:flex; flex-direction:column; gap:12px;">
        <div class="field-group">
          <label class="field-label" for="m-stu-name">اسم الطالب رباعياً</label>
          <input id="m-stu-name" name="name" type="text" class="input-control" required />
        </div>
        <div class="controls-grid">
          <div class="field-group">
            <label class="field-label" for="m-stu-class">الفصل</label>
            <select id="m-stu-class" name="classId" class="select-control">
              ${db.classes
                .map(
                  (c) => `<option value="${c.id}" ${c.id === uiState.selectedClassId ? 'selected' : ''}>${escapeHTML(c.gradeLevel)} — ${escapeHTML(c.section)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="m-stu-seat">رقم الجلوس</label>
            <input id="m-stu-seat" name="seatNumber" type="text" class="input-control tabular-nums" value="${1020 + db.students.length}" required />
          </div>
        </div>
        <div class="controls-grid">
          <div class="field-group">
            <label class="field-label" for="m-stu-dob">تاريخ الميلاد</label>
            <input id="m-stu-dob" name="birthDate" type="date" class="input-control tabular-nums" value="2014-05-15" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="m-par-phone">هاتف ولي الأمر</label>
            <input id="m-par-phone" name="parentPhone" type="tel" class="input-control tabular-nums" value="01011223344" required />
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">إلغاء</button>
          <button type="submit" class="btn btn-primary">حفظ الطالب وتوليد الكود</button>
        </div>
      </form>
    `
  );
}

function openEditStudentModal(studentId) {
  const stu = db.students.find((s) => s.id === studentId);
  const enr = getStudentEnrollment(studentId);
  if (!stu || !enr) return;
  openModal(
    `تعديل بيانات الطالب: ${stu.name}`,
    `
      <form data-action="submit-edit-student" data-student-id="${stu.id}" style="display:flex; flex-direction:column; gap:12px;">
        <div class="field-group">
          <label class="field-label" for="e-stu-name">الاسم</label>
          <input id="e-stu-name" name="name" type="text" class="input-control" value="${escapeHTML(stu.name)}" required />
        </div>
        <div class="controls-grid">
          <div class="field-group">
            <label class="field-label" for="e-stu-class">الفصل</label>
            <select id="e-stu-class" name="classId" class="select-control">
              ${db.classes
                .map(
                  (c) => `<option value="${c.id}" ${c.id === enr.classId ? 'selected' : ''}>${escapeHTML(c.gradeLevel)} — ${escapeHTML(c.section)}</option>`
                )
                .join('')}
            </select>
          </div>
          <div class="field-group">
            <label class="field-label" for="e-stu-seat">رقم الجلوس</label>
            <input id="e-stu-seat" name="seatNumber" type="text" class="input-control tabular-nums" value="${escapeHTML(enr.seatNumber)}" required />
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">إلغاء</button>
          <button type="submit" class="btn btn-primary">حفظ التعديلات</button>
        </div>
      </form>
    `
  );
}

function openAddClassModal() {
  const teachers = db.users.filter((u) => u.role === 'teacher' && u.active);
  openModal(
    'إضافة فصل دراسي جديد',
    `
      <form data-action="submit-add-class" style="display:flex; flex-direction:column; gap:12px;">
        <div class="field-group">
          <label class="field-label" for="c-grade-level">الصف الدراسي</label>
          <input id="c-grade-level" name="gradeLevel" type="text" class="input-control" value="الصف الأول الإعدادي" required />
        </div>
        <div class="field-group">
          <label class="field-label" for="c-section">اسم / رقم الفصل</label>
          <input id="c-section" name="section" type="text" class="input-control" placeholder="مثال: فصل 1/3" required />
        </div>
        <div class="field-group">
          <label class="field-label" for="c-sup">رائد الفصل</label>
          <select id="c-sup" name="supervisorId" class="select-control">
            ${teachers.map((t) => `<option value="${t.id}">${escapeHTML(t.name)}</option>`).join('')}
          </select>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">إلغاء</button>
          <button type="submit" class="btn btn-primary">إضافة الفصل</button>
        </div>
      </form>
    `
  );
}

function openAddUserModal() {
  openModal(
    'إضافة حساب مستخدم جديد',
    `
      <form data-action="submit-add-user" style="display:flex; flex-direction:column; gap:12px;">
        <div class="field-group">
          <label class="field-label" for="u-name">الاسم الكامل</label>
          <input id="u-name" name="name" type="text" class="input-control" required />
        </div>
        <div class="controls-grid">
          <div class="field-group">
            <label class="field-label" for="u-username">اسم الدخول</label>
            <input id="u-username" name="username" type="text" class="input-control" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="u-role">الدور</label>
            <select id="u-role" name="role" class="select-control">
              <option value="teacher">معلم</option>
              <option value="vice_principal">الوكيل</option>
              <option value="principal">المدير</option>
              <option value="admin">مسؤول النظام</option>
            </select>
          </div>
        </div>
        <div class="field-group">
          <label class="field-label" for="u-sub">المادة (للمعلم)</label>
          <select id="u-sub" name="subjectId" class="select-control">
            ${db.subjects.map((s) => `<option value="${s.id}">${escapeHTML(s.name)}</option>`).join('')}
          </select>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-action="close-modal">إلغاء</button>
          <button type="submit" class="btn btn-primary">إنشاء الحساب</button>
        </div>
      </form>
    `
  );
}

/* ==========================================================================
   15. Main Render & Delegated Event Handlers
   ========================================================================== */
function renderApp() {
  renderNavigation();
  renderRoleSwitcher();

  const mainEl = document.getElementById('app-main');
  if (!mainEl) return;

  if (uiState.activeRole === 'teacher') {
    mainEl.innerHTML = renderTeacherView();
  } else if (uiState.activeRole === 'admin') {
    mainEl.innerHTML = renderAdminView();
  } else if (uiState.activeRole === 'vice_principal') {
    mainEl.innerHTML = renderVicePrincipalView();
  } else if (uiState.activeRole === 'principal') {
    mainEl.innerHTML = renderPrincipalView();
  } else {
    mainEl.innerHTML = renderParentView();
  }
}

function toggleMobileDrawer(open) {
  const drawer = document.getElementById('mobile-drawer');
  const backdrop = document.getElementById('mobile-drawer-backdrop');
  const btn = document.getElementById('mobile-menu-btn');
  if (!drawer || !backdrop || !btn) return;
  drawer.hidden = !open;
  backdrop.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
}

function bindEvents() {
  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    applyTheme(uiState.theme === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    const drawer = document.getElementById('mobile-drawer');
    toggleMobileDrawer(Boolean(drawer?.hidden));
  });
  document.getElementById('close-drawer-btn')?.addEventListener('click', () => {
    toggleMobileDrawer(false);
  });
  document.getElementById('mobile-drawer-backdrop')?.addEventListener('click', () => {
    toggleMobileDrawer(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      toggleMobileDrawer(false);
      closeModal();
    }
  });

  document.getElementById('reset-demo-btn')?.addEventListener('click', () => {
    db = createSeedData();
    saveDB();
    uiState.parentSession = { authenticated: false, parentId: null, selectedStudentId: null, error: '' };
    uiState.selectedDate = getTodayISO();
    uiState.selectedClassId = 'cls_1_1';
    uiState.searchQuery = '';
    uiState.attendanceFilter = 'all';
    showToast('تمت استعادة البيانات التجريبية بنجاح.');
    renderApp();
  });

  // Global Delegated Click Events
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;

    if (action === 'switch-role') {
      switchRole(target.dataset.role);
    } else if (action === 'switch-tab') {
      uiState.activeTab = target.dataset.tab;
      renderApp();
    } else if (action === 'switch-tab-drawer') {
      uiState.activeTab = target.dataset.tab;
      toggleMobileDrawer(false);
      renderApp();
    } else if (action === 'set-attendance') {
      const stuId = target.dataset.studentId;
      const status = target.dataset.status;
      upsertAttendance(stuId, uiState.selectedDate, status);
      renderApp();
    } else if (action === 'mark-all-present') {
      markAllPresentForClass(target.dataset.classId, uiState.selectedDate);
      renderApp();
    } else if (action === 'filter-chronic-only') {
      uiState.attendanceFilter = 'chronic';
      renderApp();
    } else if (action === 'print-absence-quick') {
      uiState.activeTab = 'reports';
      uiState.reportType = 'absence';
      renderApp();
      setTimeout(() => window.print(), 120);
    } else if (action === 'go-grade-report') {
      uiState.activeTab = 'reports';
      uiState.reportType = 'grades';
      renderApp();
    } else if (action === 'trigger-print') {
      window.print();
    } else if (action === 'vp-approve-sheet') {
      const clsId = target.dataset.classId;
      const subId = target.dataset.subjectId;
      const actor = getActiveUser();
      const existing = db.sheetApprovals.find(
        (a) => a.classId === clsId && a.subjectId === subId
      );
      if (existing) {
        existing.status = 'approved';
        existing.reviewedBy = actor.name;
        existing.reviewedAt = getTodayISO();
      } else {
        db.sheetApprovals.push({
          id: `app_${clsId}_${subId}`,
          classId: clsId,
          subjectId: subId,
          status: 'approved',
          reviewedBy: actor.name,
          reviewedAt: getTodayISO(),
          note: 'معتمد من الوكيل',
        });
      }
      appendAudit('sheetApprovals', `${clsId}_${subId}`, 'اعتماد الكشف', 'قيد المراجعة', 'معتمد');
      saveDB();
      showToast('تم اعتماد الكشف بنجاح وتوثيق العملية.');
      renderApp();
    } else if (action === 'fill-parent-demo') {
      const seatInput = document.getElementById('par-seat-input');
      const codeInput = document.getElementById('par-code-input');
      if (seatInput && codeInput) {
        seatInput.value = target.dataset.seat || '';
        codeInput.value = target.dataset.code || '';
      }
    } else if (action === 'parent-logout') {
      uiState.parentSession = { authenticated: false, parentId: null, selectedStudentId: null, error: '' };
      renderApp();
    } else if (action === 'open-add-student-modal') {
      openAddStudentModal();
    } else if (action === 'open-edit-student-modal') {
      openEditStudentModal(target.dataset.studentId);
    } else if (action === 'open-add-class-modal') {
      openAddClassModal();
    } else if (action === 'open-add-user-modal') {
      openAddUserModal();
    } else if (action === 'close-modal') {
      closeModal();
    } else if (action === 'regen-parent-code') {
      const stuId = target.dataset.studentId;
      const link = db.parentStudents.find((ps) => ps.studentId === stuId);
      const parent = link ? db.parents.find((p) => p.id === link.parentId) : null;
      if (parent) {
        const oldCode = parent.accessCode;
        const newCode = `RSD-${Math.floor(1000 + Math.random() * 8999)}`;
        parent.accessCode = newCode;
        appendAudit('parents', parent.id, `كود ولي الأمر (${stuId})`, oldCode, newCode);
        saveDB();
        showToast(`تم توليد كود جديد: ${newCode}`);
        renderApp();
      }
    } else if (action === 'toggle-user-active') {
      const u = db.users.find((x) => x.id === target.dataset.userId);
      if (u) {
        const prev = u.active ? 'نشط' : 'موقوف';
        u.active = !u.active;
        appendAudit('users', u.id, `حالة الحساب (${u.name})`, prev, u.active ? 'نشط' : 'موقوف');
        saveDB();
        showToast(`تم تحديث حالة ${u.name}.`);
        renderApp();
      }
    } else if (action === 'export-json') {
      const blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rasad_backup_${getTodayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('تم تصدير النسخة الاحتياطية بنجاح.');
    }
  });

  // Delegated Change Events (Selects, Date, JSON Import, Audit Reason, Grade Commit)
  document.addEventListener('change', (e) => {
    const target = e.target;
    const action = target.dataset?.action;
    if (!action) return;

    if (action === 'change-teacher') {
      uiState.activeTeacherId = target.value;
      const teacher = getActiveUser();
      if (teacher?.assignedClassIds?.length) {
        uiState.selectedClassId = teacher.assignedClassIds[0];
      }
      if (teacher?.subjectId) {
        uiState.selectedSubjectId = teacher.subjectId;
      }
      renderApp();
    } else if (action === 'change-class') {
      uiState.selectedClassId = target.value;
      renderApp();
    } else if (action === 'change-date') {
      uiState.selectedDate = target.value || getTodayISO();
      renderApp();
    } else if (action === 'change-att-filter') {
      uiState.attendanceFilter = target.value;
      renderApp();
    } else if (action === 'change-subject') {
      uiState.selectedSubjectId = target.value;
      renderApp();
    } else if (action === 'change-report-type') {
      uiState.reportType = target.value;
      renderApp();
    } else if (action === 'vp-change-class') {
      uiState.vpClassId = target.value;
      renderApp();
    } else if (action === 'vp-change-subject') {
      uiState.vpSubjectId = target.value;
      renderApp();
    } else if (action === 'filter-audit-table') {
      uiState.auditFilterTable = target.value;
      renderApp();
    } else if (action === 'parent-switch-child') {
      uiState.parentSession.selectedStudentId = target.value;
      renderApp();
    } else if (action === 'update-absence-reason') {
      const stuId = target.dataset.studentId;
      const rec = db.attendance.find(
        (a) => a.studentId === stuId && a.date === uiState.selectedDate
      );
      if (rec) {
        upsertAttendance(stuId, uiState.selectedDate, rec.status, target.value.trim());
      }
    } else if (action === 'grade-input') {
      // Commit final value with audit log on blur/change
      const { studentId, subjectId, typeId } = target.dataset;
      const res = upsertGrade(studentId, subjectId, typeId, target.value, true);
      if (res.valid) {
        showToast('تم حفظ الدرجة تلقائياً.');
      } else if (!res.empty && res.message) {
        showToast(res.message, true);
      }
    } else if (action === 'import-json') {
      const file = target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!parsed || !Array.isArray(parsed.students) || !Array.isArray(parsed.classes) || !Array.isArray(parsed.attendance)) {
            showToast('ملف النسخة الاحتياطية غير صالح.', true);
            return;
          }
          db = parsed;
          appendAudit('config', 'backup', 'استرجاع نسخة احتياطية', 'الحالة السابقة', file.name);
          saveDB();
          showToast('تم استرجاع النسخة الاحتياطية بنجاح.');
          renderApp();
        } catch {
          showToast('تعذر قراءة ملف JSON.', true);
        }
      };
      reader.readAsText(file);
    }
  });

  // Delegated Live Input Events (Instant Grade Calculation without losing focus & Search)
  document.addEventListener('input', (e) => {
    const target = e.target;
    const action = target.dataset?.action;
    if (!action) return;

    if (action === 'grade-input') {
      const { studentId, subjectId, typeId, max } = target.dataset;
      const val = target.value;
      const num = Number(val);
      const maxNum = Number(max);

      if (val !== '' && (Number.isNaN(num) || num < 0 || num > maxNum)) {
        target.classList.add('is-invalid');
        return;
      }
      target.classList.remove('is-invalid');

      if (val !== '') {
        // Update storage silently during typing, then audit on change/blur
        upsertGrade(studentId, subjectId, typeId, val, false);
        const res = computeStudentSubjectResult(studentId, subjectId);
        const totalCell = document.querySelector(`[data-live-total="${studentId}"]`);
        const ratingCell = document.querySelector(`[data-live-rating="${studentId}"]`);
        if (totalCell) {
          totalCell.innerHTML = `<strong>${res.weightedTotal}</strong> / ${res.totalWeightsUsed}<div class="grade-max-hint">${res.percentage}%</div>`;
        }
        if (ratingCell) {
          ratingCell.innerHTML = `<span class="status-tag ${getRatingTagClass(res.rating)}">${escapeHTML(res.rating)}</span>`;
        }
      }
    } else if (action === 'search-students') {
      const caret = target.selectionStart;
      uiState.searchQuery = target.value;
      renderApp();
      const restored = document.getElementById(target.id);
      if (restored) {
        restored.focus();
        if (typeof caret === 'number') restored.setSelectionRange(caret, caret);
      }
    } else if (action === 'search-audit') {
      const caret = target.selectionStart;
      uiState.auditSearch = target.value;
      renderApp();
      const restored = document.getElementById(target.id);
      if (restored) {
        restored.focus();
        if (typeof caret === 'number') restored.setSelectionRange(caret, caret);
      }
    }
  });

  // Delegated Form Submissions
  document.addEventListener('submit', (e) => {
    const form = e.target;
    const action = form.dataset?.action;
    if (!action) return;
    e.preventDefault();

    const fd = new FormData(form);

    if (action === 'parent-login') {
      const seat = String(fd.get('seatNumber') || '').trim();
      const code = String(fd.get('accessCode') || '').trim().toUpperCase();
      const enr = db.enrollments.find((x) => x.seatNumber === seat);
      if (!enr) {
        uiState.parentSession.error = 'رقم الجلوس غير مسجل في النظام.';
        renderApp();
        return;
      }
      const links = db.parentStudents.filter((ps) => ps.studentId === enr.studentId);
      const validParent = links
        .map((l) => db.parents.find((p) => p.id === l.parentId))
        .find((p) => p && p.accessCode.toUpperCase() === code);

      if (!validParent) {
        uiState.parentSession.error = 'كود الدخول غير مطابق لرقم الجلوس المدخل.';
        renderApp();
        return;
      }

      uiState.parentSession = {
        authenticated: true,
        parentId: validParent.id,
        selectedStudentId: enr.studentId,
        error: '',
      };
      renderApp();
    } else if (action === 'save-weights-form') {
      const subjectId = form.dataset.subjectId;
      let sum = 0;
      const nextWeights = [];
      for (const at of db.assessmentTypes) {
        const w = Number(fd.get(`weight_${at.id}`));
        const m = Number(fd.get(`max_${at.id}`));
        if (Number.isNaN(w) || w < 0 || w > 100 || Number.isNaN(m) || m <= 0) {
          showToast('يرجى إدخال أوزان ودرجات عظمى صحيحة.', true);
          return;
        }
        sum += w;
        nextWeights.push({ typeId: at.id, weight: w, maxScore: m });
      }
      if (sum !== 100) {
        showToast(`يجب أن يساوي مجموع الأوزان 100% (المجموع الحالي: ${sum}%).`, true);
        return;
      }
      nextWeights.forEach(({ typeId, weight, maxScore }) => {
        const at = db.assessmentTypes.find((t) => t.id === typeId);
        if (at && at.maxScore !== maxScore) {
          appendAudit('assessmentWeights', typeId, `الدرجة العظمى (${at.name})`, at.maxScore, maxScore);
          at.maxScore = maxScore;
        }
        const wRow = db.assessmentWeights.find(
          (x) => x.subjectId === subjectId && x.typeId === typeId
        );
        if (wRow && wRow.weightPercentage !== weight) {
          appendAudit('assessmentWeights', `${subjectId}_${typeId}`, `وزن ${at?.name}`, `${wRow.weightPercentage}%`, `${weight}%`);
          wRow.weightPercentage = weight;
        }
      });
      saveDB();
      showToast('تم حفظ الأوزان النسبية وإعادة احتساب التقديرات.');
      renderApp();
    } else if (action === 'save-scale-config-form') {
      const schoolName = String(fd.get('schoolName') || '').trim();
      const termDays = Number(fd.get('termDays'));
      const absPct = Number(fd.get('absenceThresholdPct'));
      if (schoolName) db.config.schoolName = schoolName;
      if (!Number.isNaN(termDays) && termDays >= 10) db.config.termDays = termDays;
      if (!Number.isNaN(absPct) && absPct >= 5) db.config.absenceThresholdPct = absPct;

      db.gradeScale.forEach((gs) => {
        const newLabel = String(fd.get(`label_${gs.id}`) || '').trim();
        const newMin = Number(fd.get(`min_${gs.id}`));
        if (newLabel && !Number.isNaN(newMin)) {
          if (gs.label !== newLabel || gs.minPercentage !== newMin) {
            appendAudit('gradeScale', gs.id, `تقدير ${gs.label}`, `${gs.label} (${gs.minPercentage}%)`, `${newLabel} (${newMin}%)`);
          }
          gs.label = newLabel;
          gs.minPercentage = newMin;
        }
      });
      saveDB();
      showToast('تم تحديث سلم التقديرات وإعدادات المدرسة.');
      renderApp();
    } else if (action === 'submit-add-student') {
      const name = String(fd.get('name') || '').trim();
      const classId = String(fd.get('classId'));
      const seatNumber = String(fd.get('seatNumber') || '').trim();
      const birthDate = String(fd.get('birthDate') || '');
      const parentPhone = String(fd.get('parentPhone') || '').trim();

      if (db.enrollments.some((e) => e.seatNumber === seatNumber)) {
        showToast('رقم الجلوس مستخدم لطالب آخر.', true);
        return;
      }
      const stuId = uid('stu');
      const parId = uid('par');
      const code = `RSD-${Math.floor(1000 + Math.random() * 8999)}`;
      db.students.push({ id: stuId, name, birthDate, status: 'active' });
      db.enrollments.push({
        id: uid('enr'),
        studentId: stuId,
        classId,
        academicYear: db.config.academicYear,
        seatNumber,
      });
      db.parents.push({
        id: parId,
        name: `ولي أمر: ${name}`,
        phone: parentPhone,
        accessCode: code,
      });
      db.parentStudents.push({
        parentId: parId,
        studentId: stuId,
        relation: 'الأب / الوصي',
        isPrimary: true,
      });
      appendAudit('students', stuId, 'إضافة طالب جديد', '—', `${name} (جلوس ${seatNumber})`);
      saveDB();
      closeModal();
      showToast(`تمت إضافة الطالب وتوليد كود ولي الأمر: ${code}`);
      renderApp();
    } else if (action === 'submit-edit-student') {
      const stuId = form.dataset.studentId;
      const stu = db.students.find((s) => s.id === stuId);
      const enr = getStudentEnrollment(stuId);
      if (!stu || !enr) return;
      const newName = String(fd.get('name') || '').trim();
      const newClass = String(fd.get('classId'));
      const newSeat = String(fd.get('seatNumber') || '').trim();
      if (db.enrollments.some((x) => x.seatNumber === newSeat && x.studentId !== stuId)) {
        showToast('رقم الجلوس مستخدم لطالب آخر.', true);
        return;
      }
      appendAudit('students', stuId, 'تعديل بيانات طالب', `${stu.name} (${enr.seatNumber})`, `${newName} (${newSeat})`);
      stu.name = newName;
      enr.classId = newClass;
      enr.seatNumber = newSeat;
      saveDB();
      closeModal();
      showToast('تم تحديث بيانات الطالب.');
      renderApp();
    } else if (action === 'submit-add-class') {
      const gradeLevel = String(fd.get('gradeLevel') || '').trim();
      const section = String(fd.get('section') || '').trim();
      const supervisorId = String(fd.get('supervisorId'));
      const clsId = uid('cls');
      db.classes.push({
        id: clsId,
        gradeLevel,
        section,
        academicYear: db.config.academicYear,
        supervisorId,
      });
      const sup = db.users.find((u) => u.id === supervisorId);
      if (sup && !sup.assignedClassIds.includes(clsId)) {
        sup.assignedClassIds.push(clsId);
      }
      appendAudit('classes', clsId, 'إضافة فصل دراسي', '—', `${gradeLevel} - ${section}`);
      saveDB();
      closeModal();
      uiState.selectedClassId = clsId;
      showToast('تمت إضافة الفصل الدراسي.');
      renderApp();
    } else if (action === 'submit-add-user') {
      const name = String(fd.get('name') || '').trim();
      const username = String(fd.get('username') || '').trim();
      const role = String(fd.get('role'));
      const subjectId = role === 'teacher' ? String(fd.get('subjectId')) : null;
      const assignedClassIds = role === 'teacher' ? [db.classes[0]?.id].filter(Boolean) : [];
      const userId = uid('usr');
      db.users.push({
        id: userId,
        username,
        role,
        name,
        phone: '01000000000',
        subjectId,
        assignedClassIds,
        active: true,
      });
      appendAudit('users', userId, 'إضافة مستخدم', '—', `${name} (${ROLE_LABELS[role]})`);
      saveDB();
      closeModal();
      showToast('تم إنشاء الحساب بنجاح.');
      renderApp();
    }
  });
}

/* ==========================================================================
   16. Bootstrap
   ========================================================================== */
applyTheme(uiState.theme);
bindEvents();
renderApp();
