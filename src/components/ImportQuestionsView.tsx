import React, { useState, useRef, useEffect } from "react";
import { QuestionBankItem, QuestionType } from "../types";
import { 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Play, 
  RefreshCw, 
  X, 
  Edit, 
  PlusCircle, 
  Trash2, 
  CheckSquare, 
  Square,
  Sparkles,
  Layers,
  FileCheck,
  AlertCircle,
  HelpCircle,
  Pencil,
  Eye,
  Type,
  ToggleLeft,
  Text,
  Calculator,
  Compass,
  FileCode,
  Check
} from "lucide-react";

interface ImportQuestionsViewProps {
  onQuestionsImported: (qs: QuestionBankItem[]) => void;
  subjectsList: string[];
  existingQuestions: QuestionBankItem[];
  onLogAction?: (type: string, description: string) => void;
}

export default function ImportQuestionsView({ 
  onQuestionsImported, 
  subjectsList, 
  existingQuestions = [],
  onLogAction
}: ImportQuestionsViewProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pastedText, setPastedText] = useState("");
  const [extractedQuestions, setExtractedQuestions] = useState<any[]>([]);
  const [previewSubject, setPreviewSubject] = useState(subjectsList[0] || "الرياضيات");
  const [previewGrade, setPreviewGrade] = useState("الصف التاسع");
  const [targetType, setTargetType] = useState("auto");
  
  // Interactive View States
  const [activePreviewIndex, setActivePreviewIndex] = useState<number | null>(null);

  // Selection states
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelected(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelected(e.target.files[0]);
    }
  };

  const handleFileSelected = (file: File) => {
    const maxLimit = 300 * 1024 * 1024; // 300MB
    if (file.size > maxLimit) {
      alert("عذراً، حجم هذا الملف يتجاوز الحد الأقصى البالغ 300 ميغابايت. يرجى اختيار ملف أصغر حجماً لتفادي تعليق الذاكرة.");
      return;
    }
    setSelectedFile(file);
    
    // Autofill simulated input depending on name patterns to produce rich custom questions
    const fileName = file.name.toLowerCase();
    if (fileName.includes("فيزياء") || fileName.includes("physics")) {
      setPreviewSubject("الفيزياء");
      setPreviewGrade("بكالوريا علمي");
    } else if (fileName.includes("كيمياء") || fileName.includes("chemistry")) {
      setPreviewSubject("الكيمياء");
      setPreviewGrade("بكالوريا علمي");
    } else if (fileName.includes("عربي") || fileName.includes("arabic") || fileName.includes("أدب")) {
      setPreviewSubject("اللغة العربية");
    }
  };

  // Automated duplicate checker
  const isDuplicateOfExisting = (text: string) => {
    const cleanText = (t: string) => (t || "").trim().toLowerCase().replace(/\s+/g, "");
    const testText = cleanText(text);
    return existingQuestions.some(q => 
      cleanText(q.text) === testText || 
      cleanText(q.text).includes(testText) || 
      testText.includes(cleanText(q.text))
    );
  };

  const readFileAsBase64 = (file: File): Promise<{ base64Data: string; mimeType: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const base64Data = result?.split(",")[1] || "";
        const mimeType = file.type || "application/octet-stream";
        resolve({ base64Data, mimeType });
      };
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(file);
    });
  };

  const handleStartImport = async () => {
    if (!selectedFile && !pastedText.trim()) {
      alert("يرجى اختيار ملف (PDF/صورة) أو لصق نص لتبدأ معالجة القارئ الضوئي الذكي.");
      return;
    }

    setIsProcessing(true);
    setProgress(10);

    // Dynamic progress simulation while waiting for the server
    let currentProgress = 10;
    const progressInterval = setInterval(() => {
      if (currentProgress < 90) {
        currentProgress += Math.floor(Math.random() * 8) + 2;
        if (currentProgress > 90) currentProgress = 90;
        setProgress(currentProgress);
      }
    }, 305);

    try {
      let fileData = "";
      let mimeType = "";

      if (selectedFile) {
        currentProgress = 25;
        setProgress(25);
        const fileResult = await readFileAsBase64(selectedFile);
        fileData = fileResult.base64Data;
        mimeType = fileResult.mimeType;
      }

      currentProgress = 40;
      setProgress(40);

      const response = await fetch("/api/extract-questions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          text: pastedText,
          fileData,
          mimeType,
          subject: previewSubject,
          grade: previewGrade,
          targetType
        })
      });

      if (!response.ok) {
        throw new Error("فشلت الاستجابة من الخادم المركزي.");
      }

      const result = await response.json();
      
      clearInterval(progressInterval);
      setProgress(100);
      
      if (result.success && result.questions && result.questions.length > 0) {
        setExtractedQuestions(result.questions);
        setSelectedIndices(Array.from({ length: result.questions.length }, (_, i) => i));
        setActivePreviewIndex(0); // Select first question immediately
        
        if (onLogAction) {
          onLogAction(
            "استيراد أسئلة",
            `تم بنجاح استخلاص عدد ${result.questions.length} سؤال ذكي من مادة ${previewSubject} من ملف: "${selectedFile ? selectedFile.name : 'نص ملصق'}"`
          );
        }
      } else {
        alert(result.error || "عذراً، لم نتمكن من استخلاص أي أسئلة صالحة للمنهاج السوري من هذا المستند. يرجى مراجعة محتواه أو محاولة رفع ملف أوضح به نصوص قابلة للتعرف عليها.");
      }
    } catch (err: any) {
      clearInterval(progressInterval);
      console.error("Error during import:", err);
      alert(`عذراً، حدث خطأ أثناء تنفيذ القراءة الضوئية المتقدمة: ${err.message || err}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleToggleSelect = (idx: number) => {
    setSelectedIndices(prev => 
      prev.includes(idx) ? prev.filter(i => i !== idx) : [...prev, idx]
    );
  };

  const handleToggleSelectAll = () => {
    if (selectedIndices.length === extractedQuestions.length) {
      setSelectedIndices([]);
    } else {
      setSelectedIndices(Array.from({ length: extractedQuestions.length }, (_, i) => i));
    }
  };

  const handleDeleteSingle = (idx: number) => {
    const updated = extractedQuestions.filter((_, i) => i !== idx);
    setExtractedQuestions(updated);
    // adjust selected indices
    setSelectedIndices(prev => prev.filter(i => i !== idx).map(i => i > idx ? i - 1 : i));
    
    // Adjust active preview index
    if (activePreviewIndex === idx) {
      if (updated.length > 0) {
        setActivePreviewIndex(Math.max(0, idx - 1));
      } else {
        setActivePreviewIndex(null);
      }
    } else if (activePreviewIndex !== null && activePreviewIndex > idx) {
      setActivePreviewIndex(activePreviewIndex - 1);
    }
  };

  const handleDeleteSelected = () => {
    const updated = extractedQuestions.filter((_, i) => !selectedIndices.includes(i));
    setExtractedQuestions(updated);
    setSelectedIndices([]);
    setActivePreviewIndex(updated.length > 0 ? 0 : null);
    alert("تم حذف جميع الأسئلة المستوردة المحددة بنجاح.");
  };

  const handleMergeDuplicate = (idx: number) => {
    alert(`تم دمج السؤال وتأكيد تواجد نظيره في بنك الأسئلة الرئيسي للمادة ${previewSubject}.`);
    handleDeleteSingle(idx);
  };

  // Helper to update specific extracted question properties on-the-fly
  const updateExtractedQuestion = (idx: number, fields: Partial<any>) => {
    setExtractedQuestions(prev => {
      const copy = [...prev];
      if (copy[idx]) {
        copy[idx] = { ...copy[idx], ...fields };
      }
      return copy;
    });
  };

  const handleSaveSelectedToBank = () => {
    if (selectedIndices.length === 0) {
      alert("يرجى تحديد سؤال واحد على الأقل للاستيراد والحفظ.");
      return;
    }

    const qsToSave = extractedQuestions.filter((_, i) => selectedIndices.includes(i));
    
    const formatted: QuestionBankItem[] = qsToSave.map((q, idx) => ({
      id: `ext-${Date.now()}-${idx}`,
      text: q.text,
      type: q.type || "essay",
      options: q.options || (q.type === "mcqs" ? ["خيار أ", "خيار ب", "خيار ج", "خيار د"] : undefined),
      correctAnswer: q.correctAnswer || "تحدد لاحقاً",
      answerGuideline: q.answerGuideline || "تقييم عام للخطوات والمبرهنات المكتوبة والتعليلات",
      points: Number(q.points) || 40,
      difficulty: q.difficulty || "متوسط",
      subject: previewSubject,
      grade: previewGrade as any,
      dateAdded: new Date().toISOString().split("T")[0]
    }));

    onQuestionsImported(formatted);
    
    // Clear state
    setExtractedQuestions([]);
    setSelectedIndices([]);
    setSelectedFile(null);
    setPastedText("");
    setActivePreviewIndex(null);
    
    alert(`تم حفظ عدد ${formatted.length} أسئلة في بنك المادة الرئيسي بنجاح!`);
  };

  // Auto-fill active index when extractedQuestions has elements
  useEffect(() => {
    if (extractedQuestions.length > 0 && activePreviewIndex === null) {
      setActivePreviewIndex(0);
    }
  }, [extractedQuestions, activePreviewIndex]);

  // Question Type display helper matching exact styling
  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case "mcqs": return "اختيار من متعدد";
      case "true_false": return "صح أو خطأ";
      case "fill_blanks": return "ملء الفراغات";
      case "problems": return "مسألة حسابية";
      case "explain": return "تعليل وتفسير";
      case "essay": return "سؤال مقالي";
      case "matching": return "توصيل / مطابقة";
      case "ordering": return "ترتيب أزمنة وتواريخ";
      case "deduction": return "استنتاج وتحليل";
      case "image_based": return "مبني على صورة";
      default: return "سرد عام";
    }
  };

  // Question Type details representation generator
  const getQuestionTypeIcon = (type: string) => {
    switch (type) {
      case "mcqs": return <Layers className="w-3.5 h-3.5" />;
      case "true_false": return <ToggleLeft className="w-3.5 h-3.5" />;
      case "fill_blanks": return <Type className="w-3.5 h-3.5" />;
      case "problems": return <Calculator className="w-3.5 h-3.5" />;
      case "explain": return <HelpCircle className="w-3.5 h-3.5" />;
      case "essay": return <FileText className="w-3.5 h-3.5" />;
      default: return <Sparkles className="w-3.5 h-3.5" />;
    }
  };

  // Active question safety check
  const activeQ = activePreviewIndex !== null ? extractedQuestions[activePreviewIndex] : null;

  return (
    <div className="space-y-6 text-right">
      
      {/* Dynamic Intro Card styled with high density */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200 dark:border-zinc-805 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-2">
        <div className="flex justify-between items-center">
          <h2 className="text-md font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span className="text-sm">📥</span>
            <span>نظام الاستيراد وقارئ المخطوطات والأسئلة (Advanced OCR Engine Workspace)</span>
          </h2>
          <span className="text-[10px] font-extrabold bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 px-2 py-0.5 rounded">
            لوحة المعاينة التفاعلية والمراجعة
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          استخراج فوري وشامل للاسئلة والحلول من المستندات الرقمية والملفات مع إمكانية مراجعة، تعديل، وتبديل "نمط وصنف القياس" لكل سؤال تفاعلياً قبل النشر.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* RIGHT COLUMN: FILE LOAD CONTROLS */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-zinc-900 p-4.5 rounded-xl border border-gray-200 dark:border-zinc-800 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4">
            <h3 className="text-xs font-black text-slate-400 dark:text-zinc-500 uppercase tracking-wider">تحميل الملفات والمستندات</h3>
            
            {/* Subject and grade selector BEFORE loading */}
            <div className="space-y-3 font-medium text-xs">
              <div>
                <label className="block text-slate-500 mb-1.5 font-bold">المادة المسترجعة</label>
                <select
                  value={previewSubject}
                  onChange={(e) => setPreviewSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg text-xs font-bold"
                >
                  {subjectsList.map((s, i) => (
                    <option key={i} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1.5 font-bold">الصف والمرحلة التعليمية</label>
                <select
                  value={previewGrade}
                  onChange={(e) => setPreviewGrade(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg text-xs font-bold"
                >
                  <option value="الصح التاسع">الصف التاسع الإعدادي</option>
                  <option value="بكالوريا علمي">بكالوريا علمي</option>
                  <option value="بكالوريا أدبي">بكالوريا أدبي</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 mb-1.5 font-bold">نوع الأسئلة المراد استيرادها</label>
                <select
                  value={targetType}
                  onChange={(e) => setTargetType(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg text-xs font-bold"
                >
                  <option value="auto">استخلاص تلقائي متكامل (Auto)</option>
                  <option value="mcqs">اختيار من متعدد (اختر الإجابة الصحيحة)</option>
                  <option value="true_false">صح أو خطأ</option>
                  <option value="essay">أسئلة مقالية تعبيرية</option>
                  <option value="ordering">ترتيب أزمنة وتواريخ (من الأقدم للأحدث)</option>
                  <option value="explain">علل وفسر ما يلي</option>
                  <option value="count">عدّد واذكر البنود</option>
                  <option value="describe">اشرح بالتفصيل</option>
                  <option value="compare">قارن بين المفاهيم</option>
                </select>
              </div>
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`cursor-pointer border-2 border-dashed rounded-xl p-6 text-center transition flex flex-col items-center justify-center space-y-3 ${
                dragActive
                  ? "bg-slate-50 border-slate-900 dark:bg-zinc-850 dark:border-zinc-200"
                  : "bg-gray-50/50 border-gray-300 dark:bg-zinc-905 dark:border-zinc-800 hover:border-slate-400 dark:hover:border-zinc-650"
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.pdf,.txt,image/jpeg,image/png,image/webp,image/tiff,image/heic"
                onChange={handleFileChange}
                className="hidden"
              />
              {selectedFile ? (
                <>
                  <FileText className="w-10 h-10 text-rose-500 animate-bounce" />
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-slate-800 dark:text-zinc-200 text-xs truncate max-w-[200px]">{selectedFile.name}</h4>
                    <p className="text-[10px] text-slate-400">{(selectedFile.size / 1024 / 1024).toFixed(2)} ميغابايت</p>
                  </div>
                </>
              ) : (
                <>
                  <UploadCloud className="w-8 h-8 text-slate-400" />
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-slate-800 dark:text-zinc-200 text-xs">اسحب الملف وأفلته هنا</h4>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      يدعم ملفات PDF، ومستندات وصور JPG, PNG, WEBP, TIFF, HEIC حتى 300MB.
                    </p>
                  </div>
                </>
              )}
            </div>

            {/* Past Text Field */}
            <div className="space-y-2">
              <label className="block text-slate-500 text-xs font-bold">أو صف أو الصق نصاً يدوياً</label>
              <textarea
                rows={3}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="الصق نص قصائد، أسئلة كتابية، مراجعات عامة أو حلول لتجزئتها..."
                className="w-full text-xs p-3.5 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg text-right font-medium"
              />
            </div>

            {/* Start Button */}
            <button
              onClick={handleStartImport}
              disabled={isProcessing}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-black text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>معالجة ضوئية...</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span>بدء الاستخراج والتعرف (OCR)</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* LEFT COLUMN: SPLIT-SCREEN INTERACTIVE PREVIEW & QUESTIONS BANK VERIFIER */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Processing Screen */}
          {isProcessing && (
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-12 border border-gray-250 dark:border-zinc-800/80 text-center flex flex-col items-center justify-center space-y-4 shadow-[0_1px_2px_rgba(0,0,0,0.015)]">
              <div className="relative">
                <RefreshCw className="w-12 h-12 text-blue-600 animate-spin" />
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold font-mono">
                  {progress}%
                </span>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-slate-800 dark:text-zinc-200 text-sm">جاري مراجعة توافق المخطط وقراءة الصور بالذكاء الاصطناعي</p>
                <p className="text-xs text-slate-450 dark:text-zinc-500">تمهيد محرك القراءة الضوئية المتقدم للغة العربية والمنهاج السوري المعتمد.</p>
              </div>
              <div className="w-full max-w-sm bg-gray-100 dark:bg-zinc-800 h-2 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
              </div>
              <p className="text-[10px] text-slate-400 font-mono tracking-wider">سعة المعالجة: مستقر دمشق ومراكز الوزارة</p>
            </div>
          )}

          {/* If not processing and no questions loaded */}
          {!isProcessing && extractedQuestions.length === 0 && (
            <div className="bg-white dark:bg-zinc-900 rounded-xl p-16 border border-gray-200 dark:border-zinc-800 text-center flex flex-col items-center justify-center space-y-3 shadow-[0_1px_2px_rgba(0,0,0,0.01)]">
              <FileCheck className="w-12 h-12 text-slate-300" />
              <div className="space-y-1">
                <h4 className="font-extrabold text-xs text-slate-500">منطقة معاينة الأسئلة فارغة حالياً</h4>
                <p className="text-[11px] text-slate-400">يرجى رفع ملف PDF أو صورة والضغط على زر الاستخراج لمراجعة الأسئلة وتعديل أصناف الأستاذ قبل الحفظ ببنك الأسئلة.</p>
              </div>
            </div>
          )}

          {/* ACTIVE SPLIT-SCREEN WORKSPACE */}
          {!isProcessing && extractedQuestions.length > 0 && (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              
              {/* SUB-COLUMN 1: QUESTIONS LIST CONTROLLER (xl:col-span-5) */}
              <div className="xl:col-span-5 space-y-3 bg-white dark:bg-zinc-900 p-4.5 rounded-xl border border-gray-200 dark:border-zinc-800 shadow-sm">
                
                <div className="flex flex-col gap-2.5 pb-3.5 border-b border-gray-100 dark:border-zinc-850">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-slate-800 dark:text-zinc-200">الأسئلة المستوردة ({extractedQuestions.length})</span>
                    <span className="text-[10px] text-slate-400 font-bold">انقر للتعديل والمعاينة تفاعلياً</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      onClick={handleToggleSelectAll}
                      className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-slate-700 dark:text-zinc-300 rounded-lg text-[10px] font-black transition"
                    >
                      {selectedIndices.length === extractedQuestions.length ? (
                        <>
                          <Square className="w-3.5 h-3.5 text-slate-400" />
                          <span>إلغاء المحددين</span>
                        </>
                      ) : (
                        <>
                          <CheckSquare className="w-3.5 h-3.5 text-blue-600" />
                          <span>تحديد الكل ({extractedQuestions.length})</span>
                        </>
                      )}
                    </button>

                    {selectedIndices.length > 0 && (
                      <button
                        onClick={handleDeleteSelected}
                        className="flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-150 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 rounded-lg text-[10px] font-black transition"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>حذف المحددين ({selectedIndices.length})</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Vertical interactive items list */}
                <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
                  {extractedQuestions.map((q, idx) => {
                    const isSelected = selectedIndices.includes(idx);
                    const isActive = activePreviewIndex === idx;
                    const isDup = isDuplicateOfExisting(q.text || "");

                    return (
                      <div
                        key={idx}
                        onClick={() => setActivePreviewIndex(idx)}
                        className={`group text-right p-3 rounded-lg border cursor-pointer transition-all space-y-2 relative ${
                          isActive
                            ? "bg-blue-50/50 border-blue-500 dark:bg-blue-950/10 dark:border-blue-700 shadow-sm"
                            : "bg-slate-50/50 border-gray-150 hover:bg-slate-50 hover:border-gray-300 dark:bg-zinc-905 dark:border-zinc-850 dark:hover:bg-zinc-850/40"
                        }`}
                      >
                        {/* Selector arrow indicator for active state */}
                        {isActive && (
                          <div className="absolute left-[-2px] top-1/2 -translate-y-1/2 w-1.5 h-7 bg-blue-600 dark:bg-blue-400 rounded-r-md"></div>
                        )}

                        <div className="flex items-start justify-between gap-1.5">
                          <div className="flex items-center gap-2">
                            {/* Checkbox button stops propagation to not trigger select active item */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleSelect(idx);
                              }}
                              className="text-slate-400 dark:text-zinc-500 hover:text-blue-600"
                            >
                              {isSelected ? (
                                <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                              ) : (
                                <Square className="w-4 h-4" />
                              )}
                            </button>
                            <span className="text-[10px] font-mono font-black text-slate-400">
                              #{(idx + 1).toString().padStart(2, "0")}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                            {isDup && (
                              <span className="text-[8px] font-black bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 px-1 py-0.5 rounded border border-amber-200/50">
                                مكرر
                              </span>
                            )}
                            <span className="text-[9px] font-extrabold bg-blue-50 text-blue-700 dark:bg-zinc-800 dark:text-zinc-300 px-1.5 py-0.5 rounded">
                              {getQuestionTypeLabel(q.type || "essay")}
                            </span>
                          </div>
                        </div>

                        {/* Text summary */}
                        <p className="text-xs font-bold text-slate-800 dark:text-zinc-200 line-clamp-2 leading-relaxed pl-2">
                          {q.text || "بدون نص مكتوب..."}
                        </p>

                        <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold border-t border-slate-100 dark:border-zinc-800 pt-1.5">
                          <span>{q.points || 40} درجة</span>
                          <span className="text-[9px] bg-neutral-100 dark:bg-zinc-800 px-1.5 py-0.5 rounded">
                            {q.difficulty || "متوسط"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Bulk DB confirmation card at bottom of list */}
                <div className="pt-3.5 border-t border-gray-150 dark:border-zinc-800 space-y-2">
                  <button
                    onClick={handleSaveSelectedToBank}
                    className="w-full py-2.5 bg-slate-900 border border-slate-900 hover:opacity-90 dark:bg-white dark:text-zinc-950 font-black text-xs text-white rounded-lg transition shadow flex items-center justify-center gap-1.5"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>حفظ المعتمدة بالبنك ({selectedIndices.length})</span>
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("هل أنت متأكد من رغبتك في مسح الباقة المستخرجة نهائياً؟")) {
                        setExtractedQuestions([]);
                        setSelectedIndices([]);
                        setActivePreviewIndex(null);
                      }
                    }}
                    className="w-full py-1.5 hover:bg-slate-100 dark:hover:bg-zinc-850 rounded-md text-[10px] font-extrabold text-slate-400 hover:text-slate-600 transition"
                  >
                    حذف الباقة المستوردة بالكامل
                  </button>
                </div>

              </div>

              {/* SUB-COLUMN 2: SMART LIVE PREVIEW & INTERACTIVE TYPE WORKSPACE (xl:col-span-7) */}
              <div className="xl:col-span-7 space-y-4">
                
                {activeQ ? (
                  <div className="space-y-4">
                    
                    {/* Workspace Smart Interactive Editor */}
                    <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200 dark:border-zinc-805 shadow-sm space-y-4">
                      
                      <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-850 pb-3">
                        <div className="flex items-center gap-2">
                          <span className="text-base">🛠️</span>
                          <div>
                            <h4 className="text-xs font-black text-slate-900 dark:text-white">أدوات تحرير وصياغة الأسئلة الذكية</h4>
                            <p className="text-[10px] text-slate-400">تعديل المتغيرات، الخيارات، وصنف القياس حياً</p>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteSingle(activePreviewIndex!)}
                          className="flex items-center gap-1 px-2.5 py-1 text-rose-500 hover:bg-rose-50 rounded text-xs font-black transition"
                          title="استبعاد وحذف هذا السؤال من قائمة الاستيراد"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>حذف السؤال {activePreviewIndex! + 1}</span>
                        </button>
                      </div>

                      {/* 1. Dynamic Text editing */}
                      <div className="space-y-1.5">
                        <label className="block text-[11px] font-black text-slate-500 dark:text-zinc-450">نص السؤال المسترجع</label>
                        <textarea
                          rows={3}
                          value={activeQ.text || ""}
                          onChange={(e) => updateExtractedQuestion(activePreviewIndex!, { text: e.target.value })}
                          className="w-full text-xs p-3 bg-slate-50 dark:bg-zinc-850 border border-transparent focus:border-blue-500/50 dark:focus:border-blue-800/40 rounded-lg text-right font-bold leading-relaxed focus:ring-0"
                          placeholder="تعديل نص منطق المسألة أو السؤال..."
                        />
                      </div>

                      {/* 2. LIVE DYNAMIC QUESTION TYPE GRID (The Requested Feature) */}
                      <div className="space-y-2.5 pt-1.5">
                        <div>
                          <label className="block text-[11px] font-black text-slate-500 dark:text-zinc-450 mb-1">
                            تعديل "نمط وصنف السؤال" تفاعلياً (تحديث فوري لمعاينة الورقة)
                          </label>
                          <p className="text-[9px] text-slate-400 mb-2">اضغط على أي نمط امتحاني أدناه لتعديل هيكل السؤال فوراً ومطابقته لمنهج الوزارة:</p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {(["mcqs", "true_false", "fill_blanks", "explain", "problems", "essay", "ordering"] as const).map((typeKey) => {
                            const isSelected = activeQ.type === typeKey;
                            return (
                              <button
                                key={typeKey}
                                onClick={() => {
                                  // Instantly initialize mock options if switching to MCQ
                                  const updatedFields: any = { type: typeKey };
                                  if (typeKey === "mcqs" && (!activeQ.options || activeQ.options.length === 0)) {
                                    updatedFields.options = [
                                      "الخيار الأول الافتراضي",
                                      "الخيار الثاني المكمل",
                                      "الخيار الثالث المحتمل",
                                      "الخيار الرابع الملحق"
                                    ];
                                  }
                                  // Set default answers if none exist
                                  if (typeKey === "true_false" && activeQ.correctAnswer !== "صح" && activeQ.correctAnswer !== "خطأ") {
                                    updatedFields.correctAnswer = "صح";
                                  }
                                  if (typeKey === "ordering" && (!activeQ.correctAnswer || activeQ.correctAnswer.length < 5)) {
                                    updatedFields.correctAnswer = "ترتيب الأحداث: الحدث 1 -> الحدث 2 -> الحدث 3 -> الحدث 4";
                                  }
                                  updateExtractedQuestion(activePreviewIndex!, updatedFields);
                                }}
                                className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs font-extrabold transition-all ${
                                  isSelected
                                    ? "bg-blue-600 border-blue-600 text-white shadow-sm dark:bg-blue-600 dark:border-blue-600"
                                    : "bg-slate-50 hover:bg-slate-100 border-gray-200 text-slate-700 dark:bg-zinc-850 dark:border-zinc-750 dark:text-zinc-200 dark:hover:bg-zinc-800"
                                }`}
                              >
                                {getQuestionTypeIcon(typeKey)}
                                <span>{getQuestionTypeLabel(typeKey)}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 3. DYNAMIC MULTIPLE CHOICE CONFIGURATOR */}
                      {activeQ.type === "mcqs" && (
                        <div className="bg-blue-50/20 dark:bg-zinc-850/50 p-4.5 rounded-xl border border-blue-105/10 dark:border-zinc-800 space-y-3.5">
                          <div className="flex justify-between items-center">
                            <span className="text-[11px] font-black text-blue-600 dark:text-blue-400">تعديل خيارات السؤال الأربعة</span>
                            <span className="text-[9px] text-slate-400">علّم الخيار الدائري المظلل باللون الأخضر لاعتماد الجواب الصحيح</span>
                          </div>

                          <div className="space-y-2 text-xs">
                            {Array.from({ length: 4 }).map((_, optIdx) => {
                              const opts = activeQ.options || ["", "", "", ""];
                              const optVal = opts[optIdx] || `خيار ${optIdx + 1}`;
                              // Check if this option text is current correctAnswer or if letter index matches
                              const letter = ["أ", "ب", "ج", "د"][optIdx];
                              const isCorrect = activeQ.correctAnswer === optVal || activeQ.correctAnswer === letter;

                              return (
                                <div key={optIdx} className="flex gap-2.5 items-center">
                                  {/* Fast set correct answer checkbox bubble */}
                                  <button
                                    onClick={() => {
                                      updateExtractedQuestion(activePreviewIndex!, {
                                        correctAnswer: optVal
                                      });
                                    }}
                                    className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs ring-1 transition ${
                                      isCorrect
                                        ? "bg-emerald-600 ring-emerald-600 text-white"
                                        : "bg-white text-slate-500 ring-gray-300 dark:bg-zinc-800 dark:ring-zinc-700"
                                    }`}
                                    title="تحديد الجواب المعتمد"
                                  >
                                    {letter}
                                  </button>

                                  <input
                                    type="text"
                                    value={optVal}
                                    onChange={(e) => {
                                      const newOpts = [...opts];
                                      newOpts[optIdx] = e.target.value;
                                      
                                      // If we're updating the option which was marked correct, update correctAnswer as well
                                      const finalUpdate: any = { options: newOpts };
                                      if (isCorrect) {
                                        finalUpdate.correctAnswer = e.target.value;
                                      }
                                      updateExtractedQuestion(activePreviewIndex!, finalUpdate);
                                    }}
                                    className="flex-1 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-750 px-2.5 py-1.5 text-xs rounded font-bold"
                                    placeholder={`صياغة تشتيت الخيار ${letter}`}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* 4. DYNAMIC CORRECT ANSWER & SLIDES FORMATTER FOR OTHER TYPES */}
                      {activeQ.type !== "mcqs" && (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                          
                          {/* If true_false, show beautiful easy toggles */}
                          {activeQ.type === "true_false" ? (
                            <div className="col-span-12 space-y-2">
                              <label className="block text-[11px] font-black text-slate-500 dark:text-zinc-450">تحديد الجواب الصحيح</label>
                              <div className="flex gap-3">
                                {["صح", "خطأ"].map((tf) => {
                                  const isSelected = activeQ.correctAnswer === tf;
                                  return (
                                    <button
                                      key={tf}
                                      onClick={() => updateExtractedQuestion(activePreviewIndex!, { correctAnswer: tf })}
                                      className={`flex-1 py-2 rounded-xl text-xs font-black transition border-2 ${
                                        isSelected
                                          ? "bg-emerald-500 border-emerald-500 text-white"
                                          : "bg-slate-50 dark:bg-zinc-850 hover:bg-slate-100 text-slate-600 border-transparent"
                                      }`}
                                    >
                                      {tf === "صح" ? "✓ صح (True)" : "✗ خطأ (False)"}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="md:col-span-6 space-y-1.5">
                                <label className="block text-[11px] font-black text-slate-500 dark:text-zinc-450">الجواب الصحيح في سلم التصحيح</label>
                                <input
                                  type="text"
                                  value={activeQ.correctAnswer || ""}
                                  onChange={(e) => updateExtractedQuestion(activePreviewIndex!, { correctAnswer: e.target.value })}
                                  className="w-full bg-slate-50 dark:bg-zinc-850 border-0 px-2.5 py-2 text-xs rounded font-bold"
                                  placeholder="اكتب المعيار أو العبارة الصحيحة..."
                                />
                              </div>

                              <div className="md:col-span-6 space-y-1.5">
                                <label className="block text-[11px] font-black text-slate-500 dark:text-zinc-450">إرشادات خطوات الحل والتوزيع</label>
                                <input
                                  type="text"
                                  value={activeQ.answerGuideline || ""}
                                  onChange={(e) => updateExtractedQuestion(activePreviewIndex!, { answerGuideline: e.target.value })}
                                  className="w-full bg-slate-50 dark:bg-zinc-850 border-0 px-2.5 py-2 text-xs rounded font-bold"
                                  placeholder="ملاحظات توجيهية للحل الفردي..."
                                />
                              </div>
                            </>
                          )}

                        </div>
                      )}

                      {/* 5. DIFFICULTY AND SCORES TAB REGISTRY */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3.5 border-t border-dashed border-gray-150 dark:border-zinc-850">
                        
                        <div className="space-y-2">
                          <label className="block text-[11px] font-black text-slate-500 dark:text-zinc-450">العلامة الافتراضية المخصصة (درجة)</label>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const currentPts = Number(activeQ.points) || 40;
                                updateExtractedQuestion(activePreviewIndex!, { points: Math.max(10, currentPts - 10) });
                              }}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 rounded font-black text-xs"
                            >
                              -10
                            </button>
                            <input
                              type="number"
                              value={activeQ.points || 40}
                              onChange={(e) => updateExtractedQuestion(activePreviewIndex!, { points: Number(e.target.value) })}
                              className="flex-1 bg-slate-50 dark:bg-zinc-850 border-0 text-center py-1.5 rounded-lg text-xs font-black font-mono"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const currentPts = Number(activeQ.points) || 40;
                                updateExtractedQuestion(activePreviewIndex!, { points: currentPts + 10 });
                              }}
                              className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 rounded font-black text-xs"
                            >
                              +10
                            </button>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="block text-[11px] font-black text-slate-500 dark:text-zinc-450">مستوى قياس الصعوبة</label>
                          <div className="flex bg-slate-50 dark:bg-zinc-850 p-1 rounded-lg border border-transparent gap-1">
                            {["سهل", "متوسط", "صعب"].map((diff) => {
                              const isSelected = activeQ.difficulty === diff;
                              return (
                                <button
                                  key={diff}
                                  type="button"
                                  onClick={() => updateExtractedQuestion(activePreviewIndex!, { difficulty: diff as any })}
                                  className={`flex-1 py-1 text-[10px] font-black rounded-md transition-colors ${
                                    isSelected
                                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-905 shadow-xs"
                                      : "text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                                  }`}
                                >
                                  {diff}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                      </div>

                    </div>

                    {/* DYNAMIC VIRTUAL SYRIAN STUDENT EXAM PAPER PREVIEW */}
                    <div className="bg-orange-50/20 dark:bg-zinc-900 rounded-xl p-5 border border-dashed border-orange-300 dark:border-zinc-800 space-y-4">
                      
                      <div className="flex justify-between items-center pb-2 border-b border-dashed border-orange-200 dark:border-zinc-800">
                        <div className="flex items-center gap-1.5">
                          <span className="text-yellow-500">👁️</span>
                          <span className="text-[11px] font-black text-orange-850 dark:text-orange-450 uppercase">المحاكاة الحية وثبات الورقة الامتحانية للطالب</span>
                        </div>
                        <span className="text-[9px] font-mono text-slate-400">نمذجة A4 الرسمية للطباعة</span>
                      </div>

                      {/* Paper card mockup */}
                      <div className="bg-white dark:bg-zinc-950 p-6 rounded-lg border border-gray-150 dark:border-zinc-850 shadow-xs relative overflow-hidden font-sans text-right text-slate-900 dark:text-white leading-relaxed">
                        
                        {/* Elegant vintage corner marks commonly found on physical exam papers */}
                        <div className="absolute top-0 right-0 w-2 h-2 border-t-2 border-r-2 border-slate-300 dark:border-zinc-80)"/>
                        <div className="absolute top-0 left-0 w-2 h-2 border-t-2 border-l-2 border-slate-300 dark:border-zinc-80)"/>
                        <div className="absolute bottom-0 right-0 w-2 h-2 border-b-2 border-r-2 border-slate-300 dark:border-zinc-80)"/>
                        <div className="absolute bottom-0 left-0 w-2 h-2 border-b-2 border-l-2 border-slate-300 dark:border-zinc-80)"/>

                        {/* Top Watermark Circle design */}
                        <div className="absolute top-3 left-3 opacity-[0.08] dark:opacity-[0.03] pointer-events-none select-none text-2xl font-black">
                          OMR
                        </div>

                        {/* Question details ribbon */}
                        <div className="flex justify-between items-center text-[9px] text-[#2563eb] dark:text-blue-400 font-bold mb-3 bg-blue-50/40 dark:bg-blue-950/20 px-2 py-1 rounded">
                          <span>القسم: {getQuestionTypeLabel(activeQ.type || "essay")}</span>
                          <span className="font-mono bg-[#2563eb] text-white dark:bg-blue-600 px-1.5 rounded-full text-[8px]">
                            {activeQ.points || 40} درجة
                          </span>
                        </div>

                        {/* Question logic */}
                        <div className="space-y-4">
                          <div className="flex items-start gap-1 text-slate-900 dark:text-white leading-relaxed font-black text-xs">
                            <span className="text-blue-600 dark:text-blue-400 font-mono">س{(activePreviewIndex! + 1)}:</span>
                            <span>{activeQ.text || "اكتب نص السؤال..."}</span>
                          </div>

                          {/* Options content depending on types */}
                          {activeQ.type === "mcqs" ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pr-4 pt-1">
                              {(activeQ.options || ["", "", "", ""]).map((opt, optIdx) => {
                                const letter = ["أ", "ب", "ج", "د"][optIdx];
                                const isCorrect = activeQ.correctAnswer === opt || activeQ.correctAnswer === letter;

                                return (
                                  <div
                                    key={optIdx}
                                    className={`flex items-center gap-2.5 p-2 rounded-lg border text-[11px] font-bold ${
                                      isCorrect
                                        ? "bg-emerald-50/50 border-emerald-400 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-400/20"
                                        : "bg-slate-50/20 border-gray-150 dark:bg-zinc-900 dark:border-zinc-850 text-slate-700 dark:text-zinc-300"
                                    }`}
                                  >
                                    <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black border ${
                                      isCorrect
                                        ? "bg-emerald-600 border-emerald-600 text-white"
                                        : "bg-white border-gray-300 dark:bg-zinc-800 dark:border-zinc-700 text-slate-550"
                                    }`}>
                                      {letter}
                                    </span>
                                    <span className="truncate">{opt || "..."}</span>
                                    
                                    {isCorrect && (
                                      <span className="mr-auto inline-block text-[8px] bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 px-1 py-0.2 rounded font-black scale-90">
                                        الحل
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          ) : activeQ.type === "true_false" ? (
                            <div className="flex gap-4 pr-4 pt-1 text-[11px] font-extrabold max-w-xs">
                              {["صح", "خطأ"].map((tf) => {
                                const isCorrect = activeQ.correctAnswer === tf;
                                return (
                                  <div
                                    key={tf}
                                    className={`flex-1 p-2 border-2 rounded-lg flex items-center justify-center gap-1.5 ${
                                      isCorrect
                                        ? "bg-emerald-50/60 border-emerald-400 text-emerald-800 dark:bg-emerald-950/20 dark:border-emerald-700 dark:text-emerald-400"
                                        : "bg-slate-50/30 border-transparent text-slate-400 dark:text-zinc-500"
                                    }`}
                                  >
                                    <span className={`w-4 h-4 rounded-full border flex items-center justify-center ${isCorrect ? "border-emerald-500 text-emerald-600" : "border-slate-300"}`}>
                                      {isCorrect && "✓"}
                                    </span>
                                    <span>{tf}</span>
                                  </div>
                                );
                              })}
                            </div>
                          ) : activeQ.type === "fill_blanks" ? (
                            <div className="pr-4 space-y-2 text-[11px]">
                              <p className="text-slate-400 text-[10px]">مسافة إجابة الطالب المحددة يدوياً:</p>
                              <div className="border border-dashed border-gray-200 dark:border-zinc-800 p-2.5 rounded-md min-h-[36px] bg-slate-50/30 flex items-center">
                                <span className="text-slate-400">.................................................................................</span>
                                {activeQ.correctAnswer && (
                                  <div className="mr-auto ml-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 px-2 py-0.5 rounded text-[9px] font-black">
                                    المفتاح: {activeQ.correctAnswer}
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="pr-4 space-y-2 text-[11px]">
                              <p className="text-slate-450 dark:text-zinc-500 text-[9px] font-bold">هيكل أسطر إجابات ورقة A4 للطلاب (الكتابة بدمشق):</p>
                              <div className="space-y-2 border-t border-dashed border-gray-150 dark:border-zinc-800 pt-2.5 font-bold text-slate-350 dark:text-zinc-600 tracking-wider text-xs">
                                <p className="border-b border-dotted border-gray-300 dark:border-zinc-800 pb-0.5">.........................................................................................................</p>
                                <p className="border-b border-dotted border-gray-300 dark:border-zinc-800 pb-0.5">.........................................................................................................</p>
                                <p className="border-b border-dotted border-gray-300 dark:border-zinc-800 pb-0.5">.........................................................................................................</p>
                              </div>
                              {activeQ.correctAnswer && (
                                <div className="mt-2 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 p-2.5 rounded border border-emerald-100/30 text-[10px]">
                                  <span className="font-extrabold ml-1 leading-normal">سلم التصحيح والحل المتوقع:</span>
                                  <span className="font-medium text-slate-800 dark:text-zinc-300">{activeQ.correctAnswer}</span>
                                </div>
                              )}
                            </div>
                          )}

                        </div>

                        {/* Teacher signature circle sticker on exams */}
                        <div className="flex justify-end pt-2">
                          <span className="text-[8px] text-slate-300 font-mono">اللجنة السورية للامتحانات</span>
                        </div>
                      </div>

                    </div>

                  </div>
                ) : (
                  <div className="bg-white dark:bg-zinc-900 rounded-xl p-16 border border-gray-200 dark:border-zinc-805 text-center flex flex-col items-center justify-center space-y-2">
                    <Eye className="w-12 h-12 text-slate-300" />
                    <h4 className="font-black text-xs text-slate-500">اختر سؤالاً من القائمة الجانبية لتفعيله</h4>
                    <p className="text-[10px] text-slate-400">انقر على أي بطاقة لتنشيط لوحة المعاينة التفاعلية والتعديل التلقائي.</p>
                  </div>
                )}

              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
