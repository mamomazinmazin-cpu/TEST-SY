import React, { useState } from "react";
import { QuestionBankItem, SyrianGrade, QuestionType } from "../types";
import { Search, Plus, Filter, Trash2, Archive, Edit2, Check, X, FileText, ChevronDown, Award } from "lucide-react";

interface QuestionBankViewProps {
  questions: QuestionBankItem[];
  subjects: string[];
  onAddQuestion: (q: QuestionBankItem) => void;
  onUpdateQuestion: (q: QuestionBankItem) => void;
  onDeleteQuestion: (id: string) => void;
  onToggleArchive: (id: string) => void;
}

export default function QuestionBankView({
  questions,
  subjects,
  onAddQuestion,
  onUpdateQuestion,
  onDeleteQuestion,
  onToggleArchive
}: QuestionBankViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("الكل");
  const [selectedDifficulty, setSelectedDifficulty] = useState("الكل");
  const [selectedGrade, setSelectedGrade] = useState("الكل");
  const [showArchived, setShowArchived] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Form states for creating or editing questions
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formText, setFormText] = useState("");
  const [formType, setFormType] = useState<QuestionType>("mcqs");
  const [formGrade, setFormGrade] = useState<SyrianGrade>("الصف التاسع");
  const [formSubject, setFormSubject] = useState("");
  const [formUnit, setFormUnit] = useState("");
  const [formDifficulty, setFormDifficulty] = useState<"سهل" | "متوسط" | "صعب">("متوسط");
  const [formCorrectAnswer, setFormCorrectAnswer] = useState("");
  const [formGuideline, setFormGuideline] = useState("");
  const [formPoints, setFormPoints] = useState(40);
  const [formOptions, setFormOptions] = useState<string[]>(["", "", "", ""]);
  const [formKeywords, setFormKeywords] = useState("");

  const resetForm = () => {
    setFormText("");
    setFormType("mcqs");
    setFormGrade("الصف التاسع");
    setFormSubject(subjects[0] || "الرياضيات");
    setFormUnit("");
    setFormDifficulty("متوسط");
    setFormCorrectAnswer("");
    setFormGuideline("");
    setFormPoints(40);
    setFormOptions(["", "", "", ""]);
    setFormKeywords("");
    setEditingId(null);
    setIsAddingNew(false);
  };

  const handleSave = () => {
    if (!formText.trim()) return;

    const keywordsArray = formKeywords
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k.length > 0);

    const questionItem: QuestionBankItem = {
      id: editingId || `qb-${Date.now()}`,
      text: formText,
      type: formType,
      options: formType === "mcqs" ? formOptions.filter((o) => o.trim().length > 0) : undefined,
      correctAnswer: formCorrectAnswer,
      answerGuideline: formGuideline,
      points: Number(formPoints),
      difficulty: formDifficulty,
      unit: formUnit,
      keywords: keywordsArray,
      subject: formSubject || subjects[0] || "الرياضيات",
      grade: formGrade,
      dateAdded: new Date().toISOString().split("T")[0],
      archived: false
    };

    if (editingId) {
      onUpdateQuestion(questionItem);
    } else {
      onAddQuestion(questionItem);
    }
    resetForm();
  };

  const handleEditClick = (q: QuestionBankItem) => {
    setEditingId(q.id);
    setFormText(q.text);
    setFormType(q.type);
    setFormGrade(q.grade);
    setFormSubject(q.subject);
    setFormUnit(q.unit || "");
    setFormDifficulty(q.difficulty);
    setFormCorrectAnswer(q.correctAnswer);
    setFormGuideline(q.answerGuideline || "");
    setFormPoints(q.points);
    setFormOptions(q.options && q.options.length > 0 ? [...q.options, "", "", ""].slice(0, 4) : ["", "", "", ""]);
    setFormKeywords(q.keywords ? q.keywords.join(", ") : "");
    setIsAddingNew(true);
  };

  // Filter logic
  const filteredQuestions = questions.filter((q) => {
    const matchesSearch = q.text.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          q.correctAnswer.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (q.keywords?.some(k => k.toLowerCase().includes(searchTerm.toLowerCase())) ?? false);
    const matchesSubject = selectedSubject === "الكل" || q.subject === selectedSubject;
    const matchesDifficulty = selectedDifficulty === "الكل" || q.difficulty === selectedDifficulty;
    const matchesGrade = selectedGrade === "الكل" || q.grade === selectedGrade;
    const matchesArchive = showArchived ? !!q.archived : !q.archived;

    return matchesSearch && matchesSubject && matchesDifficulty && matchesGrade && matchesArchive;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Fast Actions */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 transition-colors">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">بنك الأسئلة المطور</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">تحكّم بجميع الأسئلة الأكاديمية المصنفة بالمنهاج السوري للصف التاسع والبكالوريا.</p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setIsAddingNew(true);
          }}
          className="flex items-center gap-2 bg-slate-950 hover:bg-slate-900 text-white dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100 px-5 py-3 rounded-2xl text-sm font-bold transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          إضافة سؤال جديد للبنك
        </button>
      </div>

      {/* Add / Edit Form Panel */}
      {isAddingNew && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 shadow border-2 border-slate-950 dark:border-slate-100 transition animate-fade-in text-right">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              {editingId ? "تعديل السؤال المحدد" : "صياغة سؤال جديد وإدراجه في البنك المعتمد"}
            </h3>
            <button onClick={resetForm} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Subject, Grade, Type */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">المرحلة الدراسية</label>
              <select
                value={formGrade}
                onChange={(e) => setFormGrade(e.target.value as SyrianGrade)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-850 rounded-xl text-sm"
              >
                <option value="الصف التاسع">الصف التاسع</option>
                <option value="بكالوريا علمي">بكالوريا علمي</option>
                <option value="بكالوريا أدبي">بكالوريا أدبي</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">المادة الدراسية</label>
              <select
                value={formSubject}
                onChange={(e) => setFormSubject(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-850 rounded-xl text-sm"
              >
                {subjects.map((sub, idx) => (
                  <option key={idx} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">نوع وطبيعة السؤال</label>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value as QuestionType)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-850 rounded-xl text-sm"
              >
                <option value="mcqs">اختيار من متعدد (أتمتة)</option>
                <option value="true_false">صح وخطأ</option>
                <option value="fill_blanks">أكمل الفراغ</option>
                <option value="essay">سؤال مقالي</option>
                <option value="problems">مسألة حسابية علمية</option>
                <option value="explain">تعليل وتوضيح كتابي</option>
              </select>
            </div>

            {/* Difficulty, Points, Unit */}
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">مستوى الصعوبة</label>
              <select
                value={formDifficulty}
                onChange={(e) => setFormDifficulty(e.target.value as any)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-850 rounded-xl text-sm"
              >
                <option value="سهل">سهل</option>
                <option value="متوسط">متوسط</option>
                <option value="صعب">صعب</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">النقاط المقدرة (الدرجة)</label>
              <input
                type="number"
                value={formPoints}
                onChange={(e) => setFormPoints(Number(e.target.value))}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-850 rounded-xl text-sm"
                min="5"
                max="200"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">اسم الوحدة الدراسية</label>
              <input
                type="text"
                placeholder="مثال: هندسة - تاليس"
                value={formUnit}
                onChange={(e) => setFormUnit(e.target.value)}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-850 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* Text of Question */}
          <div className="mt-6">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">نص السؤال</label>
            <textarea
              rows={3}
              placeholder="اكتب نص السؤال بدقة امتحانية تامة..."
              value={formText}
              onChange={(e) => setFormText(e.target.value)}
              className="w-full p-4 bg-slate-50 dark:bg-slate-850 rounded-xl text-sm focus:ring-1 focus:ring-slate-950 dark:focus:ring-white border-0"
            />
          </div>

          {/* MCQ Options if MCQ */}
          {formType === "mcqs" && (
            <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-850 rounded-2xl space-y-4">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300">الخيارات الأربعة المطلوبة للترميز (أدخل خياراً في كل حقل):</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {formOptions.map((opt, oIdx) => (
                  <div key={oIdx} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-400 w-8">{oIdx + 1}-</span>
                    <input
                      type="text"
                      placeholder={`الخيار المتاح ${oIdx + 1}`}
                      value={opt}
                      onChange={(e) => {
                        const newOpts = [...formOptions];
                        newOpts[oIdx] = e.target.value;
                        setFormOptions(newOpts);
                      }}
                      className="w-full bg-white dark:bg-slate-900 border-0 rounded-lg py-2 px-3 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Correct answer and guideline */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">الإجابة الصحيحة المعتمدة</label>
              <input
                type="text"
                placeholder="مثال: 56، أو صح، أو إقرار الحل المباشر"
                value={formCorrectAnswer}
                onChange={(e) => setFormCorrectAnswer(e.target.value)}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-850 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">سلم التوجيه وتقسيم الدرجات (اختياري)</label>
              <input
                type="text"
                placeholder="مثال: 20 درجة للخطوة الأولى، 20 درجة للحساب النهائي"
                value={formGuideline}
                onChange={(e) => setFormGuideline(e.target.value)}
                className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-850 rounded-xl text-sm"
              />
            </div>
          </div>

          {/* Keywords / Tags */}
          <div className="mt-6">
            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">الكلمات المفتاحية (افصلها بفواصل)</label>
            <input
              type="text"
              placeholder="مثال: فيثاغورث, هندسة, مثلث قائم, مراجعة"
              value={formKeywords}
              onChange={(e) => setFormKeywords(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-850 rounded-xl text-sm"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={resetForm}
              className="px-5 py-2.5 text-sm font-bold text-slate-500 hover:bg-slate-150 rounded-xl"
            >
              إلغاء الأمر
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2.5 text-sm font-bold bg-slate-950 text-white dark:bg-white dark:text-slate-950 rounded-xl hover:opacity-90"
            >
              حفظ وتطبيق
            </button>
          </div>
        </div>
      )}

      {/* Advanced Filtering / Search Engine (Apple Style) */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-slate-800 transition overflow-visible">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-4">
          {/* Quick search */}
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="ابحث حالاً عن سؤال، كلمة مفتاحية، أو إجابة نموذجية في البنك..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-10 pl-4 py-3 bg-slate-50 dark:bg-slate-800 border-0 rounded-xl text-sm focus:ring-1 focus:ring-slate-950 dark:focus:ring-white"
            />
          </div>

          {/* Advanced filters selectors */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Filter subject */}
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border-0 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <option value="الكل">كل المواد</option>
              {subjects.map((sub, idx) => (
                <option key={idx} value={sub}>
                  {sub}
                </option>
              ))}
            </select>

            {/* Filter grade */}
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border-0 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <option value="الكل">كل المراحل</option>
              <option value="الصف التاسع">الصف التاسع</option>
              <option value="بكالوريا علمي">بكالوريا علمي</option>
              <option value="بكالوريا أدبي">بكالوريا أدبي</option>
            </select>

            {/* Filter difficulty */}
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="px-3 py-2 bg-slate-50 dark:bg-slate-800 border-0 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200"
            >
              <option value="الكل">كل الصعوبة</option>
              <option value="سهل">سهل</option>
              <option value="متوسط">متوسط</option>
              <option value="صعب">صعب</option>
            </select>

            {/* Archived switcher */}
            <button
              onClick={() => setShowArchived(!showArchived)}
              className={`px-4 py-2 text-xs font-extrabold rounded-lg border transition ${
                showArchived
                  ? "bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-white"
                  : "bg-transparent text-slate-500"
              }`}
            >
              {showArchived ? "الأسئلة المؤرشفة" : "الأسئلة النشطة"}
            </button>
          </div>
        </div>
      </div>

      {/* Question Cards Stack */}
      <div className="space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800 text-center transition">
            <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-500 dark:text-slate-400">لا توجد نتائج مطابقة لبحثك في الخيار الحالي.</p>
          </div>
        ) : (
          filteredQuestions.map((q) => (
            <div
              key={q.id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm hover:shadow border border-slate-100 dark:border-slate-850 hover:border-slate-300 dark:hover:border-slate-700 transition duration-200 text-right space-y-3"
            >
              {/* Card Meta Header */}
              <div className="flex justify-between items-center gap-4 border-b border-slate-50 dark:border-slate-800 pb-3 flex-wrap">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400 text-[10px] font-extrabold px-3 py-1 rounded-full">
                    {q.grade}
                  </span>
                  <span className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-[10px] font-extrabold px-3 py-1 rounded-full">
                    {q.subject}
                  </span>
                  {q.unit && (
                    <span className="text-slate-500 dark:text-slate-400 text-[11px] font-medium">
                      ({q.unit})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                    q.difficulty === "سهل"
                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20"
                      : q.difficulty === "متوسط"
                      ? "bg-amber-50 text-amber-600 dark:bg-amber-950/20"
                      : "bg-rose-50 text-rose-600 dark:bg-rose-950/20"
                  }`}>
                    {q.difficulty}
                  </span>
                  <span className="text-xs bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border px-1.5 py-0.5 rounded-md font-bold text-[10px]">
                    {q.points} د
                  </span>
                </div>
              </div>

              {/* Question Text */}
              <p className="text-slate-800 dark:text-slate-100 font-medium whitespace-pre-wrap">{q.text}</p>

              {/* Options display if MCQ */}
              {q.type === "mcqs" && q.options && q.options.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-850 rounded-xl text-xs text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800">
                  {q.options.map((opt, oIdx) => (
                    <div key={oIdx} className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-700 flex items-center justify-center text-[10px] font-bold shrink-0">
                        {String.fromCharCode(97 + oIdx).toUpperCase()}
                      </span>
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Model Answer Line */}
              <div className="p-3 bg-emerald-50/55 dark:bg-emerald-950/10 rounded-xl text-xs space-y-1">
                <p className="font-bold text-emerald-800 dark:text-emerald-400">الحل النموذجي المحدّد: {q.correctAnswer}</p>
                {q.answerGuideline && (
                  <p className="text-slate-500 dark:text-slate-400 font-medium">توزيع السلّم: {q.answerGuideline}</p>
                )}
              </div>

              {/* Keywords Tagging pills */}
              {q.keywords && q.keywords.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {q.keywords.map((k, kIdx) => (
                    <span key={kIdx} className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 px-2 py-0.5 rounded">
                      #{k}
                    </span>
                  ))}
                </div>
              )}

              {/* Action Toolbar */}
              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100 dark:border-slate-850">
                <button
                  onClick={() => handleEditClick(q)}
                  className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-xs font-bold transition"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  تعديل
                </button>
                <button
                  onClick={() => onToggleArchive(q.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 rounded text-xs font-bold transition"
                >
                  <Archive className="w-3.5 h-3.5" />
                  {q.archived ? "إلغاء الأرشفة" : "أرشفة السؤال"}
                </button>
                <button
                  onClick={() => onDeleteQuestion(q.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 rounded text-xs font-bold transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  حذف نهائي
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
