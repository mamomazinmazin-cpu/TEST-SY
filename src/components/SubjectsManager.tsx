import React, { useState } from "react";
import { SyrianSubject, SyrianGrade } from "../types";
import { BookOpen, FolderPlus, Plus, CalendarRange, Tag, GraduationCap, Trash2 } from "lucide-react";

interface SubjectsManagerProps {
  subjects: SyrianSubject[];
  onAddSubject: (sub: SyrianSubject) => void;
  onAddUnit: (subId: string, unit: string) => void;
  onDeleteSubject: (id: string) => void;
}

export default function SubjectsManager({
  subjects,
  onAddSubject,
  onAddUnit,
  onDeleteSubject
}: SubjectsManagerProps) {
  const [activeGrade, setActiveGrade] = useState<SyrianGrade>("الصف التاسع");
  const [newSubjectName, setNewSubjectName] = useState("");
  const [newUnitName, setNewUnitName] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");

  const filtered = subjects.filter((s) => s.grade === activeGrade);

  const handleCreateSubject = () => {
    if (!newSubjectName.trim()) return;
    const newSub: SyrianSubject = {
      id: `sub-${Date.now()}`,
      name: newSubjectName.trim(),
      grade: activeGrade,
      units: []
    };
    onAddSubject(newSub);
    setNewSubjectName("");
    setSelectedSubjectId(newSub.id);
  };

  const handleCreateUnit = () => {
    if (!newUnitName.trim() || !selectedSubjectId) return;
    onAddUnit(selectedSubjectId, newUnitName.trim());
    setNewUnitName("");
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 transition">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">دليل المناهج والمواد المطور</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">إدارة المواد، الوحدات التدريسية، وفصول المناهج الرسمية للشهادتين السوريتين.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-right">
        {/* Course Grades Navigation tab panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 space-y-4 transition">
            <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-indigo-500" />
              المرحلة التعليمية
            </h3>

            <div className="flex flex-col gap-2">
              {([
                "الصف التاسع",
                "بكالوريا علمي",
                "بكالوريا أدبي"
              ] as SyrianGrade[]).map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    setActiveGrade(g);
                    setSelectedSubjectId("");
                  }}
                  className={`w-full py-3.5 px-4 rounded-xl text-right text-xs font-bold transition flex items-center justify-between ${
                    g === activeGrade
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-900 shadow-sm"
                      : "bg-slate-50 hover:bg-slate-100 text-slate-700 dark:bg-slate-850 dark:text-slate-300 dark:hover:bg-slate-800"
                  }`}
                >
                  <span>{g}</span>
                  <span className="text-[10px] opacity-75">
                    ({subjects.filter((s) => s.grade === g).length} مواد)
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick add Subject Form */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 space-y-4 transition">
            <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <FolderPlus className="w-5 h-5 text-emerald-500" />
              إضافة مادة للمقرر الدراسي
            </h3>

            <div className="space-y-3">
              <input
                type="text"
                placeholder="اسم المادة المطور (مثال: الجيولوجيا)"
                value={newSubjectName}
                onChange={(e) => setNewSubjectName(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl text-xs text-right border-0"
              />
              <button
                onClick={handleCreateSubject}
                className="w-full py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                تأكيد إضافة المادة
              </button>
            </div>
          </div>
        </div>

        {/* Subjects & unit items list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 min-h-[400px] transition">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-6 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-500 animate-pulse" />
              المقررات المعتمدة لـ {activeGrade}
            </h3>

            {filtered.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-12">لا يوجد مواد دراسية مضافة لهذه الشهادة حالياً.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filtered.map((sub) => {
                  const isSelected = selectedSubjectId === sub.id;
                  return (
                    <div
                      key={sub.id}
                      onClick={() => setSelectedSubjectId(sub.id)}
                      className={`cursor-pointer border p-5 rounded-2xl text-right transition duration-200 ${
                        isSelected
                          ? "border-slate-950 dark:border-white bg-slate-50/50 dark:bg-slate-850/50"
                          : "border-slate-100 dark:border-slate-800 hover:border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="p-2 bg-slate-100 dark:bg-slate-850 rounded-xl">
                          <BookOpen className="w-4 h-4 text-slate-600" />
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSubject(sub.id);
                            if (selectedSubjectId === sub.id) setSelectedSubjectId("");
                          }}
                          className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100">{sub.name}</h4>
                      <p className="text-[10px] text-slate-400 mb-3">({sub.units.length} وحدات تدريسية)</p>

                      <div className="space-y-1 bg-white dark:bg-slate-900 p-3 rounded-xl border border-dashed text-right">
                        <p className="text-[10px] font-bold text-indigo-500 mb-1">الوحدات والباب المنهجي:</p>
                        {sub.units.length === 0 ? (
                          <p className="text-[10px] text-slate-400">لا يوجد وحدات مضافة بعد.</p>
                        ) : (
                          sub.units.map((unit, uIdx) => (
                            <div key={uIdx} className="text-xs flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-350 shrink-0"></span>
                              <span className="truncate">{unit}</span>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Append unit form inline */}
                      {isSelected && (
                        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            placeholder="اسم الوحدة المنهجية الجديدة"
                            value={newUnitName}
                            onChange={(e) => setNewUnitName(e.target.value)}
                            className="bg-slate-50 dark:bg-slate-800 border-0 rounded-lg px-2 py-1 flex-1 text-xs"
                          />
                          <button
                            onClick={handleCreateUnit}
                            className="bg-slate-900 text-white dark:bg-white dark:text-slate-900 rounded-lg px-3 py-1 text-xs font-bold whitespace-nowrap"
                          >
                            أضف
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
