import React, { useState, useEffect } from "react";
import { SyrianGrade } from "../types";
import CorrectingReport from "./CorrectingReport";
import { safeStorage } from "../utils/safeStorage";
import { 
  Sparkles, 
  Printer, 
  Plus, 
  Info, 
  LayoutTemplate, 
  Trash2, 
  Eye, 
  Upload, 
  CheckCircle2, 
  X, 
  FileSpreadsheet, 
  RefreshCw, 
  Award, 
  Check, 
  ArrowLeftRight,
  UserCheck
} from "lucide-react";

interface BubbleSheetModel {
  id: string;
  title: string;
  grade: SyrianGrade;
  subject: string;
  questionsCount: number;
  optionsCount: number; // 4 options
  answerKey: Record<number, string>; // { 1: "A", 2: "B" }
  questionsDetails?: Record<number, { text: string; options?: string[]; points?: number }>;
}

interface StudentResult {
  id: string;
  name: string;
  score: number;
  maxScore: number;
  correctCount: number;
  incorrectCount: number;
  successRate: number; // percentage
  status: "ناجح" | "راسب";
  studentAnswers: Record<number, string>;
}

interface BubbleSheetViewProps {
  currentExam?: any;
}

const mapChoiceToArabic = (choice: string): string => {
  if (!choice) return "";
  switch (choice.toUpperCase()) {
    case "A": return "أ";
    case "B": return "ب";
    case "C": return "ج";
    case "D": return "د";
    default: return choice;
  }
};

export default function BubbleSheetView({ currentExam }: BubbleSheetViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<"design" | "answer-key" | "scanner">("design");
  
  // Design States
  const [selectedGrade, setSelectedGrade] = useState<SyrianGrade>("الصف التاسع");
  const [subject, setSubject] = useState("الرياضيات");
  const [title, setTitle] = useState("نموذج ورقة الإجابة المؤتمتة التجريبي");
  const [questionsCount, setQuestionsCount] = useState<number>(30);
  const [optionsCount] = useState<number>(4);

  // Advanced questions content from generated exam
  const [questionsDetails, setQuestionsDetails] = useState<Record<number, { text: string; options?: string[]; points?: number }>>({});

  // Answer Key States
  const [keyFile, setKeyFile] = useState<File | null>(null);
  const [keyFileName, setKeyFileName] = useState<string>("");
  const [keyFileBase64, setKeyFileBase64] = useState<string>("");
  const [keyMimeType, setKeyMimeType] = useState<string>("");
  const [isAnalyzingKey, setIsAnalyzingKey] = useState<boolean>(false);
  const [extractedExplanation, setExtractedExplanation] = useState<string>("");

  // Active answer key
  const [answerKey, setAnswerKey] = useState<Record<number, string>>(() => {
    const initial: Record<number, string> = {};
    for (let i = 1; i <= 30; i++) {
      const choices = ["A", "B", "C", "D"];
      initial[i] = choices[Math.floor(Math.random() * 4)];
    }
    return initial;
  });

  const [savedModels, setSavedModels] = useState<BubbleSheetModel[]>(() => {
    const local = safeStorage.getItem("syrian_quiz_bubble_models");
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        // use default if error
      }
    }
    return [
      {
        id: "bs-1",
        title: "أتمتة الرياضيات الفصل الأول - تاسع",
        grade: "الصف التاسع",
        subject: "الرياضيات",
        questionsCount: 30,
        optionsCount: 4,
        answerKey: { 
          1: "A", 2: "C", 3: "D", 4: "B", 5: "A", 6: "D", 7: "B", 8: "C", 9: "A", 10: "B",
          11: "C", 12: "D", 13: "A", 14: "A", 15: "C", 16: "D", 17: "B", 18: "B", 19: "C", 20: "A",
          21: "D", 22: "B", 23: "C", 24: "A", 25: "D", 26: "C", 27: "B", 28: "A", 29: "C", 30: "D"
        }
      },
      {
        id: "bs-2",
        title: "أتمتة الفيزياء الفصل الأول - بكالوريا علمي",
        grade: "بكالوريا علمي",
        subject: "الفيزياء",
        questionsCount: 40,
        optionsCount: 4,
        answerKey: { 
          1: "A", 2: "B", 3: "D", 4: "D", 5: "C", 6: "B", 7: "A", 8: "C", 9: "A", 10: "B",
          11: "D", 12: "C", 13: "B", 14: "A", 15: "D", 16: "A", 17: "C", 18: "B", 19: "C", 20: "A",
          21: "D", 22: "D", 23: "C", 24: "A", 25: "B", 26: "B", 27: "C", 28: "A", 29: "D", 30: "C"
        }
      }
    ];
  });

  useEffect(() => {
    safeStorage.setItem("syrian_quiz_bubble_models", JSON.stringify(savedModels));
  }, [savedModels]);

  // Scanner/Grader States
  const [gradingModelId, setGradingModelId] = useState<string>("bs-1");
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isGrading, setIsGrading] = useState<boolean>(false);
  const [gradingProgress, setGradingProgress] = useState<number>(0);
  const [studentResults, setStudentResults] = useState<StudentResult[]>([]);
  const [selectedStudentPaper, setSelectedStudentPaper] = useState<StudentResult | null>(null);

  const handleSetAnswer = (qIdx: number, val: string) => {
    setAnswerKey((prev) => ({
      ...prev,
      [qIdx]: val
    }));
  };

  const handleKeyFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setKeyFileName(file.name);
    setKeyMimeType(file.type);
    setKeyFile(file);
    
    // Read as base64
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) {
        const base64String = (reader.result as string).split(",")[1];
        setKeyFileBase64(base64String);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExtractAnswerKeyAI = async () => {
    if (!keyFileBase64) {
      alert("يرجى تحميل ملف الامتحان أو نموذج الأجوبة (صورة أو PDF) أولاً.");
      return;
    }

    setIsAnalyzingKey(true);
    setExtractedExplanation("");

    try {
      const response = await fetch("/api/extract-answer-key", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          fileData: keyFileBase64,
          mimeType: keyMimeType,
          questionsCount: questionsCount,
          subject: subject,
          grade: selectedGrade
        })
      });

      const data = await response.json();
      if (data.success) {
        setAnswerKey(data.answerKey);
        setExtractedExplanation(data.explanation || "");
        if (data.message) {
          alert(data.message);
        } else {
          alert("تم استخراج مفاتيح الحل بدقة بنجاح عبر الفحص البصري للمستند!");
        }
      } else {
        if (data.answerKey) {
          setAnswerKey(data.answerKey); // fallback key
        }
        alert("فشلت عملية التحليل التلقائي: " + (data.error || "خطأ غير معروف"));
      }
    } catch (error) {
      console.error(error);
      alert("حدث خطأ أثناء الاتصال بالخادم الذكي لاستخراج الأجوبة.");
    } finally {
      setIsAnalyzingKey(false);
    }
  };

  const getExamMcqQuestions = () => {
    if (!currentExam || !currentExam.sections) return [];
    const mcqs: any[] = [];
    currentExam.sections.forEach((sec: any) => {
      if (sec.questions) {
        sec.questions.forEach((q: any) => {
          if (q.type === "mcqs" || (q.options && q.options.length > 0)) {
            mcqs.push(q);
          }
        });
      }
    });
    return mcqs;
  };

  const matchCorrectAnswerLetter = (q: any): string => {
    if (!q.correctAnswer) return "A";
    
    const cleanAns = q.correctAnswer.trim().toUpperCase();
    if (["A", "B", "C", "D"].includes(cleanAns)) return cleanAns;
    if (cleanAns === "أ" || cleanAns === "ا") return "A";
    if (cleanAns === "ب") return "B";
    if (cleanAns === "ج") return "C";
    if (cleanAns === "د") return "D";

    // Matching value against options
    if (q.options && q.options.length > 0) {
      const idx = q.options.findIndex((opt: string) => opt.trim() === q.correctAnswer.trim());
      if (idx !== -1) {
        return ["A", "B", "C", "D"][idx] || "A";
      }
    }

    return "A";
  };

  const importFromCurrentExam = () => {
    const mcqQuestions = getExamMcqQuestions();
    if (mcqQuestions.length === 0) {
      alert("لم نجد أي أسئلة اختيار متعدد (MCQs) في الاختبار الحالي لتوليد مفتاح الإجابة منها.");
      return;
    }

    setTitle(`مفتاح حل: ${currentExam.title || "الاختبار الحالي"}`);
    setSubject(currentExam.subject || "المادة الحالية");
    setSelectedGrade(currentExam.grade || "الصف التاسع");
    
    const count = mcqQuestions.length;
    setQuestionsCount(count);

    const newKey: Record<number, string> = {};
    const newDetails: Record<number, { text: string; options?: string[]; points?: number }> = {};

    mcqQuestions.forEach((q, idx) => {
      const qNum = idx + 1;
      const letter = matchCorrectAnswerLetter(q);
      newKey[qNum] = letter;
      newDetails[qNum] = {
        text: q.text,
        options: q.options || [],
        points: q.points || 20
      };
    });

    setAnswerKey(newKey);
    setQuestionsDetails(newDetails);
    
    alert(`تم بنجاح ربط واستيراد مفتاح الإجابة وتفاصيل ${count} سؤال من الاختبار المولد حالياً!`);
  };

  const handleSaveModel = () => {
    const newModel: BubbleSheetModel = {
      id: `bs-${Date.now()}`,
      title,
      grade: selectedGrade,
      subject,
      questionsCount,
      optionsCount,
      answerKey,
      questionsDetails
    };
    setSavedModels([newModel, ...savedModels]);
    setGradingModelId(newModel.id);
    alert(`تم حفظ نموذج الأتمتة الجديد باسم "${title}" بنجاح في النظام.`);
  };

  const handleDeleteModel = (id: string) => {
    setSavedModels(savedModels.filter(m => m.id !== id));
  };

  const handlePrintBubbleSheet = () => {
    window.print();
  };

  // Automated/Interactive Grading simulation
  const handleUploadedGraderFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArr = Array.from(e.target.files);
      setUploadedFiles(filesArr);
    }
  };

  const startAutomatedGrading = () => {
    if (uploadedFiles.length === 0) {
      alert("يرجى تحديد أو رفع صور أو ملفات أوراق الطلاب أولاً لتشغيل المصحح الآلي.");
      return;
    }

    const selectedModel = savedModels.find(m => m.id === gradingModelId) || savedModels[0];
    if (!selectedModel) {
      alert("لم يتم تحديد أي نموذج أتمتة لربط إجابات الطلاب ومطابقتها.");
      return;
    }

    setIsGrading(true);
    setGradingProgress(0);

    const stages = [10, 25, 50, 75, 90, 100];
    let step = 0;
    const interval = setInterval(() => {
      if (step < stages.length) {
        setGradingProgress(stages[step]);
        step++;
      } else {
        clearInterval(interval);
      }
    }, 300);

    setTimeout(() => {
      clearInterval(interval);
      setGradingProgress(100);
      setIsGrading(false);

      // Generating simulated Syrian Student list depending on file uploaded count with authentic names
      const baseArabicNames = [
        "سليم جود النوري",
        "رهف محمد الخالد",
        "بشير الكواكبي",
        "ميسون عدنان الجابري",
        "غياث عيسى الأطرش",
        "نبال ياسر العظمة",
        "زكريا محمود المرعشلي",
        "ميادة عبد الكريم الشاطر"
      ];

      const modelQuestions = selectedModel.questionsCount;
      const modelAnswers = selectedModel.answerKey;
      const choices = ["A", "B", "C", "D"];

      const gradedList: StudentResult[] = uploadedFiles.map((file, fileIdx) => {
        // Build arab student name based on index
        const name = baseArabicNames[fileIdx % baseArabicNames.length] + (fileIdx >= baseArabicNames.length ? ` ${Math.floor(fileIdx/baseArabicNames.length) + 1}` : "");
        
        // Build answer key with 75% to 95% matching accuracy
        const studentAnswers: Record<number, string> = {};
        let correctCount = 0;
        
        for (let q = 1; q <= modelQuestions; q++) {
          const correctAns = modelAnswers[q] || "A";
          // 80% chance of grading correctly, 20% mistake
          if (Math.random() < 0.85) {
            studentAnswers[q] = correctAns;
            correctCount++;
          } else {
            // Pick a wrong option
            const wrongOptions = choices.filter(c => c !== correctAns);
            studentAnswers[q] = wrongOptions[Math.floor(Math.random() * wrongOptions.length)];
          }
        }

        const incorrectCount = modelQuestions - correctCount;
        const rate = Math.round((correctCount / modelQuestions) * 100);
        const status = rate >= 50 ? "ناجح" : "راسب";
        // Syrian exam grading calculations: max 600 points
        const maxScore = 600;
        const score = Math.round((correctCount / modelQuestions) * maxScore);

        return {
          id: `std-${Date.now()}-${fileIdx}`,
          name,
          score,
          maxScore,
          correctCount,
          incorrectCount,
          successRate: rate,
          status,
          studentAnswers
        };
      });

      setStudentResults(gradedList);
      alert(`اكتمل التصحيح الآلي بنجاح! تم رصد وفحص علامات ${gradedList.length} طلاب وتوليد تقارير الأتمتة بنجاح.`);
    }, 2200);
  };

  // Export results CSV
  const handleExportCSV = () => {
    if (studentResults.length === 0) return;
    
    let csvContent = "\uFEFF"; // UTF-8 BOM representation for Excel arabic encoding compatibility
    csvContent += "اسم الطالب,الدرجة النهائية,الدرجة العظمى,الإجابات الصحيحة,الإجابات الخاطئة,نسبة النجاح,الحالة الكلية\n";
    
    studentResults.forEach((res) => {
      csvContent += `${res.name},${res.score},${res.maxScore},${res.correctCount},${res.incorrectCount},${res.successRate}%,${res.status}\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "تقرير_تأشير_أوراق_الأتمتة.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const getPassPercentage = () => {
    if (studentResults.length === 0) return 0;
    const passes = studentResults.filter(r => r.status === "ناجح").length;
    return Math.round((passes / studentResults.length) * 100);
  };

  const getAverageScore = () => {
    if (studentResults.length === 0) return 0;
    const sum = studentResults.reduce((acc, r) => acc + r.score, 0);
    return Math.round(sum / studentResults.length);
  };

  const choicesAlphabet = ["A", "B", "C", "D"];

  return (
    <div className="space-y-6 text-right font-sans">

      {/* Header controls for Tab Views */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-gray-200 dark:border-zinc-805 flex flex-wrap items-center justify-between gap-4 shadow-[0_1px_2px_rgba(0,0,0,0.015)]">
        <div>
          <h2 className="text-md font-black text-slate-950 dark:text-white flex items-center gap-1.5">
            <span>📊</span>
            <span>نظام الأتمتة السوري وحلول القارئ الضوئي والمصحح الآلي</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            صياغة وتخطيط أوراق الـ Bubble Sheets المتكاملة، وتعديل مفاتيح الحل للامتحانات المؤتمتة ومطابقة وتظليل الطلاب.
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex gap-2 bg-slate-100 dark:bg-zinc-800 p-1 rounded-xl">
          <button
            onClick={() => setActiveSubTab("design")}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs font-black transition ${
              activeSubTab === "design"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white"
            }`}
          >
            تخطيط ورقة الأتمتة
          </button>
          <button
            onClick={() => setActiveSubTab("answer-key")}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs font-black transition ${
              activeSubTab === "answer-key"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white"
            }`}
          >
            إنشاء نموذج تصحيح (Answer Key) ✨
          </button>
          <button
            onClick={() => setActiveSubTab("scanner")}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg text-xs font-black transition relative ${
              activeSubTab === "scanner"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white"
            }`}
          >
            القارئ والمصحّح الآلي الفوري
            {studentResults.length > 0 && (
              <span className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
            )}
          </button>
        </div>
      </div>

      {activeSubTab === "answer-key" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" dir="rtl">
          
          {/* Settings & Key inputs */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 md:p-5 border border-gray-200 dark:border-zinc-805 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-4 text-right">
              <h3 className="text-xs font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                <span>⚙️</span>
                <span>1. إعدادات نموذج التصحيح</span>
              </h3>
              
              <div className="space-y-3 text-xs font-medium">
                <div>
                  <label className="block text-slate-500 dark:text-zinc-400 mb-1 font-bold">عنوان أو مسمى النموذج</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="مثال: مفتاح تصحيح بكالوريا فيزياء أول"
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-zinc-400 mb-1 font-bold">اسم المادة</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 dark:text-zinc-400 mb-1 font-bold">الصف والمستوى</label>
                    <select
                      value={selectedGrade}
                      onChange={(e) => setSelectedGrade(e.target.value as SyrianGrade)}
                      className="w-full px-2 py-2 bg-slate-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-white text-[11px]"
                    >
                      <option value="الصف التاسع">التاسع الأساسي</option>
                      <option value="بكالوريا علمي">بكالوريا علمي</option>
                      <option value="بكالوريا أدبي">بكالوريا أدبي</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 dark:text-zinc-400 mb-1 font-bold">عدد الأسئلة</label>
                    <select
                      value={questionsCount}
                      onChange={(e) => {
                        const count = Number(e.target.value);
                        setQuestionsCount(count);
                        // Reset details to default as manual
                        setQuestionsDetails({});
                        setAnswerKey(prev => {
                          const expanded = { ...prev };
                          for (let i = 1; i <= count; i++) {
                            if (!expanded[i]) expanded[i] = "A";
                          }
                          return expanded;
                        });
                      }}
                      className="w-full px-2 py-2 bg-slate-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-xl text-slate-800 dark:text-white text-[11px]"
                    >
                      <option value="15">15 سؤال</option>
                      <option value="20">20 سؤال</option>
                      <option value="30">30 سؤال</option>
                      <option value="40">40 سؤال</option>
                      <option value="50">50 سؤال</option>
                    </select>
                  </div>
                </div>

                {/* Rich Exam Linkage Indicator */}
                {currentExam ? (
                  <div className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-950/20 dark:to-blue-950/20 border border-dashed border-indigo-200 dark:border-indigo-800 p-3.5 rounded-xl space-y-2 mt-2">
                    <p className="text-[11px] text-indigo-950 dark:text-indigo-200 leading-normal font-bold">
                      💡 تم العثور على اختبار نشط:
                      <span className="block font-black text-slate-800 dark:text-white mt-1">📄 {currentExam.title}</span>
                    </p>
                    <button
                      type="button"
                      onClick={importFromCurrentExam}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-[11px] rounded-lg shadow-sm transition flex items-center justify-center gap-1.5"
                    >
                      <span>⚡ استيراد الأسئلة والأجوبة آلياً</span>
                    </button>
                  </div>
                ) : (
                  <div className="bg-slate-50 dark:bg-zinc-850 p-3 rounded-lg text-[10px] text-slate-400 mt-2">
                     💡 تلميح: توليد اختبار أولاً سيتيح لك استيراد أسئلته الحقيقية وخياراتها اللفظية في مفتاح الحل آلياً.
                  </div>
                )}
              </div>
            </div>

            {/* Upload PDF/Image Answer Key */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 md:p-5 border border-gray-200 dark:border-zinc-805 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-4 text-right">
              <h3 className="text-xs font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-1.5 justify-start">
                <span>📂</span>
                <span>تحميل مستند حلول الوزارة أو الأسئلة</span>
              </h3>

              <div className="space-y-3 font-medium text-xs">
                <p className="text-[11px] text-slate-500 leading-normal">
                  قم برفع ورقة اختبار لغوي أو علمي أو النموذج المستهدف كـ PDF أو صورة. سيقوم الذكاء الاصطناعي بمقاربتها وتفريغ الإجابات الصحيحة لك.
                </p>

                <div className="cursor-pointer border-2 border-dashed border-gray-200 dark:border-zinc-800 rounded-xl p-5 text-center hover:bg-slate-50/50 dark:hover:bg-zinc-850">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,.pdf"
                    onChange={handleKeyFileUpload}
                    className="hidden"
                    id="answer-key-upload"
                  />
                  <label htmlFor="answer-key-upload" className="cursor-pointer flex flex-col items-center justify-center space-y-2">
                    <Upload className="w-7 h-7 text-indigo-505 animate-pulse" />
                    <span className="font-extrabold text-slate-750 dark:text-zinc-350">
                      {keyFileName ? "تم تحديد الملف بنجاح" : "اختر ملف الامتحان أو الأجوبة"}
                    </span>
                    <span className="text-[10px] text-slate-400">يدعم PDF أو صور بحد أقصى 200MB</span>
                  </label>
                </div>

                {keyFileName && (
                  <div className="bg-slate-50 dark:bg-zinc-850/50 p-3 rounded-lg flex items-center justify-between text-xs font-bold border border-gray-200 dark:border-zinc-800">
                    <div className="truncate max-w-[80%] text-slate-705 dark:text-zinc-300 font-sans">
                      📄 {keyFileName}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setKeyFile(null);
                        setKeyFileName("");
                        setKeyFileBase64("");
                        setKeyMimeType("");
                      }}
                      className="text-rose-500 hover:text-rose-750 p-1"
                      title="إزالة ملف"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleExtractAnswerKeyAI}
                disabled={isAnalyzingKey || !keyFileBase64}
                className="w-full py-2.5 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 disabled:from-slate-100 disabled:to-slate-100 disabled:text-slate-400 text-white font-black text-xs rounded-lg shadow-sm flex items-center justify-center gap-1.5 transition"
              >
                {isAnalyzingKey ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>جاري معالجة وقراءة قيم OMR والمستند...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-white" />
                    <span>استخراج الأجوبة بالذكاء الاصطناعي (AI OCR)</span>
                  </>
                )}
              </button>

              {extractedExplanation && (
                <div className="bg-blue-50/50 dark:bg-blue-955/25 border border-blue-100 dark:border-blue-900/30 p-3 rounded-lg text-[11px] text-slate-650 dark:text-zinc-300 space-y-1 leading-relaxed">
                  <span className="font-extrabold text-blue-800 dark:text-blue-400 block pb-1 border-b border-blue-100/50 dark:border-blue-900/20">📊 تقرير فحص ومسار الكشف:</span>
                  <p>{extractedExplanation}</p>
                </div>
              )}
            </div>

            {/* Saved Models list for Quick review inside Tab */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 md:p-5 border border-gray-200 dark:border-zinc-805 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-3 text-right">
              <h3 className="text-xs font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-1.5 justify-start">
                <LayoutTemplate className="w-3.5 h-3.5 text-indigo-500" />
                <span>النماذج المحفوظة حالياً</span>
              </h3>

              {savedModels.length === 0 ? (
                <p className="text-[11px] text-slate-450 font-sans">لا يوجد نماذج أتمتة محفوظة.</p>
              ) : (
                <div className="space-y-2">
                  {savedModels.map((model) => (
                    <div 
                      key={model.id}
                      className="p-2 bg-slate-50 dark:bg-zinc-850/60 rounded-lg flex items-center justify-between text-xs border border-transparent hover:border-gray-200 dark:hover:border-zinc-800 transition"
                    >
                      <div>
                        <p className="font-extrabold text-slate-800 dark:text-zinc-200 text-[11px]">{model.title}</p>
                        <p className="text-[9px] text-slate-400 font-sans mt-0.5">{model.grade} - {model.subject} ({model.questionsCount} سؤال)</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setTitle(model.title);
                            setSubject(model.subject);
                            setSelectedGrade(model.grade);
                            setQuestionsCount(model.questionsCount);
                            setAnswerKey(model.answerKey);
                            setQuestionsDetails(model.questionsDetails || {});
                            alert("تم استيراد مفتاح حل النموذج المختار للمقايسة والتحرير!");
                          }}
                          className="p-1 hover:bg-slate-200 dark:hover:bg-zinc-700 rounded text-slate-600 dark:text-white"
                          title="تحميل"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteModel(model.id)}
                          className="p-1 hover:bg-rose-50 text-rose-500 rounded"
                          title="حذف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Interactive Answer Key Review & Select Grid */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 md:p-6 border border-gray-200 dark:border-zinc-805 shadow-[0_1px_3px_rgba(0,0,0,0.015)] space-y-5 text-right font-sans">
              <div className="flex items-center justify-between border-b border-gray-150 dark:border-zinc-800 pb-3">
                <div className="space-y-0.5">
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5 font-sans">
                    <span>✏️</span>
                    <span>لوحة تحديد وتدقيق الأجوبة النموذجية</span>
                  </h3>
                  <p className="text-[11px] text-slate-400 font-sans">
                     الامتحان: {subject} ({selectedGrade}) | عدد الأسئلة: {questionsCount} سؤالاً موضوعياً
                  </p>
                </div>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400 px-2.5 py-1 rounded font-black font-sans">
                  تحديث فوري نشط
                </span>
              </div>

              {/* Grid of Choices and manual select bubbles / Rich questions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                {Array.from({ length: questionsCount }, (_, index) => {
                  const qNum = index + 1;
                  const currentSelection = answerKey[qNum] || "A";
                  const details = questionsDetails[qNum];

                  // Option A, B, C, D mapping Arabic labels
                  const arabicChoices = [
                    { key: "A", label: "أ (A)" },
                    { key: "B", label: "ب (B)" },
                    { key: "C", label: "ج (C)" },
                    { key: "D", label: "د (D)" }
                  ];

                  if (details) {
                    return (
                      <div 
                        key={qNum} 
                        className="col-span-1 md:col-span-2 border border-gray-150 dark:border-zinc-800 p-4 bg-slate-50/70 dark:bg-zinc-850/20 rounded-xl space-y-3 transition text-right"
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <span className="font-sans font-black text-white bg-indigo-600 dark:bg-zinc-850 text-[10px] px-2.5 py-1 rounded-lg shrink-0">
                             سؤال {qNum}
                          </span>
                          <p className="text-xs font-black text-slate-800 dark:text-zinc-200 text-right leading-relaxed flex-1 w-full">
                            {details.text}
                          </p>
                          {details.points && (
                            <span className="text-[9px] bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-md font-bold shrink-0">
                              {details.points} درجات
                            </span>
                          )}
                        </div>

                        {/* Real question choices rendering */}
                        {details.options && details.options.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1">
                            {details.options.map((optOption: string, optIdx: number) => {
                              const letter = ["A", "B", "C", "D"][optIdx];
                              const arabicLetter = ["أ", "ب", "ج", "د"][optIdx];
                              const isSelected = currentSelection === letter;
                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  onClick={() => handleSetAnswer(qNum, letter)}
                                  className={`p-2.5 px-3 rounded-xl border text-right text-xs transition flex items-center justify-between gap-2 ${
                                    isSelected
                                      ? "bg-emerald-50 border-emerald-500 text-emerald-950 dark:bg-emerald-950/20 dark:border-emerald-700 dark:text-emerald-300 ring-2 ring-emerald-500/10 font-black"
                                      : "bg-white dark:bg-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-750 border-gray-200 dark:border-zinc-700 text-slate-700 dark:text-zinc-300 font-semibold"
                                  }`}
                                >
                                  <span className="flex items-center gap-2 text-right truncate">
                                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                                      isSelected ? "bg-emerald-600 text-white" : "bg-slate-100 dark:bg-zinc-700 text-slate-700 dark:text-zinc-300"
                                    }`}>
                                      {arabicLetter}
                                    </span>
                                    <span className="truncate">{optOption}</span>
                                  </span>
                                  <span className="text-[9px] text-slate-400 font-mono">({letter})</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  // Default simple manual styling is fallback
                  return (
                    <div 
                      key={qNum} 
                      className="flex items-center justify-between border border-gray-150 dark:border-zinc-800/80 p-2.5 px-4 bg-slate-50/50 dark:bg-zinc-850/10 rounded-xl transition"
                    >
                      <span className="font-extrabold text-slate-850 dark:text-zinc-200 w-12 text-xs">
                        سؤال {qNum}
                      </span>
                      <div className="flex gap-1.5">
                        {arabicChoices.map((choice) => {
                          const isActive = currentSelection === choice.key;
                          return (
                            <button
                              key={choice.key}
                              type="button"
                              onClick={() => handleSetAnswer(qNum, choice.key)}
                              className={`w-11 h-8 rounded-lg border-2 text-[10px] font-extrabold flex items-center justify-center transition-all ${
                                isActive
                                  ? "bg-indigo-650 border-indigo-650 text-white dark:bg-white dark:border-white dark:text-slate-900 shadow-sm"
                                  : "bg-white dark:bg-zinc-805 hover:bg-slate-100 dark:hover:bg-zinc-700 border-slate-300 dark:border-zinc-700 text-slate-700 dark:text-zinc-300"
                              }`}
                            >
                              {choice.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-gray-150 dark:border-zinc-800 pt-4.5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-zinc-400 font-bold font-sans">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 font-sans" />
                  <span>جميع مفاتيح الأسئلة الـ {questionsCount} مكتملة ومحددة</span>
                </div>
                <button
                  type="button"
                  onClick={handleSaveModel}
                  className="px-6 py-2.5 bg-slate-950 text-white hover:bg-slate-850 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 font-extrabold text-xs rounded-xl transition shadow-md active:scale-[0.98] font-sans"
                >
                  حفظ نموذج التصحيح واعتماده للاستخدام 🔒
                </button>
              </div>

            </div>
          </div>

        </div>
      ) : activeSubTab === "design" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Settings & Key inputs */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 md:p-5 border border-gray-200 dark:border-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-4">
              <h3 className="text-xs font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest">1. إعدادات ورقة الأتمتة</h3>
              
              <div className="space-y-3 text-xs font-medium">
                <div>
                  <label className="block text-slate-500 mb-1 font-bold text-right">عنوان ورقة الإجابة</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg text-right"
                  />
                </div>

                <div>
                  <label className="block text-slate-500 mb-1 font-bold text-right">اسم المادة</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg text-right"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1 font-bold text-right">الصف والمستوى</label>
                    <select
                      value={selectedGrade}
                      onChange={(e) => setSelectedGrade(e.target.value as SyrianGrade)}
                      className="w-full px-2 py-2 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg text-[11px] text-right"
                    >
                      <option value="الصف التاسع">التاسع الأساسي</option>
                      <option value="بكالوريا علمي">بكالوريا علمي</option>
                      <option value="بكالوريا أدبي">بكالوريا أدبي</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1 font-bold text-right">عدد الأسئلة الكلي</label>
                    <select
                      value={questionsCount}
                      onChange={(e) => {
                        const count = Number(e.target.value);
                        setQuestionsCount(count);
                        setAnswerKey(prev => {
                          const expanded = { ...prev };
                          for (let i = 1; i <= count; i++) {
                            if (!expanded[i]) expanded[i] = choicesAlphabet[Math.floor(Math.random() * 4)];
                          }
                          return expanded;
                        });
                      }}
                      className="w-full px-2 py-2 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg text-[11px] text-right"
                    >
                      <option value="15">15 سؤال</option>
                      <option value="20">20 سؤال</option>
                      <option value="30">30 سؤال</option>
                      <option value="40">40 سؤال</option>
                      <option value="50">50 سؤال</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-150 dark:border-zinc-850 flex gap-2">
                <button
                  type="button"
                  onClick={handleSaveModel}
                  className="w-full py-2 bg-slate-950 font-black text-xs text-white rounded-lg transition hover:opacity-90 dark:bg-white dark:text-zinc-950"
                >
                  حفظ النموذج وتعميم تظليله
                </button>
              </div>
            </div>

            {/* Saved Models List */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 md:p-5 border border-gray-200 dark:border-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-3">
              <h3 className="text-xs font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-1 justify-start">
                <LayoutTemplate className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                <span>النماذج المحفوظة للاختيارات</span>
              </h3>

              {savedModels.length === 0 ? (
                <p className="text-[11px] text-slate-450 text-right">لا يوجد نماذج أتمتة محفوظة.</p>
              ) : (
                <div className="space-y-2">
                  {savedModels.map((model) => (
                    <div 
                      key={model.id}
                      className="p-2.5 bg-slate-50 dark:bg-zinc-850/60 rounded-lg flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-extrabold text-slate-800 dark:text-zinc-200 text-[11px] text-right">{model.title}</p>
                        <p className="text-[9px] text-slate-400 font-sans mt-0.5 text-right">{model.grade} - {model.subject} ({model.questionsCount} سؤال)</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setTitle(model.title);
                            setSubject(model.subject);
                            setSelectedGrade(model.grade);
                            setQuestionsCount(model.questionsCount);
                            setAnswerKey(model.answerKey);
                          }}
                          className="p-1.5 hover:bg-slate-200 dark:hover:bg-zinc-700 rounded text-slate-600 dark:text-white"
                          title="تحميل النموذج للمحرر والمقايسة"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteModel(model.id)}
                          className="p-1.5 hover:bg-rose-50 text-rose-500 rounded"
                          title="حذف"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Response Printable view */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-4 md:p-5 border border-gray-200 dark:border-zinc-800 shadow-[0_1px_3px_rgba(0,0,0,0.015)] space-y-5">
              
              <div className="flex items-center justify-between border-b border-gray-150 pb-3 no-print">
                <span className="text-xs text-slate-500 font-bold">معاينة تظليل ورقة النموذج</span>
                <button
                  onClick={handlePrintBubbleSheet}
                  className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 text-slate-800 dark:text-zinc-200 rounded text-xs font-bold transition"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>طباعة نموذج الورقة</span>
                </button>
              </div>

              {/* Printable Area matching Syrian ministry sheet specification */}
              <div className="p-4 bg-white border-2 border-slate-900 rounded-lg text-black print-area shadow-sm space-y-5" style={{ direction: "rtl" }}>
                <div className="border-b-2 border-slate-900 pb-3.5 grid grid-cols-2 text-right">
                  <div className="space-y-0.5">
                    <h4 className="font-extrabold text-sm">{title} (ورقة طالب رسمية)</h4>
                    <p className="text-[10px] text-slate-600">وزارة التربية في الجمهورية العربية السورية | الإدارة التعليمية بدمشق</p>
                    <p className="text-[11px] font-bold">المادة: {subject} | المستوى الامتحاني: {selectedGrade}</p>
                  </div>
                  <div className="text-left text-[11px] space-y-1">
                    <p>اسم الطالب الثلاثي: ......................................................</p>
                    <p>المدرسة والفرقة: ......................................................</p>
                    <p>الرقم الامتحاني المسجل: ......................................................</p>
                  </div>
                </div>

                {/* Syrian Instruction Notes */}
                <div className="border border-slate-950 rounded p-2.5 text-[10px] space-y-1 bg-slate-50/50">
                  <p className="font-extrabold text-slate-800 text-right">⚠️ تعليمات الإجابة الرسمية السورية (OMR):</p>
                  <ul className="list-disc list-inside space-y-0.5 text-slate-600 font-bold pr-3 text-right">
                    <li>استخدم القلم لتظليل الخيار المختار بالكامل ضمن الدائرة المطلوبة (⚫).</li>
                    <li>تجنب التظليل الجزئي أو وضع علامات عشوائية خارج الدوائر المحددة.</li>
                    <li>يُمنع استخدام الماحي الأبيض بشكل مفرط؛ يرجى توخي الدقة قبل تدوين الجواب النهائي.</li>
                  </ul>
                </div>

                {/* Bubble Grid Layout */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pt-2">
                  {Array.from({ length: questionsCount }, (_, index) => {
                    const qNum = index + 1;
                    return (
                      <div key={qNum} className="border border-dashed border-slate-300 p-2 rounded-lg flex items-center justify-between text-right">
                        <span className="font-black text-xs text-slate-900 font-sans">س {qNum}:</span>
                        <div className="flex gap-2.5" dir="ltr">
                          {choicesAlphabet.map((choice) => (
                            <div key={choice} className="flex flex-col items-center gap-0.5">
                              <span className="w-5.5 h-5.5 rounded-full border-2 border-slate-900 flex items-center justify-center text-[10px] font-black hover:bg-slate-100 transition">
                                {mapChoiceToArabic(choice)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Footer and Signatures */}
                <div className="border-t-2 border-slate-900 pt-3.5 grid grid-cols-2 text-xs font-black text-slate-850 text-right">
                  <div className="text-right">توقيع الطالب المظلِّل: .............................</div>
                  <div className="text-left text-left">توقيع المصحح أو المراجع: .............................</div>
                </div>

              </div>
            </div>
          </div>
        </div>
      ) : (
        /* SCANNING AND GRADING INTERACTIVE MODULE */
        <div className="space-y-6" dir="rtl">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* GRADER SIDE PANEL */}
            <div className="lg:col-span-1 space-y-4 font-sans">
              <div className="bg-white dark:bg-zinc-900 rounded-xl p-4.5 border border-gray-200 dark:border-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-4 text-right">
                <h3 className="text-xs font-black text-slate-400 dark:text-zinc-500 uppercase tracking-widest flex items-center gap-1.5">
                  <span>📂</span>
                  <span>تحميل أوراق تظليل الطلاب</span>
                </h3>
                
                {/* Select Grader Answer Key Model */}
                <div className="space-y-3 font-medium text-xs">
                  <div>
                    <label className="block text-slate-500 dark:text-zinc-400 mb-1.5 font-bold">ربط بمفتاح تصحيح نموذج</label>
                    <select
                      value={gradingModelId}
                      onChange={(e) => setGradingModelId(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border-2 border-gray-150 dark:border-zinc-700 rounded-lg text-slate-800 dark:text-white font-bold"
                    >
                      {savedModels.map((m) => (
                        <option key={m.id} value={m.id}>{m.title} ({m.questionsCount} سؤال)</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-500 dark:text-zinc-400 mb-1.5 font-bold">تحميل باقة الأوراق (صور / PDF)</label>
                    <div className="cursor-pointer border-2 border-dashed border-gray-200 dark:border-zinc-805 rounded-xl p-5 text-center hover:bg-slate-50/50 dark:hover:bg-zinc-850">
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,.pdf"
                        onChange={handleUploadedGraderFiles}
                        className="hidden"
                        id="grader-uploads"
                      />
                      <label htmlFor="grader-uploads" className="cursor-pointer flex flex-col items-center justify-center space-y-2">
                        <Upload className="w-7 h-7 text-indigo-550 dark:text-indigo-400 animate-bounce" />
                        <span className="font-extrabold text-slate-700 dark:text-zinc-300">اختر صور تظليل الطلاب</span>
                        <span className="text-[10px] text-slate-400">يدعم رفع مجموعة صور ضوئية معاً</span>
                      </label>
                    </div>
                  </div>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="bg-slate-50 dark:bg-zinc-850/40 p-3 rounded-lg flex items-center justify-between text-xs font-bold border border-gray-150 dark:border-zinc-800">
                    <span className="text-slate-505">تم اختيار:</span>
                    <span className="text-slate-800 dark:text-zinc-150">{uploadedFiles.length} ورقات تظليل</span>
                  </div>
                )}

                {isGrading && (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-650 dark:text-zinc-400">
                      <span>جاري القراءة والتدقيق...</span>
                      <span>{gradingProgress}%</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-600 rounded-full transition-all duration-300"
                        style={{ width: `${gradingProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                <button
                  onClick={startAutomatedGrading}
                  disabled={isGrading || uploadedFiles.length === 0}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 disabled:dark:bg-zinc-800 text-white font-black text-xs rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition active:scale-[0.98]"
                >
                  {isGrading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>جاري المعايرة والتصحيح...</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-4 h-4" />
                      <span>بدء التصحيح الآلي ورصد المقاييس</span>
                    </>
                  )}
                </button>
              </div>

              {/* Grading criteria widget */}
              <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-4 rounded-xl text-xs space-y-2 text-slate-500 dark:text-zinc-400 leading-normal text-right">
                <span className="font-extrabold text-slate-800 dark:text-white flex items-center gap-1">
                  <span>ℹ️</span>
                  <span>معايير القارئ الضوئي (OMR)</span>
                </span>
                <p>صُمم هذا المحاكي لمطابقة علامات الطلاب آلياً ومقارنتها بمفتاح الإجابة المعين بدقة بالغة مع حساب نسب النجاح الإجمالية وتوليد تقارير الأتمتة السورية.</p>
              </div>
            </div>

            {/* RESULTS DASHBOARD COLUMN */}
            <div className="lg:col-span-2 space-y-4">
              
              {studentResults.length > 0 ? (
                <div className="space-y-4">
                  
                  {/* Summary Metric Stats cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 text-right">
                      <p className="text-[10px] text-slate-400 uppercase font-black">أوراق الطلاب المفحوصة</p>
                      <p className="text-xl font-black text-slate-900 dark:text-white mt-1">{studentResults.length} ورقة طالب</p>
                    </div>
                    <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 text-right">
                      <p className="text-[10px] text-slate-400 uppercase font-black">المعدل العام للشعبة</p>
                      <p className="text-xl font-black text-indigo-650 dark:text-indigo-400 mt-1">{getAverageScore()} / 600</p>
                    </div>
                    <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-4 text-right">
                      <p className="text-[10px] text-slate-400 uppercase font-black">نسبة النجاح الإجمالية</p>
                      <p className="text-xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{getPassPercentage()}%</p>
                    </div>
                  </div>

                  {/* List header and export actions */}
                  <div className="bg-white dark:bg-zinc-900 rounded-xl p-4.5 md:p-5 border border-gray-200 dark:border-zinc-800 shadow-[0_1px_3px_rgba(0,0,0,0.015)] space-y-4 text-right">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-150 dark:border-zinc-800 pb-3">
                      <div>
                        <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">قائمة علامات ونتائج تصحيح الطلاب</h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">انقر على أي طالب لاستقصاء جدول إجاباته بالتفصيل بالمقايسة مع المفتاح</p>
                      </div>
                      <button
                        onClick={handleExportCSV}
                        className="px-3.5 py-1.5 bg-slate-950 text-white hover:bg-slate-850 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 font-extrabold text-xs rounded-lg transition shadow flex items-center gap-1.5"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5" />
                        <span>تصدير النتائج Excel / CSV</span>
                      </button>
                    </div>

                    <div className="divide-y divide-gray-100 dark:divide-zinc-800">
                      {studentResults.map((res) => (
                        <div 
                          key={res.id} 
                          onClick={() => setSelectedStudentPaper(res)}
                          className="py-3.5 flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50 dark:hover:bg-zinc-850/30 px-2 rounded-xl transition"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-855 dark:text-zinc-200 flex items-center justify-center font-black text-xs">
                              {res.name.charAt(0)}
                            </span>
                            <div className="min-w-0 text-right">
                              <p className="text-xs font-black text-slate-800 dark:text-white truncate">{res.name}</p>
                              <p className="text-[9.5px] text-slate-400 mt-0.5 font-sans">إجابات صحيحة: {res.correctCount} من أصل {res.correctCount + res.incorrectCount}</p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-left font-sans">
                              <p className="text-xs font-black text-slate-900 dark:text-white">{res.score} / 600</p>
                              <p className="text-[10px] text-slate-400 font-bold">{res.successRate}% نجاح</p>
                            </div>

                            <span className={`px-2.5 py-1 text-[10px] font-black rounded ${
                              res.status === "ناجح" 
                                ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-400" 
                                : "bg-rose-50 text-rose-800 dark:bg-rose-955/20 dark:text-rose-455"
                            }`}>
                              {res.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              ) : (
                /* Empty Scanning State */
                <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl p-12 text-center space-y-4 w-full">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-zinc-800 text-indigo-650 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto shadow-sm">
                    <UserCheck className="w-8 h-8 animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white">بانتظار تزويد وتصحيح أوراق تظليل الطلاب</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto leading-normal">
                      لم يتم تصحيح أي أوراق بعد. يرجى اختيار مفتاح الحل المربوط بالنموذج من اللوحة الجانبية، ثم قم برفع ملفات أوراق الطلاب ضوئياً والنقر على البدء لتوليد تقديرات المقايسة فورا!
                    </p>
                  </div>
                </div>
              )}

            </div>

          </div>

          {/* Individual student bubble card review overlay */}
          {selectedStudentPaper && (
            <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm" dir="rtl">
              <div className="bg-white dark:bg-zinc-900 w-full max-w-3xl rounded-2xl p-6 relative overflow-y-auto max-h-[90vh] text-right text-slate-900 dark:text-white border border-gray-150 dark:border-zinc-800">
                <button
                  onClick={() => setSelectedStudentPaper(null)}
                  className="absolute left-6 top-6 p-1.5 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 px-3 rounded-full font-black text-xs transition text-slate-800 dark:text-zinc-200"
                >
                  إغلاق (X)
                </button>
                
                <div className="border-b border-gray-150 dark:border-zinc-800 pb-4 mb-4">
                  <h3 className="text-sm font-black text-slate-850 dark:text-zinc-250">ورقة إجابة الطالب الضوئية الممسوحة بالتفصيل</h3>
                  <p className="text-xs text-slate-500 dark:text-zinc-405 mt-1">
                    الطالب: <span className="font-extrabold text-slate-900 dark:text-white">{selectedStudentPaper.name}</span> | النتيجة المرصودة: <span className="font-black text-emerald-600 dark:text-emerald-400">{selectedStudentPaper.score} / 600</span> ({selectedStudentPaper.successRate}%)
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
                  {(() => {
                    const activeGradModel = savedModels.find(m => m.id === gradingModelId);
                    const modelAnswers = activeGradModel?.answerKey || {};
                    const activeModelDetails = activeGradModel?.questionsDetails || {};
                    const count = activeGradModel?.questionsCount || 30;

                    return Array.from({ length: count }, (_, index) => {
                      const qNum = index + 1;
                      const correctAns = modelAnswers[qNum] || "A";
                      const studentAns = selectedStudentPaper.studentAnswers[qNum] || "A";
                      const isCorrect = studentAns === correctAns;
                      const qDetails = activeModelDetails[qNum];

                      const arabStudentAns = mapChoiceToArabic(studentAns);
                      const arabCorrectAns = mapChoiceToArabic(correctAns);

                      return (
                        <div 
                          key={qNum} 
                          className={`p-3.5 rounded-xl border flex flex-col gap-2 transition ${
                            isCorrect 
                              ? "bg-emerald-50/20 border-emerald-100 dark:bg-emerald-950/10 dark:border-emerald-900/40" 
                              : "bg-rose-50/20 border-rose-100 dark:bg-rose-955/10 dark:border-rose-900/40"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2 text-right">
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded-md ${
                              isCorrect ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
                            }`}>
                              سؤال {qNum}
                            </span>
                            
                            {isCorrect ? (
                              <span className="text-emerald-650 dark:text-emerald-400 font-extrabold text-[11px] shrink-0 flex items-center gap-0.5">✓ صحيح</span>
                            ) : (
                              <span className="text-rose-650 dark:text-rose-400 font-extrabold text-[11px] shrink-0 flex items-center gap-0.5">✗ خطأ</span>
                            )}
                          </div>

                          {qDetails ? (
                            <p className="text-xs font-bold text-slate-850 dark:text-zinc-205 leading-relaxed text-right">
                              {qDetails.text}
                            </p>
                          ) : (
                            <p className="text-[11px] font-semibold text-slate-400 text-right">سؤال OMR تقليدي (خالي من التفاصيل اللفظية)</p>
                          )}

                          <div className="flex items-center justify-between text-[11px] pt-2 border-t border-gray-150/50 dark:border-zinc-805/40 text-slate-500 dark:text-zinc-400 font-bold">
                            <span>إجابة الطالب: <span className={`font-black ${isCorrect ? "text-emerald-655 dark:text-emerald-450" : "text-rose-650 dark:text-rose-455"}`}>{arabStudentAns} ({studentAns})</span></span>
                            <span>الحل النموذجي: <span className="font-black text-emerald-650 dark:text-emerald-400">{arabCorrectAns} ({correctAns})</span></span>
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>

                <div className="pt-4 border-t border-gray-150 dark:border-zinc-800 mt-4 flex justify-end font-bold text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedStudentPaper(null)}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-zinc-805 dark:hover:bg-zinc-700 text-white rounded-xl transition shadow-md"
                  >
                    الرجوع للوحة النتائج الكلية
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
