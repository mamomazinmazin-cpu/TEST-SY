import React, { useRef } from "react";
import { Exam, AppSettings } from "../types";
import { Printer, Download, Eye, FileText, CheckCircle2 } from "lucide-react";

interface PrintPreviewProps {
  exam: Exam | null;
  settings: AppSettings;
  onBack?: () => void;
}

export default function PrintPreview({ exam, settings, onBack }: PrintPreviewProps) {
  const [showAnswerKey, setShowAnswerKey] = React.useState(false);
  const printableRef = useRef<HTMLDivElement>(null);

  if (!exam) {
    return (
      <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 text-center">
        <FileText className="w-16 h-16 text-slate-300 dark:text-slate-600 mb-4 animate-bounce" />
        <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">لا يوجد اختبار لعرضه</h3>
        <p className="text-slate-500 dark:text-slate-400 max-w-sm">قم بإنشاء اختبار جديد أو استيراد أحد القوالب لعرض الورقة الرسمية والطباعة.</p>
      </div>
    );
  }

  const handlePrint = () => {
    window.print();
  };

  const handleExportText = () => {
    // Simple export raw text downloader as .txt or simulation
    let content = `الجمهورية العربية السورية\nوزارة التربية\n\nامتحان مادة: ${exam.subject} - لطلاب ${exam.grade}\n`;
    content += `الزمن: ${exam.time} | الدرجة الكلية: ${exam.score}\n`;
    content += `مدرسة: ${settings.schoolName} | اسم المدرس: ${settings.teacherName}\n`;
    content += `=========================================\n\n`;

    exam.sections.forEach((section) => {
      content += `${section.title}\n`;
      content += `-----------------------------------------\n`;
      section.questions.forEach((q, i) => {
        content += `[س${i + 1}] ${q.text} (${q.points} درجة)\n`;
        if (q.options && q.options.length > 0) {
          content += `الخيارات:\n` + q.options.map((o, idx) => `  ${idx + 1}- ${o}`).join("\n") + "\n";
        }
        if (showAnswerKey) {
          content += `الإجابة النموذجية: ${q.correctAnswer}\n`;
          if (q.answerGuideline) {
            content += `سلم التصحيح: ${q.answerGuideline}\n`;
          }
        }
        content += `\n`;
      });
    });

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${exam.title}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const watermarkText = exam.watermarkText || settings.defaultWatermarkText;
  const watermarkOpacity = exam.watermarkOpacity !== undefined ? exam.watermarkOpacity : settings.watermarkOpacity;
  const watermarkSize = exam.watermarkSize !== undefined ? exam.watermarkSize : settings.watermarkSize;
  const watermarkColor = settings.watermarkColor || "#e2e8f0";

  const activeStamp = settings.savedStamps?.find(s => s.id === settings.activeStampId);

  const getStampPositionStyles = (pos: string): React.CSSProperties => {
    switch (pos) {
      case "top_right":
        return { top: "16px", right: "16px" };
      case "top_left":
        return { top: "16px", left: "16px" };
      case "bottom_right":
        return { bottom: "16px", right: "16px" };
      case "bottom_left":
        return { bottom: "16px", left: "16px" };
      case "center":
        return { top: "50%", left: "50%", transform: "translate(-50%, -50%)" };
      default:
        return { bottom: "16px", left: "16px" };
    }
  };

  return (
    <div className="space-y-6">
      {/* Control Bar (no-print) */}
      <div className="no-print bg-white/80 dark:bg-slate-900/80 backdrop-blur-md p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-10 transition-colors">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition"
          >
            ← العودة للرئيسية
          </button>
          <span className="h-5 w-[1px] bg-slate-200 dark:bg-slate-700"></span>
          <h2 className="text-base font-bold text-slate-800 dark:text-white">معاينة ورقة الامتحان الرسمية</h2>
        </div>

        <div className="flex items-center gap-3">
          {/* Answer Sheet Toggle */}
          <button
            onClick={() => {
              setShowAnswerKey(!showAnswerKey);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
              showAnswerKey
                ? "bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-800"
                : "bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700"
            }`}
          >
            {showAnswerKey ? <CheckCircle2 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showAnswerKey ? "عرض ورقة الأسئلة فقط" : "عرص ورقة الإجابة وسلّم التصحيح"}
          </button>

          {/* Export text */}
          <button
            onClick={handleExportText}
            className="flex items-center gap-2 px-4 py-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-sm font-medium transition"
          >
            <Download className="w-4 h-4" />
            تصدير كـ ملف نصي
          </button>

          {/* Primary Print Button */}
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-5 py-2 bg-slate-950 hover:bg-slate-900 text-white rounded-xl text-sm font-bold shadow-sm hover:shadow transition dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            <Printer className="w-4 h-4" />
            طباعة الاختبار (PDF)
          </button>
        </div>
      </div>

      {/* Sheet Simulation Container */}
      <div className="flex justify-center p-2 sm:p-6 bg-slate-100 dark:bg-slate-950 min-h-screen transition-colors rounded-2xl">
        <div
          ref={printableRef}
          className="print-area relative w-full max-w-[210mm] min-h-[297mm] bg-white text-black p-8 sm:p-12 shadow-md rounded-lg overflow-hidden border border-slate-200"
          style={{ direction: "rtl" }}
        >
          {/* Watermark Overlay */}
          {watermarkText && (
            <div
              className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center overflow-hidden uppercase select-none z-0"
              style={{
                opacity: watermarkOpacity,
                transform: "rotate(-35deg)",
                fontSize: `${watermarkSize}px`,
                fontWeight: "bold",
                color: watermarkColor,
                whiteSpace: "nowrap"
              }}
            >
              {[1, 2, 3, 4, 5, 6].map((idx) => (
                <div key={idx} className="my-12 tracking-widest text-center">
                  {watermarkText} &nbsp;&nbsp;&nbsp;&nbsp; {watermarkText}
                </div>
              ))}
            </div>
          )}

          {/* Transparent School Stamp */}
          {activeStamp && (
            <div
              className="absolute pointer-events-none select-none z-10"
              style={{
                opacity: activeStamp.opacity,
                width: `${activeStamp.width}px`,
                ...getStampPositionStyles(activeStamp.position),
                position: "absolute"
              }}
            >
              <img
                src={activeStamp.imageUrl}
                alt={activeStamp.name}
                className="w-full h-auto"
                referrerPolicy="no-referrer"
              />
            </div>
          )}

          {/* Real Official Header */}
          <div className="relative z-10 border-2 border-black p-4 mb-6">
            <div className="grid grid-cols-3 items-center text-center">
              {/* Right Side Info */}
              <div className="text-right space-y-1 text-xs sm:text-sm flex items-center justify-start gap-2.5">
                {settings.headerLogoUrl && (
                  <div 
                    className="shrink-0 bg-white border border-black p-1 flex items-center justify-center overflow-hidden"
                    style={{ 
                      width: `${settings.headerLogoWidth || 60}px`, 
                      height: `${settings.headerLogoWidth || 60}px` 
                    }}
                  >
                    <img 
                      src={settings.headerLogoUrl} 
                      alt="شعار المدرسة" 
                      className="max-h-full max-w-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                <div className="space-y-0.5">
                  <p className="font-bold text-[11px] sm:text-xs leading-tight">{settings.institutionName || exam.institution}</p>
                  <p className="font-bold text-[11px] sm:text-xs leading-tight">مدرسة: {settings.schoolName}</p>
                  <p className="font-bold text-[11px] sm:text-xs leading-tight">المدرس: {settings.teacherName}</p>
                </div>
              </div>

              {/* Center Logo/Icon & Title */}
              <div className="flex flex-col items-center justify-center">
                {/* Simulated Syrian Hawk Official Seal */}
                <div className="w-12 h-12 border-2 border-black rounded-full flex items-center justify-center mb-1 font-bold text-[8px] sm:text-[10px] bg-slate-50 uppercase tracking-tighter">
                  الجمهورية
                </div>
                <h1 className="text-xs sm:text-sm font-extrabold tracking-tight mt-1">الجمهورية العربية السورية</h1>
                <p className="text-[10px] sm:text-xs">دورة {exam.headerInfo.year || "2026/2025"}</p>
              </div>

              {/* Left Side Info */}
              <div className="text-left space-y-1 text-xs sm:text-sm">
                <p className="font-bold">المادة: <span className="underline underline-offset-2">{exam.subject}</span></p>
                <p className="font-bold">الصف: {exam.grade}</p>
                <p className="font-bold">الزمن: {exam.time}</p>
                <p className="font-bold">الدرجة الكلية: {exam.score}</p>
              </div>
            </div>

            {/* Student metadata box at top of paper */}
            <div className="border-t border-black mt-3 pt-3 grid grid-cols-3 gap-2 text-xs sm:text-sm text-right">
              <div>
                <span className="font-bold">اسم الطالب الثلاثي:</span> ............................................
              </div>
              <div className="text-center">
                <span className="font-bold">الشعبة:</span> ......
              </div>
              <div className="text-left">
                <span className="font-bold">الرقام الامتحاني:</span> .........................
              </div>
            </div>
          </div>

          {/* Answer Key Indicator Banner */}
          {showAnswerKey && (
            <div className="relative z-10 bg-emerald-100 text-emerald-900 font-bold border border-emerald-400 rounded-lg py-2 px-4 mb-6 text-center text-xs sm:text-sm no-print">
              💡 أنت حالياً تستعرض ورقة الإجابة وسلم التصحيح النموذجي فقط.
            </div>
          )}

          {/* Exam content body */}
          <div className="relative z-10 space-y-8 text-black text-right text-sm sm:text-base leading-relaxed">
            {exam.sections.map((section, sIndex) => (
              <div key={section.id} className="print-avoid-break space-y-4 border-b border-dashed border-slate-300 pb-6 last:border-0 last:pb-0">
                <h3 className="font-bold text-base sm:text-lg border-r-4 border-black pr-3 mb-3 bg-slate-50 py-1 flex justify-between items-center">
                  <span>{section.title}</span>
                  <span className="text-xs sm:text-sm font-normal text-slate-800 ml-2">[* درجات هذا القسم بالتساوي]</span>
                </h3>

                <div className="space-y-6 pr-2">
                  {section.questions.map((question, qIndex) => (
                    <div key={question.id} className="space-y-2">
                      <div className="flex justify-between items-start gap-4">
                        <span className="font-bold shrink-0">{qIndex + 1}-</span>
                        <div className="flex-1">
                          <p className="font-medium whitespace-pre-wrap">{question.text}</p>
                          
                          {/* Options if MCQ */}
                          {section.type === "mcqs" && question.options && (
                            <div className="grid grid-cols-2 gap-2 mt-2 pl-4">
                              {question.options.map((opt, oIdx) => (
                                <div key={oIdx} className="flex items-center gap-2">
                                  <span className="w-5 h-5 rounded-full border border-black flex items-center justify-center text-xs font-bold leading-none shrink-0 text-black">
                                    {String.fromCharCode(97 + oIdx).toUpperCase()}
                                  </span>
                                  <span>{opt}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Illustration placeholder if appropriate */}
                          {question.illustrationPlaceholder && (
                            <div className="my-3 py-10 px-4 border-2 border-dashed border-slate-400 bg-slate-50 rounded-lg text-center text-xs text-slate-500">
                              📷 [مخطط توضيحي مطلوب: {question.illustrationPlaceholder}]
                            </div>
                          )}

                          {/* Show answers and Grading scale if Toggle Active */}
                          {showAnswerKey && (
                            <div className="mt-3 p-3 bg-slate-100 border border-slate-300 rounded-lg text-xs space-y-1">
                              <p className="text-emerald-800 font-bold">✓ الإجابة المعتمدة: {question.correctAnswer}</p>
                              {question.answerGuideline && (
                                <p className="text-slate-700 font-medium">📋 سلم توزيع الدرجات: {question.answerGuideline}</p>
                              )}
                            </div>
                          )}
                        </div>
                        <span className="text-xs sm:text-sm font-semibold whitespace-nowrap bg-slate-100 px-2 py-0.5 rounded border border-slate-300 shrink-0">
                          ({question.points} درجة)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer note matching ministry layout */}
          <div className="relative z-10 border-t-2 border-black mt-12 pt-4 text-center text-xs sm:text-sm font-bold flex justify-between">
            <p>انتهت الأسئلة والتمارين</p>
            <p className="italic">صانع الاختبارات الشامل - مع أطيب التمنيات بالنجاح والتفوق</p>
          </div>
        </div>
      </div>
    </div>
  );
}
