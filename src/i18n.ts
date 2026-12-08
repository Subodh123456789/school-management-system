export type Language = 'en' | 'hi' | 'ar';

const messages = {
  en: {
    brand: 'SchoolDesk', tagline: 'A calmer way to run your school', signIn: 'Sign in', signUp: 'Create first admin account',
    email: 'Email address', password: 'Password', name: 'Full name', login: 'Sign in', createAccount: 'Create account',
    firstAccount: 'The first account becomes the school administrator.', welcome: 'Good morning', dashboard: 'Overview',
    students: 'Students', staff: 'Staff', classes: 'Classes', attendance: 'Attendance', fees: 'Fees',
    addRecord: 'Add record', search: 'Search records…', noRecords: 'No records yet. Add the first one to get started.',
    save: 'Save record', cancel: 'Cancel', delete: 'Delete', logout: 'Sign out', language: 'Language',
    role: 'Administrator', total: 'Total records', recent: 'Recently added', quickActions: 'School workspace',
    required: 'Please complete all required fields.', loading: 'Loading…', error: 'Something went wrong. Please try again.',
    student: 'Student', grade: 'Grade / class', guardian: 'Guardian', phone: 'Phone', staffRole: 'Position',
    staffEmail: 'Work email', className: 'Class name', teacher: 'Teacher', room: 'Room', date: 'Date',
    status: 'Status', amount: 'Amount', dueDate: 'Due date', paid: 'Paid', pending: 'Pending', present: 'Present', absent: 'Absent',
    confirmDelete: 'Delete this record?', records: 'records',
  },
  hi: {
    brand: 'SchoolDesk', tagline: 'विद्यालय प्रबंधन का सरल तरीका', signIn: 'साइन इन', signUp: 'पहला एडमिन खाता बनाएँ',
    email: 'ईमेल पता', password: 'पासवर्ड', name: 'पूरा नाम', login: 'साइन इन', createAccount: 'खाता बनाएँ',
    firstAccount: 'पहला खाता विद्यालय प्रशासक बनेगा।', welcome: 'सुप्रभात', dashboard: 'अवलोकन',
    students: 'विद्यार्थी', staff: 'कर्मचारी', classes: 'कक्षाएँ', attendance: 'उपस्थिति', fees: 'शुल्क',
    addRecord: 'रिकॉर्ड जोड़ें', search: 'रिकॉर्ड खोजें…', noRecords: 'अभी कोई रिकॉर्ड नहीं है। शुरू करने के लिए पहला रिकॉर्ड जोड़ें।',
    save: 'रिकॉर्ड सहेजें', cancel: 'रद्द करें', delete: 'हटाएँ', logout: 'साइन आउट', language: 'भाषा',
    role: 'प्रशासक', total: 'कुल रिकॉर्ड', recent: 'हाल ही में जोड़े गए', quickActions: 'विद्यालय कार्यक्षेत्र',
    required: 'कृपया सभी आवश्यक फ़ील्ड भरें।', loading: 'लोड हो रहा है…', error: 'कुछ गलत हुआ। कृपया फिर से प्रयास करें।',
    student: 'विद्यार्थी', grade: 'कक्षा', guardian: 'अभिभावक', phone: 'फ़ोन', staffRole: 'पद',
    staffEmail: 'कार्य ईमेल', className: 'कक्षा का नाम', teacher: 'शिक्षक', room: 'कमरा', date: 'तारीख',
    status: 'स्थिति', amount: 'राशि', dueDate: 'अंतिम तारीख', paid: 'जमा', pending: 'बाकी', present: 'उपस्थित', absent: 'अनुपस्थित',
    confirmDelete: 'यह रिकॉर्ड हटाएँ?', records: 'रिकॉर्ड',
  },
  ar: {
    brand: 'SchoolDesk', tagline: 'طريقة أسهل لإدارة مدرستك', signIn: 'تسجيل الدخول', signUp: 'إنشاء حساب المدير الأول',
    email: 'البريد الإلكتروني', password: 'كلمة المرور', name: 'الاسم الكامل', login: 'دخول', createAccount: 'إنشاء الحساب',
    firstAccount: 'سيصبح الحساب الأول مدير المدرسة.', welcome: 'صباح الخير', dashboard: 'نظرة عامة',
    students: 'الطلاب', staff: 'الموظفون', classes: 'الفصول', attendance: 'الحضور', fees: 'الرسوم',
    addRecord: 'إضافة سجل', search: 'البحث في السجلات…', noRecords: 'لا توجد سجلات بعد. أضف أول سجل للبدء.',
    save: 'حفظ السجل', cancel: 'إلغاء', delete: 'حذف', logout: 'تسجيل الخروج', language: 'اللغة',
    role: 'مدير', total: 'إجمالي السجلات', recent: 'أضيفت مؤخراً', quickActions: 'مساحة المدرسة',
    required: 'يرجى إكمال جميع الحقول المطلوبة.', loading: 'جارٍ التحميل…', error: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
    student: 'الطالب', grade: 'الصف', guardian: 'ولي الأمر', phone: 'الهاتف', staffRole: 'المنصب',
    staffEmail: 'بريد العمل', className: 'اسم الفصل', teacher: 'المعلم', room: 'الغرفة', date: 'التاريخ',
    status: 'الحالة', amount: 'المبلغ', dueDate: 'تاريخ الاستحقاق', paid: 'مدفوع', pending: 'معلق', present: 'حاضر', absent: 'غائب',
    confirmDelete: 'هل تريد حذف هذا السجل؟', records: 'سجلات',
  },
} as const;

export type MessageKey = keyof typeof messages.en;
export function translate(language: Language, key: MessageKey): string {
  return messages[language][key] ?? messages.en[key];
}
