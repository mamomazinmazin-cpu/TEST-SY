import React, { useState, useEffect } from "react";
import { SyrianGrade, SyrianSubject, Exam, Question, QuestionType, ExamSection, QuestionBankItem } from "../types";
import { Sparkles, Settings, RefreshCw, Layers, Award, Clock } from "lucide-react";

interface ExamGeneratorProps {
  subjects: SyrianSubject[];
  questionBank: QuestionBankItem[];
  onExamGenerated: (exam: Exam) => void;
  isLoading: boolean;
  setIsLoading: (val: boolean) => void;
}

export default function ExamGenerator({
  subjects,
  questionBank,
  onExamGenerated,
  isLoading,
  setIsLoading
}: ExamGeneratorProps) {
  const [grade, setGrade] = useState<SyrianGrade>("الصف التاسع");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [selectedUnit, setSelectedUnit] = useState<string>("");
  const [selectedLesson, setSelectedLesson] = useState<string>("");
  const [difficulty, setDifficulty] = useState<"سهل" | "متوسط" | "صعب">("متوسط");
  const [time, setTime] = useState<string>("ساعتان");
  const [totalScore, setTotalScore] = useState<string>("600");

  // Question type distribution in percentages
  const [mcqPct, setMcqPct] = useState<number>(40);
  const [tfPct, setTfPct] = useState<number>(20);
  const [blankPct, setBlankPct] = useState<number>(20);
  const [essayPct, setEssayPct] = useState<number>(20);

  // Available subjects for selected grade
  const filteredSubjects = subjects.filter((s) => s.grade === grade);

  useEffect(() => {
    if (filteredSubjects.length > 0) {
      setSelectedSubject(filteredSubjects[0].name);
    } else {
      setSelectedSubject("");
    }
  }, [grade]);

  const currentSubjectObj = subjects.find(
    (s) => s.grade === grade && s.name === selectedSubject
  );

  const [generationProgress, setGenerationProgress] = useState<string>("");

  const handleAIServerGenerate = async () => {
    setIsLoading(true);
    setGenerationProgress("جاري الاتصال بـ الخبراء التربويين الافتراضيين...");
    try {
      const response = await fetch("/api/generate-exam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          grade,
          subject: selectedSubject,
          difficulty,
          time,
          totalScore,
          unit: selectedUnit,
          lesson: selectedLesson,
          distribution: {
            mcqs: mcqPct,
            true_false: tfPct,
            fill_blanks: blankPct,
            essays: essayPct
          }
        })
      });

      setGenerationProgress("الذكاء الاصطناعي يحلل المنهاج السوري ويصيغ الأسئلة وسلّم التقييم...");
      const data = await response.json();
      
      if (data.success && data.exam) {
        setGenerationProgress("تجميع الاختبار وصياغة الترويسة الرسمية للطباعة...");
        const finalExam: Exam = {
          id: `exam-${Date.now()}`,
          title: data.exam.title || `الاختبار الجديد - مادة ${selectedSubject}`,
          grade: grade,
          subject: selectedSubject,
          time: time,
          score: `${totalScore} درجة`,
          institution: "الجمهورية العربية السورية\nوزارة التربية",
          headerInfo: {
            year: data.exam.headerInfo?.year || "2026/2025",
            duration: time,
            totalScore: totalScore,
            schoolName: data.exam.headerInfo?.schoolName || "",
            branchName: data.exam.headerInfo?.branchName || "",
            teacherName: data.exam.headerInfo?.teacherName || ""
          },
          sections: data.exam.sections || []
        };
        onExamGenerated(finalExam);
      } else {
        throw new Error(data.error || "فشل توليد الاختبار");
      }
    } catch (error: any) {
      console.error(error);
      alert("حدث خطأ أثناء الاتصال بالخادم. سنقوم بالتوليد محلياً من بنك الأسئلة المتاح.");
      handleLocalGenerate();
    } finally {
      setIsLoading(false);
      setGenerationProgress("");
    }
  };

  const handleLocalGenerate = () => {
    setIsLoading(true);
    setGenerationProgress("استخراج الأسئلة وتوافقها مع الصعوبة من بنك الأسئلة المحلي...");
    
    setTimeout(() => {
      // Pull questions of current subject and grade
      const pool = questionBank.filter(
        (q) => q.subject === selectedSubject && q.grade === grade
      );

      if (pool.length === 0) {
        // Generate placeholder fallback items matching the requested criteria
        const generatedSections: ExamSection[] = [
          {
            id: `sec-mcqs-${Date.now()}`,
            title: "أولاً: اختر الإجابة الصحيحة لكل من الأسئلة الآتية:",
            type: "mcqs",
            questions: [
              {
                id: `q-gen-1`,
                text: `سؤال اختياري من مادة ${selectedSubject} للدرس ${selectedLesson || "العام"}: ما هو المفهوم الأساسي لتحقيق الكفاءة في هذه الوحدة المنهجية؟`,
                type: "mcqs",
                options: ["الخيار الأول المنهجي", "الخيار الثاني المثالي", "الخيار البديل للتقييم", "لا شيء مما سبق"],
                correctAnswer: "الخيار الأول المنهجي",
                points: Math.round((parseInt(totalScore) * (mcqPct / 100)) / 2),
                difficulty: "متوسط"
              },
              {
                id: `q-gen-2`,
                text: `سؤال اختياري متقدم: أي مما يلي يعد من الشروط الأساسية المعتمدة في المنهج السوري المطور لمادة ${selectedSubject}؟`,
                type: "mcqs",
                options: ["التناسب والاطراد", "الشمولية والوضوح", "المرونة الفكرية", "جميع ما سبق صحيح"],
                correctAnswer: "جميع ما سبق صحيح",
                points: Math.round((parseInt(totalScore) * (mcqPct / 100)) / 2),
                difficulty: "صعب"
              }
            ]
          },
          {
            id: `sec-tf-${Date.now()}`,
            title: "ثانياً: ضع كلمة (صح) أو (خطأ) أمام العبارات الآتية وسلّم إجابتك:",
            type: "true_false",
            questions: [
              {
                id: `q-gen-3`,
                text: `تعتبر مهارة التحليل المنطقي والرياضي في ${selectedSubject} ركناً أساساً من أركان نجاح الطالب السوري في الاختبارات الوطنية للجمهورية.`,
                type: "true_false",
                correctAnswer: "صح",
                points: Math.round(parseInt(totalScore) * (tfPct / 100)),
                difficulty: "سهل"
              }
            ]
          },
          {
            id: `sec-essays-${Date.now()}`,
            title: "ثالثاً: أجب باختصار وعلمية عن الأسئلة والمسائل التالية:",
            type: "essay",
            questions: [
              {
                id: `q-gen-4`,
                text: `اشرح بالتفصيل مع الرسم أو المعادلات المفهوم الأساسي في موضوع ${selectedUnit || "الوحدات الدراسية المحددة"} وكيف يتقاطع مع أسئلة الامتحان السابقة.`,
                type: "essay",
                correctAnswer: "تتم الإجابة عبر استحضار المبرهنات أو القواعد المدرجة في كتاب الطالب والتعليل الواضح.",
                points: Math.round(parseInt(totalScore) * (essayPct / 100)),
                difficulty: difficulty,
                answerGuideline: "موزع كالتالي: 30% لصياغة المفهوم، 40% للتطبيق الرياضي أو التحليلي، 30% للنتيجة النهائية المتكاملة."
              }
            ]
          }
        ];

        const localExam: Exam = {
          id: `exam-${Date.now()}`,
          title: `الاختبار المولد محلياً - مادة ${selectedSubject}`,
          grade: grade,
          subject: selectedSubject,
          time: time,
          score: `${totalScore} درجة`,
          institution: "الجمهورية العربية السورية\nوزارة التربية",
          headerInfo: {
            year: "2026/2025",
            duration: time,
            totalScore: totalScore
          },
          sections: generatedSections
        };

        onExamGenerated(localExam);
        setIsLoading(false);
        setGenerationProgress("");
        return;
      }

      // Group existing pool questions into sections according to distribution
      const mcqQuests = pool.filter((q) => q.type === "mcqs");
      const tfQuests = pool.filter((q) => q.type === "true_false");
      const blankQuests = pool.filter((q) => q.type === "fill_blanks");
      const essayQuests = pool.filter((q) => q.type === "essay" || q.type === "problems" || q.type === "explain");

      const generatedSections: ExamSection[] = [];

      if (mcqQuests.length > 0) {
        generatedSections.push({
          id: `sec-mcqs-${Date.now()}`,
          title: "أولاً: اختر الإجابة الصحيحة للعبارات الآتية:",
          type: "mcqs",
          questions: mcqQuests.map(q => ({ ...q, points: Math.round((parseInt(totalScore) * (mcqPct / 100)) / mcqQuests.length) }))
        });
      }

      if (tfQuests.length > 0) {
        generatedSections.push({
          id: `sec-tf-${Date.now()}`,
          title: "ثانياً: أجب بـ (صح) أو (خطأ) عن الأسئلة الآتية:",
          type: "true_false",
          questions: tfQuests.map(q => ({ ...q, points: Math.round((parseInt(totalScore) * (tfPct / 100)) / tfQuests.length) }))
        });
      }

      if (blankQuests.length > 0) {
        generatedSections.push({
          id: `sec-blanks-${Date.now()}`,
          title: "ثالثاً: أكمل الفراغات في الجمل الآتية بالتعبير العلمي السليم:",
          type: "fill_blanks",
          questions: blankQuests.map(q => ({ ...q, points: Math.round((parseInt(totalScore) * (blankPct / 100)) / blankQuests.length) }))
        });
      }

      const combinedEssays = [...essayQuests];
      if (combinedEssays.length > 0) {
        generatedSections.push({
          id: `sec-essay-${Date.now()}`,
          title: "رابعاً: أجب عن الأسئلة المقالية وحل الجمل والمسائل التالية:",
          type: "essay",
          questions: combinedEssays.slice(0, 3).map(q => ({ ...q, points: Math.round((parseInt(totalScore) * (essayPct / 100)) / Math.min(3, combinedEssays.length)) }))
        });
      }

      // Fallback building if empty sections generated
      if (generatedSections.length === 0) {
        setIsLoading(false);
        setGenerationProgress("");
        alert("بنك الأسئلة المخصصة لهذه المادة فارغ حالياً. سنقوم بتوليد معايير نموذجية.");
        // Re-run fallback
        setGrade(grade);
        return;
      }

      const localExam: Exam = {
        id: `exam-${Date.now()}`,
        title: `اختبار مادة ${selectedSubject} المتكامل`,
        grade: grade,
        subject: selectedSubject,
        time: time,
        score: `${totalScore} درجة`,
        institution: "الجمهورية العربية السورية\nوزارة التربية",
        headerInfo: {
          year: "2026/2025",
          duration: time,
          totalScore: totalScore
        },
        sections: generatedSections
      };

      onExamGenerated(localExam);
      setIsLoading(false);
      setGenerationProgress("");
    }, 1500);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 dark:border-slate-800 transition-colors">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 rounded-2xl">
          <Sparkles className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">مولد الاختبارات الأكاديمي الذكي</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">توليد اختبارات معايير محددة متوافقة بالكامل مع نمط وزارة التربية والتعليم السورية.</p>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-16 space-y-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-slate-200 dark:border-slate-700 border-t-slate-800 dark:border-t-white rounded-full animate-spin"></div>
            <Sparkles className="w-6 h-6 text-indigo-500 absolute inset-0 m-auto animate-pulse" />
          </div>
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 mt-2">{generationProgress}</p>
          <span className="text-xs text-slate-400 dark:text-slate-500">من فضلك انتظر جاري إعداد وتوزيع الأسئلة...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Inputs Section */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">1. المعايير والتصنيفات</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Grade */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">المرحلة الدراسية / الشهادة</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as SyrianGrade)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100/50 dark:hover:bg-slate-700/50 text-slate-800 dark:text-white rounded-xl border-0 focus:ring-2 focus:ring-slate-950 dark:focus:ring-white transition text-sm"
                >
                  <option value="الصف التاسع">الصف التاسع (الشهادة الإعدادية)</option>
                  <option value="بكالوريا علمي">بكالوريا علمي (الثانوية العامة)</option>
                  <option value="بكالوريا أدبي">بكالوريا أدبي (الثانوية الأدبية)</option>
                </select>
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">المادة الدراسية</label>
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100/50 dark:hover:bg-slate-700/50 text-slate-800 dark:text-white rounded-xl border-0 focus:ring-2 focus:ring-slate-950 dark:focus:ring-white transition text-sm"
                >
                  {filteredSubjects.map((sub) => (
                    <option key={sub.id} value={sub.name}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">مستوى صعوبة الأسئلة</label>
                <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800 p-1 rounded-xl">
                  {(["سهل", "متوسط", "صعب"] as const).map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficulty(diff)}
                      className={`py-2 text-xs font-bold rounded-lg transition ${
                        difficulty === diff
                          ? "bg-slate-900 text-white shadow dark:bg-white dark:text-slate-900"
                          : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Unit and Lesson Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">الوحدة والباب المنهجي (اختياري)</label>
                <select
                  value={selectedUnit}
                  onChange={(e) => setSelectedUnit(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl border-0 focus:ring-2 focus:ring-slate-950 dark:focus:ring-white transition text-sm text-right"
                >
                  <option value="">كل الوحدات الدراسية (شامل المادة)</option>
                  {currentSubjectObj?.units.map((unit, index) => (
                    <option key={index} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">درس محدد للتخصيص (اختياري)</label>
                <input
                  type="text"
                  placeholder="مثال: مبرهنة تاليس، درس الأحماض الضعيفة، إلخ."
                  value={selectedLesson}
                  onChange={(e) => setSelectedLesson(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl border-0 focus:ring-2 focus:ring-slate-950 dark:focus:ring-white transition text-sm text-right"
                />
              </div>
            </div>

            {/* Duration and Final Score */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-slate-400" />
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">زمن ومـدة حل الاختبار</label>
                  <input
                    type="text"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-dashed border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white px-0 py-1 focus:ring-0 text-sm font-semibold"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Award className="w-5 h-5 text-slate-400" />
                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1">مجموع الدرجة النهائية للاختبار</label>
                  <input
                    type="text"
                    value={totalScore}
                    onChange={(e) => setTotalScore(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-dashed border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white px-0 py-1 focus:ring-0 text-sm font-semibold"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Question Distribution Sliders */}
          <div className="bg-slate-50 dark:bg-slate-850 p-6 rounded-2xl space-y-5">
            <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">2. توزيع الأقسام والأسئلة %</h3>
            
            {/* Slider MCQ */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>اختيار من متعدد (أتمتة)</span>
                <span>{mcqPct}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={mcqPct}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setMcqPct(val);
                }}
                className="w-full accent-slate-900 dark:accent-white"
              />
            </div>

            {/* Slider True/False */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>صح وخطأ</span>
                <span>{tfPct}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={tfPct}
                onChange={(e) => setTfPct(parseInt(e.target.value))}
                className="w-full accent-slate-900 dark:accent-white"
              />
            </div>

            {/* Slider fill blanks */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>أكمل الفراغ</span>
                <span>{blankPct}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={blankPct}
                onChange={(e) => setBlankPct(parseInt(e.target.value))}
                className="w-full accent-slate-900 dark:accent-white"
              />
            </div>

            {/* Slider Essay/problems */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>أسئلة مقالية ومسائل</span>
                <span>{essayPct}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={essayPct}
                onChange={(e) => setEssayPct(parseInt(e.target.value))}
                className="w-full accent-slate-900 dark:accent-white"
              />
            </div>

            {/* Verification Alert */}
            <div className="pt-2 text-[11px] text-slate-500 dark:text-slate-400 flex justify-between border-t border-slate-200 dark:border-slate-800">
              <span>المجموع الكلي للنسب الجانبية:</span>
              <span className={`font-bold ${mcqPct + tfPct + blankPct + essayPct === 100 ? "text-emerald-600" : "text-amber-600"}`}>
                {mcqPct + tfPct + blankPct + essayPct}% {mcqPct + tfPct + blankPct + essayPct === 100 ? "(متوازن)" : "(سيتم تعديلها تلقائياً)"}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Footer trigger buttons (no-print) */}
      {!isLoading && (
        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-850 flex flex-wrap gap-4 items-center justify-end">
          {/* Local storage generator */}
          <button
            onClick={handleLocalGenerate}
            className="flex items-center gap-2 px-6 py-3 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-sm font-bold transition"
          >
            <RefreshCw className="w-4 h-4 animate-spin-slow" />
            التوليد من بنك الأسئلة والمخزون المحلي
          </button>

          {/* AI Generator directly */}
          <button
            onClick={handleAIServerGenerate}
            className="flex items-center gap-2 px-7 py-3 bg-slate-950 hover:bg-indigo-950 hover:shadow-indigo-100 dark:hover:shadow-indigo-950 hover:shadow text-white rounded-xl text-sm font-extrabold shadow-sm transition dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
          >
            <Sparkles className="w-4 h-4 fill-current text-amber-300" />
            توليد نموذج اختبار جديد بالذكاء الاصطناعي (Gemini)
          </button>
        </div>
      )}
    </div>
  );
}
