import React, { useState, useEffect } from "react";
import {
  SyrianGrade,
  SyrianSubject,
  QuestionBankItem,
  ExamTemplate,
  AppSettings,
  Exam,
  AuditLogItem
} from "./types";
import {
  initialSubjects,
  initialQuestionBank,
  initialTemplates,
  defaultSettings
} from "./initialData";
import { safeStorage } from "./utils/safeStorage";

// Components
import ExamGenerator from "./components/ExamGenerator";
import QuestionBankView from "./components/QuestionBankView";
import BubbleSheetView from "./components/BubbleSheetView";
import ImportQuestionsView from "./components/ImportQuestionsView";
import SubjectsManager from "./components/SubjectsManager";
import TemplatesManager from "./components/TemplatesManager";
import PrintPreview from "./components/PrintPreview";
import SettingsView from "./components/SettingsView";

// Icons
import {
  Home,
  Sparkles,
  BookOpen,
  Layers,
  FileSpreadsheet,
  Printer,
  Settings,
  ShieldCheck,
  CheckCircle2,
  GraduationCap,
  Award,
  ChevronLeft,
  Calendar,
  Layers3,
  ListTodo
} from "lucide-react";

export default function App() {
  // --- Persistent State ---
  const [subjects, setSubjects] = useState<SyrianSubject[]>(() => {
    const local = safeStorage.getItem("syrian_quiz_subjects");
    return local ? JSON.parse(local) : initialSubjects;
  });

  const [questionBank, setQuestionBank] = useState<QuestionBankItem[]>(() => {
    const local = safeStorage.getItem("syrian_quiz_questions");
    return local ? JSON.parse(local) : initialQuestionBank;
  });

  const [templates, setTemplates] = useState<ExamTemplate[]>(() => {
    const local = safeStorage.getItem("syrian_quiz_templates");
    return local ? JSON.parse(local) : initialTemplates;
  });

  const [settings, setSettings] = useState<AppSettings>(() => {
    const local = safeStorage.getItem("syrian_quiz_settings");
    return local ? JSON.parse(local) : defaultSettings;
  });

  const [currentExam, setCurrentExam] = useState<Exam | null>(() => {
    const local = safeStorage.getItem("syrian_quiz_current_exam");
    return local ? JSON.parse(local) : null;
  });

  const [activeTab, setActiveTab] = useState<number>(0); // 0 = Home, 1 = Generator, 2 = Bank, 3 = Bubble, 4 = Import, 5 = Subjects, 6 = Templates, 7 = Settings
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(() => {
    const local = safeStorage.getItem("syrian_quiz_audit_logs");
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        // error parsing local logs
      }
    }
    return [
      {
        id: "log-init",
        timestamp: new Date().toISOString(),
        actionType: "استيراد أسئلة",
        description: "تم تفعيل نظام صانع امتحانات القطر السوري وبدء تدقيق عمليات الخادم والمكافح للسرقة.",
        operator: "النظام الذكي"
      }
    ];
  });

  useEffect(() => {
    safeStorage.setItem("syrian_quiz_audit_logs", JSON.stringify(auditLogs));
  }, [auditLogs]);

  const logAction = (actionType: AuditLogItem["actionType"], description: string) => {
    const newLog: AuditLogItem = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      actionType,
      description,
      operator: settings.teacherName || "مدرس المادة"
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // --- Save Persistence ---
  useEffect(() => {
    safeStorage.setItem("syrian_quiz_subjects", JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    safeStorage.setItem("syrian_quiz_questions", JSON.stringify(questionBank));
  }, [questionBank]);

  useEffect(() => {
    safeStorage.setItem("syrian_quiz_templates", JSON.stringify(templates));
  }, [templates]);

  useEffect(() => {
    safeStorage.setItem("syrian_quiz_settings", JSON.stringify(settings));
    // Apply theme trigger
    if (settings.theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [settings]);

  useEffect(() => {
    if (currentExam) {
      safeStorage.setItem("syrian_quiz_current_exam", JSON.stringify(currentExam));
    }
  }, [currentExam]);

  // --- DB Operations ---
  const handleAddQuestion = (q: QuestionBankItem) => {
    setQuestionBank([q, ...questionBank]);
    logAction("إضافة سؤال", `تمت إضافة سؤال جديد يدوياً في مادة ${q.subject} لـ ${q.grade}`);
    showToast("تم حفظ وإضافة السؤال الجديد إلى بنك الأسئلة بنجاح!", "success");
  };

  const handleUpdateQuestion = (updated: QuestionBankItem) => {
    setQuestionBank(questionBank.map((q) => (q.id === updated.id ? updated : q)));
    logAction("تعديل سؤال", `تم تحديث السؤال: "${updated.text.substring(0, 30)}..."`);
    showToast("تم حفظ وصيانة تعديلات السؤال بنجاح!", "success");
  };

  const handleDeleteQuestion = (id: string) => {
    const item = questionBank.find(q => q.id === id);
    setQuestionBank(questionBank.filter((q) => q.id !== id));
    if (item) {
      logAction("حذف سؤال", `تم حذف السؤال: "${item.text.substring(0, 30)}..." من بنك مادة ${item.subject}`);
    }
    showToast("تم حذف السؤال المحدد من البنك بنجاح.", "info");
  };

  const handleToggleArchive = (id: string) => {
    setQuestionBank(
      questionBank.map((q) => (q.id === id ? { ...q, archived: !q.archived } : q))
    );
    showToast("تم تغيير حالة أرشفة السؤال بنجاح.", "success");
  };

  const handleQuestionsImported = (imported: QuestionBankItem[]) => {
    setQuestionBank([...imported, ...questionBank]);
    logAction("استيراد أسئلة", `تم فحص واستيراد عدد ${imported.length} سؤال لغوي وعلمي بنجاح عبر نظام الـ OCR المتقدم.`);
    showToast(`اكتمل الاستيراد بنجاح! تم حفظ ${imported.length} سؤال في البنك المعتمد.`, "success");
    setActiveTab(2); // Redirect to bank view to review
  };

  const handleAddSubject = (sub: SyrianSubject) => {
    setSubjects([...subjects, sub]);
    showToast(`تمت إضافة المادة الدراسية "${sub.name}" بنجاح!`, "success");
  };

  const handleAddUnit = (subId: string, unitName: string) => {
    setSubjects(
      subjects.map((sub) =>
        sub.id === subId ? { ...sub, units: [...sub.units, unitName] } : sub
      )
    );
    showToast(`تمت إضافة الوحدة "${unitName}" للمقرر المختار.`, "success");
  };

  const handleDeleteSubject = (id: string) => {
    const sub = subjects.find(s => s.id === id);
    setSubjects(subjects.filter((sub) => sub.id !== id));
    showToast(`تم مسح مادة "${sub?.name || ''}" بنجاح.`, "info");
  };

  const handleAddTemplate = (temp: ExamTemplate) => {
    setTemplates([temp, ...templates]);
    showToast(`تم حفظ قالب الامتحان الجديد "${temp.name}" بنجاح!`, "success");
  };

  const handleDeleteTemplate = (id: string) => {
    setTemplates(templates.filter((t) => t.id !== id));
    showToast("تم حذف قالب الامتحان المختار بنجاح.", "info");
  };

  const handleLoadTemplate = (temp: ExamTemplate) => {
    // Generate an instant mockup exam from this template and redirect to Print view
    const simulatedExam: Exam = {
      id: `exam-${Date.now()}`,
      title: temp.name,
      grade: temp.grade,
      subject: temp.subject,
      time: "ساعتان",
      score: `${temp.totalScore} درجة`,
      institution: settings.institutionName,
      headerInfo: {
        year: "2026/2025",
        duration: "120 دقيقة",
        totalScore: temp.totalScore.toString()
      },
      sections: [
        {
          id: `sec-mcqs-${Date.now()}`,
          title: "أولاً: اختر الإجابة الصحيحة لكل من الأسئلة التالية:",
          type: "mcqs",
          questions: questionBank
            .filter((q) => q.grade === temp.grade && q.subject === temp.subject && q.type === "mcqs")
            .slice(0, 4)
        },
        {
          id: `sec-tf-${Date.now()}`,
          title: "ثانياً: ضع كلمة (صح) أو (خطأ) أمام العبارات التالية وسلّم إجابتك للجنة:",
          type: "true_false",
          questions: questionBank
            .filter((q) => q.grade === temp.grade && q.subject === temp.subject && q.type === "true_false")
            .slice(0, 3)
        }
      ]
    };

    logAction("إنشاء اختبار", `تم تحميل وتوليد اختبار فوري لمادة ${temp.subject} مستنداً إلى القالب: ${temp.name}`);
    setCurrentExam(simulatedExam);
    setActiveTab(6); // Go to printer/preview
  };

  // Export / Import entire local database file
  const handleExportBackup = () => {
    const backupData = {
      questions: questionBank,
      subjects: subjects,
      templates: templates,
      settings: settings
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: "application/json;charset=utf-8"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "صانع_الاختبارات_النسخة_الاحتياطية.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (parsed.questions) setQuestionBank(parsed.questions);
        if (parsed.subjects) setSubjects(parsed.subjects);
        if (parsed.templates) setTemplates(parsed.templates);
        if (parsed.settings) setSettings(parsed.settings);
        alert("تم استيراد واستعادة قاعدة البيانات والامتحانات المخصصة بنجاح!");
      } catch (err) {
        alert("الملف المختار تالف أو لا يتطابق مع بنية قاعدة بيانات صانع الاختبارات.");
      }
    };
    reader.readAsText(file);
  };

  const handleExamGenerated = (generated: Exam) => {
    setCurrentExam(generated);
    logAction("إنشاء اختبار", `تم توليد امتحان رسمي جديد متطابق للوزارة بمجموع (${generated.score}) لمادة ${generated.subject}`);
    setActiveTab(6); // Automatically route to Print/Preview tab
  };

  // Navigations Links List
  const navLinks = [
    { title: "الصفحة الرئيسية", icon: Home, index: 0 },
    { title: "إنشاء اختبار جديد", icon: Sparkles, index: 1 },
    { title: "بنك الأسئلة", icon: ListTodo, index: 2 },
    { title: "إنشاء نماذج أتمتة", icon: Layers, index: 3 },
    { title: "استيراد الأسئلة", icon: FileSpreadsheet, index: 4 },
    { title: "إدارة المواد", icon: BookOpen, index: 5 },
    { title: "إدارة القوالب", icon: Layers3, index: 6 },
    { title: "الإعدادات", icon: Settings, index: 7 }
  ];

  const handleResetAppToZero = () => {
    setShowResetModal(true);
  };

  const executeReset = (type: "total" | "questions-only" | "factory-defaults") => {
    setShowResetModal(false);

    if (type === "questions-only") {
      safeStorage.removeItem("syrian_quiz_questions");
      safeStorage.removeItem("syrian_quiz_current_exam");
      
      setQuestionBank([]);
      setCurrentExam(null);

      const resetLog: AuditLogItem = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actionType: "تصفير التطبيق",
        description: "تم تصفير بنك الأسئلة بالكامل والبدء من الصفر مع الحفاظ على المقررات والضبط الرئيسي.",
        operator: "النظام"
      };
      setAuditLogs([resetLog]);
      setActiveTab(0);
      showToast("تم تصفير بنك الأسئلة بنجاح والبدء ببنك نظيف كلياً!", "success");
    } else if (type === "factory-defaults") {
      safeStorage.setItem("syrian_quiz_subjects", JSON.stringify(initialSubjects));
      safeStorage.setItem("syrian_quiz_questions", JSON.stringify(initialQuestionBank));
      safeStorage.setItem("syrian_quiz_templates", JSON.stringify(initialTemplates));
      safeStorage.setItem("syrian_quiz_settings", JSON.stringify(defaultSettings));
      safeStorage.removeItem("syrian_quiz_current_exam");

      setSubjects(initialSubjects);
      setQuestionBank(initialQuestionBank);
      setTemplates(initialTemplates);
      setSettings(defaultSettings);
      setCurrentExam(null);

      const resetLog: AuditLogItem = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actionType: "تصفير التطبيق",
        description: "تمت إعادة تهيئة المنصة بالكامل لضبط المصنع وتجهيز البيانات النموذجية السورية.",
        operator: "النظام"
      };
      setAuditLogs([resetLog]);
      setActiveTab(0);
      showToast("تمت إعادة تهيئة المنصة واسترداد البيانات الافتراضية بنجاح!", "success");
    } else {
      // Total Reset
      safeStorage.removeItem("syrian_quiz_subjects");
      safeStorage.removeItem("syrian_quiz_questions");
      safeStorage.removeItem("syrian_quiz_templates");
      safeStorage.removeItem("syrian_quiz_settings");
      safeStorage.removeItem("syrian_quiz_current_exam");
      safeStorage.removeItem("syrian_quiz_audit_logs");

      setSubjects([]);
      setQuestionBank([]);
      setTemplates([]);
      setSettings({
        theme: "light",
        fontSize: "base",
        institutionName: "الجمهورية العربية السورية",
        schoolName: "",
        teacherName: "",
        defaultWatermarkText: "صانع الاختبارات الشامل 2026",
        watermarkOpacity: 0.12,
        watermarkSize: 24,
        watermarkColor: "#e2e8f0",
        headerLogoUrl: "",
        headerLogoWidth: 60,
        useFallbackAI: false,
        savedStamps: [],
        activeStampId: ""
      });
      setCurrentExam(null);

      const resetLog: AuditLogItem = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        actionType: "تصفير التطبيق",
        description: "تم تصفير جميع المقررات والأسئلة لتبدأ من صفحة بيضاء فارغة كلياً.",
        operator: "النظام"
      };
      setAuditLogs([resetLog]);
      setActiveTab(0);
      showToast("تم تصفير جميع المواد والمباني والأسئلة والبدء بجلسة فارغة تماماً!", "success");
    }
  };
  const getFontSizeClass = () => {
    switch (settings.fontSize) {
      case "sm":
        return "text-sm";
      case "lg":
        return "text-lg";
      case "xl":
        return "text-xl";
      default:
        return "text-base";
    }
  };

  const uniqueSubjectsList: string[] = Array.from(new Set(subjects.map((s) => s.name)));

  return (
    <div className={`min-h-screen flex flex-col ${getFontSizeClass()} bg-[#F2F2F7] text-slate-800 dark:bg-[#0F0F12] dark:text-slate-100 transition-colors duration-300`}>
      
      {/* 0. Toast Notification system */}
      {toast && (
        <div className="fixed bottom-6 z-50 left-1/2 -translate-x-1/2 bg-slate-900/95 border border-slate-800 text-white dark:bg-white dark:text-slate-950 px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2.5 animate-bounce" dir="rtl">
          <span className="text-emerald-500 text-sm">✓</span>
          <span className="text-xs font-black">{toast.message}</span>
        </div>
      )}

      {/* Custom Reset Modal */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs text-right animate-fade-in" dir="rtl">
          <div className="bg-white dark:bg-zinc-900 border-2 border-slate-950 dark:border-white rounded-3xl p-6 max-w-lg w-full shadow-2xl space-y-5">
            <div className="flex items-center gap-2.5 text-red-600 dark:text-red-400">
              <span className="text-2xl">⚠️</span>
              <h3 className="text-lg font-black">خيارات تصفير المنصة والبدء من الصفر</h3>
            </div>
            
            <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed font-semibold">
              اختر نوع تصفير البيانات المطلوب للبدء من جديد. هذه العملية فورية وتتفادى مشاكل النوافذ المنبثقة:
            </p>

            <div className="space-y-3">
              <button
                onClick={() => executeReset("questions-only")}
                className="w-full p-3 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/20 dark:hover:bg-amber-900/10 border border-amber-200 dark:border-amber-800 text-right rounded-xl transition flex flex-col gap-1"
              >
                <span className="text-xs font-bold text-amber-850 dark:text-amber-400">1. تصفير بنك الأسئلة والامتحانات فقط (تنظيف البنك)</span>
                <span className="text-[10px] text-slate-650 dark:text-zinc-400">يقوم بمسح جميع الأسئلة والامتحانات المخصصة، مع الحفاظ على المقررات والترويسة والضبط لتتمكن من البدء في صياغة أسئلتك فوراً بقائمة فارغة ونظيفة.</span>
              </button>

              <button
                onClick={() => executeReset("factory-defaults")}
                className="w-full p-3 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/20 dark:hover:bg-blue-900/10 border border-blue-200 dark:border-blue-800 text-right rounded-xl transition flex flex-col gap-1"
              >
                <span className="text-xs font-bold text-blue-850 dark:text-blue-400">2. إعادة التعيين والتهيئة لضبط المعمل القياسي</span>
                <span className="text-[10px] text-slate-650 dark:text-zinc-400">يعيد ملء التطبيق بنماذج الأسئلة والمواد والتقسيمات السورية الافتراضية للتاسع والبكالوريا لتجريب المنصة وحيازة أمثلة جاهزة.</span>
              </button>

              <button
                onClick={() => executeReset("total")}
                className="w-full p-3 bg-red-50 hover:bg-red-100 dark:bg-red-950/20 dark:hover:bg-red-900/10 border border-red-200 dark:border-red-800 text-right rounded-xl transition flex flex-col gap-1"
              >
                <span className="text-xs font-bold text-red-850 dark:text-red-400">3. تصفير ومسح كامل وشامل (تنظيف كلي)</span>
                <span className="text-[10px] text-slate-650 dark:text-zinc-400">يمحي المقررات الدراسية والأسئلة والضبط المالي والتعديلات، ليصبح التطبيق فارغاً تماماً لتعبئته بهويتك الخاصة يدوياً.</span>
              </button>
            </div>

            <div className="flex justify-end pt-3 border-t border-gray-150 dark:border-zinc-800">
              <button
                onClick={() => setShowResetModal(false)}
                className="px-5 py-2.5 bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 font-extrabold text-xs rounded-xl hover:bg-slate-200 transition"
              >
                إلغاء وتراجع
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 1. Main Navigation Header (no-print) */}
      <header className="no-print bg-white/90 dark:bg-zinc-900/95 sticky top-0 z-40 backdrop-blur-md border-b border-gray-200/80 dark:border-zinc-800/80 transition px-6 py-3 flex items-center justify-between shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-3">
          {/* Simulated Apple-like red-yellow-green windows lights */}
          <div className="flex gap-1.5 ml-2 shrink-0">
            <span className="w-3 h-3 rounded-full bg-[#FF5F56] border border-black/10"></span>
            <span className="w-3 h-3 rounded-full bg-[#FFBD2E] border border-black/10"></span>
            <span className="w-3 h-3 rounded-full bg-[#27C93F] border border-black/10"></span>
          </div>
          <span className="h-4 w-[1px] bg-gray-200 dark:bg-zinc-850 ml-1"></span>
          
          <div className="flex items-center gap-2">
            <span className="text-lg">🎓</span>
            <h1 className="text-md font-extrabold tracking-tight text-slate-900 dark:text-white">صانع الاختبارات الشامل</h1>
          </div>
          <span className="bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950 text-[10px] font-extrabold px-2.5 py-0.5 rounded-md ml-2 flex items-center gap-1 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
            إصدار سورية المطور 2026
          </span>
        </div>

        {/* Current system clock stats and school title with Apple status style */}
        <div className="text-left hidden md:flex items-center gap-3 text-xs text-slate-500 dark:text-zinc-400 font-bold font-mono bg-gray-100 dark:bg-zinc-800 px-3 py-1 rounded-md border border-neutral-200/50 dark:border-neutral-700/50">
          <span className="text-[11px] text-slate-600 dark:text-zinc-300 font-sans">{settings.schoolName || "وزارة التربية"}</span>
          <span className="text-neutral-300 dark:text-zinc-700">|</span>
          <span className="text-[10px] tracking-wide">{new Date().toLocaleDateString("ar-SY", { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
        </div>
      </header>

      {/* 2. Page Container with Sidebar layout */}
      <div className="flex-1 flex flex-col md:flex-row">
        {/* Right navigation Drawer / Sidebar (no-print) */}
        <aside className="no-print w-full md:w-64 bg-white/95 dark:bg-zinc-900/95 border-l border-gray-250 dark:border-zinc-850 p-3.5 flex flex-col shrink-0 transition text-right shadow-[1px_0_0_0_rgba(0,0,0,0.05)] justify-between">
          <div className="space-y-4">
            {/* Tiny app identity box inside sidebar for high density */}
            <div className="p-3 bg-slate-50 dark:bg-zinc-850/50 rounded-xl border border-gray-200/50 dark:border-zinc-800/40 text-center">
              <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold tracking-widest uppercase">مدرّس المادة</p>
              <p className="text-xs font-black text-slate-800 dark:text-zinc-200 mt-1 truncate">{settings.teacherName || "الدكتور محمد مصطفى"}</p>
              <div className="mt-2 text-[9px] text-emerald-600 dark:text-emerald-400 font-extrabold bg-emerald-50 dark:bg-emerald-950/20 py-0.5 px-2 rounded-full inline-block">
                الصف التاسع والبكالوريا
              </div>
            </div>

            {/* Menu Label */}
            <h3 className="px-2 text-[10px] font-extrabold text-slate-400 dark:text-zinc-500 uppercase tracking-wider block">أقسام التطبيق</h3>

            <div className="space-y-1 flex flex-col">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = activeTab === link.index;
                return (
                  <button
                    key={link.index}
                    onClick={() => {
                      setActiveTab(link.index);
                    }}
                    className={`w-full py-2.5 px-3 rounded-lg text-right text-xs font-bold transition flex items-center gap-3 shrink-0 ${
                      isActive
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-md transform translate-x-[-1px]"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-850"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{link.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Simulated Server/Storage Status Widget (High Density) */}
            <div className="pt-4 border-t border-gray-150 dark:border-zinc-800 space-y-2">
              <h4 className="px-2 text-[10px] font-extrabold text-slate-400 dark:text-zinc-500 uppercase tracking-wider">سعة خادم الأسئلة المحلي</h4>
              <div className="p-3 bg-gray-50 dark:bg-zinc-850/30 rounded-lg border border-gray-200/40 dark:border-zinc-800/30 space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-slate-500 dark:text-zinc-400">ذاكرة بنك الأسئلة</span>
                  <span className="font-mono text-slate-800 dark:text-zinc-250">73٪ (1.46 GB)</span>
                </div>
                <div className="w-full h-1.5 bg-gray-200 dark:bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-slate-900 dark:bg-white rounded-full" style={{ width: "73%" }}></div>
                </div>
                <p className="text-[9px] text-slate-400 dark:text-zinc-500">تم تنصيب قاعدة البيانات بنجاح في دمشق، سورية.</p>
              </div>
            </div>
          </div>

          {/* Quick Apple system status bar inside sidebar */}
          <div className="pt-4 mt-4 border-t border-gray-150 dark:border-zinc-800 text-[10px] font-bold text-slate-550 dark:text-zinc-400 space-y-1">
            <div className="flex items-center gap-1.5 justify-start text-emerald-650 dark:text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>قاعدة البيانات: متصلة محلياً ⚡</span>
            </div>
            <p className="text-[9px] font-medium text-slate-400 dark:text-zinc-500 font-mono">البيئة: Desktop SQLite Engine</p>
          </div>
        </aside>

        {/* Left main worksheet view */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          
          {/* Active Work Area */}
          {activeTab === 0 && (
            /* PAGE HOMEPAGE: Bento Grid with Core Options */
            <div className="space-y-6 text-right no-print">
              
              {/* Syrian Ministry welcome hero of modern high density application */}
              <div className="p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-950 to-blue-950 text-white relative overflow-hidden shadow-md border border-slate-800">
                <div className="relative z-10 max-w-2xl space-y-3">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold bg-blue-500/15 text-blue-300 px-3 py-1 rounded-full uppercase tracking-wider border border-blue-500/25">
                     وزارة التربية في الجمهورية العربية السورية 
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight">المنصة الشاملة لإدارة وصياغة الفحوصات الرسمية</h2>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed font-sans max-w-xl">
                    نظام سطح المكتب الرقمي المتكامل المخصص لمدرسي صفوف مرحلة شهادة التعليم الأساسي (التاسع) والثانوية العامة بفرعيها العلمي والأدبي في سوريا. تصفح بنك الأسئلة الموحد أو قم بتوليد مسودة اختباراتك فورياً مع سلالم التصحيح النموذجية.
                  </p>
                  <div className="pt-2.5 flex flex-wrap gap-2.5">
                    <button
                      onClick={() => setActiveTab(1)}
                      className="px-4 py-2 bg-white text-slate-950 hover:bg-slate-100 rounded-lg text-xs font-black transition shadow-sm transform hover:-translate-y-[1px]"
                    >
                      توليد اختبار فوري
                    </button>
                    <button
                      onClick={() => setActiveTab(4)}
                      className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white rounded-lg text-xs font-bold transition border border-white/15"
                    >
                      استخلاص أسئلة من PDF
                    </button>
                  </div>
                </div>
                {/* Simulated background educational graphic decoration */}
                <div className="absolute left-6 bottom-4 text-9xl opacity-5 pointer-events-none select-none">
                  🎓
                </div>
              </div>

              {/* Syrian curriculum statistics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-white dark:bg-zinc-900/90 p-4 rounded-xl border border-gray-200 dark:border-zinc-800 text-center space-y-0.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                  <span className="text-lg">📚</span>
                  <p className="text-lg font-black font-mono text-slate-900 dark:text-white">{questionBank.length}</p>
                  <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-extrabold uppercase">إجمالي مراجعات بنك المنهاج</p>
                </div>
                <div className="bg-white dark:bg-zinc-900/90 p-4 rounded-xl border border-gray-200 dark:border-zinc-800 text-center space-y-0.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                  <span className="text-lg">📘</span>
                  <p className="text-lg font-black font-mono text-slate-900 dark:text-white">{subjects.length}</p>
                  <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-extrabold uppercase">المواد الدراسية المؤرشفة</p>
                </div>
                <div className="bg-white dark:bg-zinc-900/90 p-4 rounded-xl border border-gray-200 dark:border-zinc-800 text-center space-y-0.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                  <span className="text-lg">📋</span>
                  <p className="text-lg font-black font-mono text-slate-900 dark:text-white">{templates.length}</p>
                  <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-extrabold uppercase">القوالب التوزيعية المعتمدة</p>
                </div>
                <div className="bg-white dark:bg-zinc-900/90 p-4 rounded-xl border border-gray-200 dark:border-zinc-800 text-center space-y-0.5 shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
                  <span className="text-lg">⚡</span>
                  <p className="text-lg font-black text-rose-600 dark:text-rose-400 font-sans">نشط</p>
                  <p className="text-[10px] text-slate-400 dark:text-zinc-500 font-extrabold uppercase">نمط الأوتوميزشن والتصفير</p>
                </div>
              </div>

              {/* 8 Core Cards requested by the user */}
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                  <h3 className="text-xs font-black text-slate-400 dark:text-zinc-500 uppercase tracking-wider">لوحة الوظائف والأنشطة السريعة</h3>
                  <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-bold font-mono">السرعة: 0.05 ثانية</span>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  
                  {/* Card 1: Create test */}
                  <div
                    onClick={() => setActiveTab(1)}
                    className="cursor-pointer bg-white dark:bg-zinc-900/90 p-4.5 rounded-xl border border-gray-200/90 dark:border-zinc-800/90 hover:border-slate-800 dark:hover:border-zinc-100 transition duration-150 flex flex-col justify-between group space-y-2 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg inline-flex items-center justify-center w-8 h-8 bg-slate-50 dark:bg-zinc-800 rounded-lg">✨</span>
                        <span className="text-[9px] font-extrabold bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md">جديد</span>
                      </div>
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-white mt-2 group-hover:text-blue-600 dark:group-hover:text-amber-300 transition-colors">إنشاء اختبار رسمي</h4>
                      <p className="text-[11px] text-slate-400 dark:text-zinc-400 leading-tight mt-1">توليد شامل وهيكلي للاسئلة بالذكاء الاصطناعي أو بنمط يدوي.</p>
                    </div>
                    <span className="text-[10px] text-slate-500 group-hover:text-blue-600 dark:group-hover:text-amber-300 font-bold flex items-center gap-1 self-end mt-2">البدء بالتوليد ←</span>
                  </div>

                  {/* Card 2: Question bank */}
                  <div
                    onClick={() => setActiveTab(2)}
                    className="cursor-pointer bg-white dark:bg-zinc-900/90 p-4.5 rounded-xl border border-gray-200/90 dark:border-zinc-800/90 hover:border-slate-800 dark:hover:border-zinc-100 transition duration-150 flex flex-col justify-between group space-y-2 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg inline-flex items-center justify-center w-8 h-8 bg-slate-50 dark:bg-zinc-800 rounded-lg">📝</span>
                        <span className="text-[9px] font-extrabold bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-400 px-2 py-0.5 rounded-md">محلي</span>
                      </div>
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-white mt-2 group-hover:text-blue-600 dark:group-hover:text-amber-300 transition-colors">بنك الأسئلة الموحد</h4>
                      <p className="text-[11px] text-slate-400 dark:text-zinc-400 leading-tight mt-1">البحث والتصفية بالوحدات والدروس لموضوعات المنهاج السوري القديم والمطور.</p>
                    </div>
                    <span className="text-[10px] text-slate-500 group-hover:text-blue-600 dark:group-hover:text-amber-300 font-bold flex items-center gap-1 self-end mt-2">تصفح الأسئلة ←</span>
                  </div>

                  {/* Card 3: bubble sheet */}
                  <div
                    onClick={() => setActiveTab(3)}
                    className="cursor-pointer bg-white dark:bg-zinc-900/90 p-4.5 rounded-xl border border-gray-200/90 dark:border-zinc-800/90 hover:border-slate-800 dark:hover:border-zinc-100 transition duration-150 flex flex-col justify-between group space-y-2 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg inline-flex items-center justify-center w-8 h-8 bg-slate-50 dark:bg-zinc-800 rounded-lg">📊</span>
                        <span className="text-[9px] font-extrabold bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded-md">أتمتة</span>
                      </div>
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-white mt-2 group-hover:text-blue-600 dark:group-hover:text-amber-300 transition-colors">أوراق إجابة مستقلة</h4>
                      <p className="text-[11px] text-slate-400 dark:text-zinc-400 leading-tight mt-1">توليد Bubble Sheets متكاملة لـ 40 أو 80 سؤالاً اختيار من متعدد.</p>
                    </div>
                    <span className="text-[10px] text-slate-500 group-hover:text-blue-600 dark:group-hover:text-amber-300 font-bold flex items-center gap-1 self-end mt-2">تصميم الترميز ←</span>
                  </div>

                  {/* Card 4: Import */}
                  <div
                    onClick={() => setActiveTab(4)}
                    className="cursor-pointer bg-white dark:bg-zinc-900/90 p-4.5 rounded-xl border border-gray-200/90 dark:border-zinc-800/90 hover:border-slate-800 dark:hover:border-zinc-100 transition duration-150 flex flex-col justify-between group space-y-2 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg inline-flex items-center justify-center w-8 h-8 bg-slate-50 dark:bg-zinc-800 rounded-lg">📥</span>
                        <span className="text-[9px] font-extrabold bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded-md">مستندات</span>
                      </div>
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-white mt-2 group-hover:text-blue-600 dark:group-hover:text-amber-300 transition-colors">استخراج الأسئلة من PDF</h4>
                      <p className="text-[11px] text-slate-400 dark:text-zinc-400 leading-tight mt-1">رفع الفحوصات والحلول حتى 300MB وسرقة الأسئلة وتخزينها بالبنك.</p>
                    </div>
                    <span className="text-[10px] text-slate-500 group-hover:text-blue-600 dark:group-hover:text-amber-300 font-bold flex items-center gap-1 self-end mt-2">رفع الملفات ←</span>
                  </div>

                  {/* Card 5: Subjects */}
                  <div
                    onClick={() => setActiveTab(5)}
                    className="cursor-pointer bg-white dark:bg-zinc-900/90 p-4.5 rounded-xl border border-gray-200/90 dark:border-zinc-800/90 hover:border-slate-800 dark:hover:border-zinc-100 transition duration-150 flex flex-col justify-between group space-y-2 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg inline-flex items-center justify-center w-8 h-8 bg-slate-50 dark:bg-zinc-800 rounded-lg">📖</span>
                        <span className="text-[9px] font-extrabold bg-teal-50 dark:bg-teal-950/20 text-teal-600 dark:text-teal-400 px-2 py-0.5 rounded-md">المناهج</span>
                      </div>
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-white mt-2 group-hover:text-blue-600 dark:group-hover:text-amber-300 transition-colors">المواد الدراسية والوحدات</h4>
                      <p className="text-[11px] text-slate-400 dark:text-zinc-400 leading-tight mt-1">تعديل مقررات تاسع بكالوريا علمي وأدبي، وإعادة تنظيم الفصول.</p>
                    </div>
                    <span className="text-[10px] text-slate-500 group-hover:text-blue-600 dark:group-hover:text-amber-300 font-bold flex items-center gap-1 self-end mt-2">تنظيم المناهج ←</span>
                  </div>

                  {/* Card 6: Templates */}
                  <div
                    onClick={() => setActiveTab(6)}
                    className="cursor-pointer bg-white dark:bg-zinc-900/90 p-4.5 rounded-xl border border-gray-200/90 dark:border-zinc-800/90 hover:border-slate-800 dark:hover:border-zinc-100 transition duration-150 flex flex-col justify-between group space-y-2 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg inline-flex items-center justify-center w-8 h-8 bg-slate-50 dark:bg-zinc-800 rounded-lg">🎨</span>
                        <span className="text-[9px] font-extrabold bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 px-2 py-0.5 rounded-md">توزيعة الوزارة</span>
                      </div>
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-white mt-2 group-hover:text-blue-600 dark:group-hover:text-amber-300 transition-colors">إدارة القوالب النموذجية</h4>
                      <p className="text-[11px] text-slate-400 dark:text-zinc-400 leading-tight mt-1">صياغة وحفظ نسب التوزيع المئوي للخيارات والمسائل والنماذج الهيكلية.</p>
                    </div>
                    <span className="text-[10px] text-slate-500 group-hover:text-blue-600 dark:group-hover:text-amber-300 font-bold flex items-center gap-1 self-end mt-2">هيكلة القوالب ←</span>
                  </div>

                  {/* Card 7: Print Preview directly */}
                  <div
                    onClick={() => {
                      if (currentExam) {
                        setActiveTab(6); 
                      } else {
                        alert("يرجى البدء بتوليد اختبار أولاً من تبويب 'إنشاء اختبار جديد' لعرض الورقة الرسمية وطباعتها.");
                        setActiveTab(1);
                      }
                    }}
                    className="cursor-pointer bg-white dark:bg-zinc-900/90 p-4.5 rounded-xl border border-gray-200/90 dark:border-zinc-800/90 hover:border-slate-800 dark:hover:border-zinc-100 transition duration-150 flex flex-col justify-between group space-y-2 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg inline-flex items-center justify-center w-8 h-8 bg-slate-50 dark:bg-zinc-800 rounded-lg">🖨</span>
                        <span className="text-[9px] font-extrabold bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 px-2 py-0.5 rounded-md">طباعة</span>
                      </div>
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-white mt-2 group-hover:text-blue-600 dark:group-hover:text-amber-300 transition-colors">طباعة وتصدير الاختبار</h4>
                      <p className="text-[11px] text-slate-400 dark:text-zinc-400 leading-tight mt-1">تنزيل الامتحان فورا بصيغة ورقة الامتحان الرسمية المعتمدة A4.</p>
                    </div>
                    <span className="text-[10px] text-slate-500 group-hover:text-blue-600 dark:group-hover:text-amber-300 font-bold flex items-center gap-1 self-end mt-2">معاينة الورقة ←</span>
                  </div>

                  {/* Card 8: Settings */}
                  <div
                    onClick={() => setActiveTab(7)}
                    className="cursor-pointer bg-white dark:bg-zinc-900/90 p-4.5 rounded-xl border border-gray-200/90 dark:border-zinc-800/90 hover:border-slate-800 dark:hover:border-zinc-100 transition duration-150 flex flex-col justify-between group space-y-2 shadow-[0_1px_3px_rgba(0,0,0,0.02)]"
                  >
                    <div>
                      <div className="flex justify-between items-center">
                        <span className="text-lg inline-flex items-center justify-center w-8 h-8 bg-slate-50 dark:bg-zinc-800 rounded-lg">⚙</span>
                        <span className="text-[9px] font-extrabold bg-blue-50 dark:bg-blue-950/25 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md">التخصيص</span>
                      </div>
                      <h4 className="font-extrabold text-xs text-slate-900 dark:text-white mt-2 group-hover:text-blue-600 dark:group-hover:text-amber-300 transition-colors">تفضيلات الهوية والخطوط</h4>
                      <p className="text-[11px] text-slate-400 dark:text-zinc-400 leading-tight mt-1">قفل العلامة المائية، تعديل اسم مدرسة التقديم ونمط أحجام الورقة والخطوط.</p>
                    </div>
                    <span className="text-[10px] text-slate-500 group-hover:text-blue-600 dark:group-hover:text-amber-300 font-bold flex items-center gap-1 self-end mt-2">التحكم بالسمة ←</span>
                  </div>

                </div>
              </div>

              {/* TWO SPECTACULAR HIGH-DENSITY WIDGETS AT THE BOTTOM */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                
                {/* 1. Recent Completed Exams Log List (أحدث الأنشطة والاختبارات المنجزة) */}
                <div className="bg-white dark:bg-zinc-900 p-4.5 rounded-xl border border-gray-200 dark:border-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-zinc-800">
                    <h3 className="text-xs font-black text-slate-800 dark:text-zinc-200 flex items-center gap-2">
                      <span className="text-sm">📥</span>
                      <span>سجل أحدث الامتحانات والأنشطة المنتجة</span>
                    </h3>
                    <span className="text-[9px] font-extrabold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-md">طبيعي</span>
                  </div>
                  
                  <div className="space-y-2 font-sans font-medium text-xs">
                    
                    {/* Activity 1 */}
                    <div className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-zinc-850/55 rounded-lg border border-gray-200/50 dark:border-zinc-800/40">
                      <div className="space-y-0.5 max-w-[70%]">
                        <p className="font-extrabold text-slate-800 dark:text-white text-[11px] truncate">اختبار تجريبي: الفيزياء والعلوم الكونية</p>
                        <p className="text-[9px] text-slate-400 dark:text-zinc-500 flex items-center gap-1.5">
                          <span>بكالوريا علمي</span> | <span>عدد الأسئلة: 14 سؤلاً</span>
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          if (currentExam) {
                            setActiveTab(6);
                          } else {
                            alert("لم نجد جلسة اختبار نشطة حالياً، يرجى إنشاء اختبار تجريبي لتفعيل المعاينة والطباعة.");
                            setActiveTab(1);
                          }
                        }}
                        className="px-2.5 py-1 text-[10px] bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 font-extrabold text-slate-700 dark:text-zinc-300 rounded-md transition"
                      >
                        معاينة الترويسة
                      </button>
                    </div>

                    {/* Activity 2 */}
                    <div className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-zinc-850/55 rounded-lg border border-gray-200/50 dark:border-zinc-800/40">
                      <div className="space-y-0.5 max-w-[70%]">
                        <p className="font-extrabold text-slate-800 dark:text-white text-[11px] truncate">المذاكرة الأولى: التوطئة اللغوية والأدب</p>
                        <p className="text-[9px] text-slate-400 dark:text-zinc-500 flex items-center gap-1.5">
                          <span>بكالوريا أدبي</span> | <span>عدد الأسئلة: 8 أسئلة</span>
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          alert("هذا السجل مرجعي تاريخي في نسخة التخزين الاحتياطي.");
                        }}
                        className="px-2.5 py-1 text-[10px] bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 font-extrabold text-slate-700 dark:text-zinc-300 rounded-md transition"
                      >
                        تفاصيل الأرشفة
                      </button>
                    </div>

                    {/* Activity 3 */}
                    <div className="flex items-center justify-between p-2.5 bg-gray-50 dark:bg-zinc-850/55 rounded-lg border border-gray-200/50 dark:border-zinc-800/40">
                      <div className="space-y-0.5 max-w-[70%]">
                        <p className="font-extrabold text-slate-800 dark:text-white text-[11px] truncate">امتحان الوحدة الثانية: الجغرافيا والإقليم</p>
                        <p className="text-[9px] text-slate-400 dark:text-zinc-500 flex items-center gap-1.5">
                          <span>الصف التاسع الإعدادي</span> | <span>عدد الأسئلة: 12 سؤلاً</span>
                        </p>
                      </div>
                      <span className="text-[9px] text-slate-400 bg-gray-100 dark:bg-zinc-800 px-2 py-1 rounded inline-block font-bold">
                        تم تصديره PDF
                      </span>
                    </div>

                  </div>
                </div>

                {/* 2. Ministry Criteria and Bulletin Board (نشرة المعايير وتحديثات وزارة التربية سورية) */}
                <div className="bg-white dark:bg-zinc-900 p-4.5 rounded-xl border border-gray-200 dark:border-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-zinc-800">
                    <h3 className="text-xs font-black text-slate-800 dark:text-zinc-200 flex items-center gap-2">
                      <span className="text-sm">📢</span>
                      <span>معايير وزارة التربية وتحديثات المنهاج السوري</span>
                    </h3>
                    <span className="text-[9px] font-extrabold text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-md">تعليم عالي</span>
                  </div>

                  <div className="space-y-3 text-xs font-sans">
                    <div className="space-y-1">
                      <div className="flex gap-1.5 items-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                        <h4 className="font-extrabold text-[11px] text-slate-800 dark:text-zinc-200">آلية التصفير والمطابقة للأسئلة المؤتمتة للبكلوريا</h4>
                      </div>
                      <p className="text-[10px] text-slate-450 dark:text-zinc-400 leading-normal pr-3">
                        توزيع الـ 40 سؤالاً للبكالوريا العلمي وتكامل الأفرع من المتطابقات والخيارات المضللة مع تحديد نسب متزنة للمجموع الكلي للعلامة القصوى (600 درجة).
                      </p>
                    </div>

                    <div className="space-y-1 pt-2 border-t border-gray-100 dark:border-zinc-800/80">
                      <div className="flex gap-1.5 items-center">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#FFBD2E]"></span>
                        <h4 className="font-extrabold text-[11px] text-slate-800 dark:text-zinc-200">صياغة ترويسة الامتحان المعتمدة بالمدارس</h4>
                      </div>
                      <p className="text-[10px] text-slate-450 dark:text-zinc-400 leading-normal pr-3">
                        يجب إرفاق ترويسة المدرسة الرسمية، المدرس، وتدوين صندوق معلومات الطالب الثلاثي في الجانب العلوي مع تظليل الفروع الدراسية قبل الطباعة.
                      </p>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {activeTab === 1 && (
            <div className="no-print">
              <ExamGenerator
                subjects={subjects}
                questionBank={questionBank}
                onExamGenerated={handleExamGenerated}
                isLoading={isGenerating}
                setIsLoading={setIsGenerating}
              />
            </div>
          )}

          {activeTab === 2 && (
            <div className="no-print">
              <QuestionBankView
                questions={questionBank}
                subjects={uniqueSubjectsList}
                onAddQuestion={handleAddQuestion}
                onUpdateQuestion={handleUpdateQuestion}
                onDeleteQuestion={handleDeleteQuestion}
                onToggleArchive={handleToggleArchive}
              />
            </div>
          )}

          {activeTab === 3 && (
            <div className="no-print">
              <BubbleSheetView currentExam={currentExam} />
            </div>
          )}

          {activeTab === 4 && (
            <div className="no-print">
              <ImportQuestionsView
                onQuestionsImported={handleQuestionsImported}
                subjectsList={uniqueSubjectsList}
                existingQuestions={questionBank}
                onLogAction={logAction}
              />
            </div>
          )}

          {activeTab === 5 && (
            <div className="no-print">
              <SubjectsManager
                subjects={subjects}
                onAddSubject={handleAddSubject}
                onAddUnit={handleAddUnit}
                onDeleteSubject={handleDeleteSubject}
              />
            </div>
          )}

          {activeTab === 6 && (
            /* PRINT PREVIEW tab holds both Exam Questions preview & Answer keys toggle */
            <div>
              <PrintPreview
                exam={currentExam}
                settings={settings}
                onBack={() => setActiveTab(0)}
              />
            </div>
          )}

          {activeTab === 7 && (
            <div className="no-print">
              <SettingsView
                settings={settings}
                onUpdateSettings={setSettings}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
                auditLogs={auditLogs}
                onResetApp={handleResetAppToZero}
              />
            </div>
          )}

        </main>
      </div>

      {/* 3. Footer Copyright Credits (no-print) */}
      <footer className="no-print py-6 text-center text-xs text-slate-400 dark:text-slate-600 border-t border-slate-150 dark:border-slate-800 transition">
        <span>© {new Date().getFullYear()} صانع الاختبارات السوري الشامل. مخصص لمدرسي الشهادتين الإعدادية والثانوية العامة.</span>
      </footer>

    </div>
  );
}
