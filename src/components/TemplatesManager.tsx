import React, { useState } from "react";
import { ExamTemplate, SyrianGrade } from "../types";
import { FileSignature, ShieldAlert, Sparkles, Sliders, CheckCircle2, Award, Plus, Layers, Trash2 } from "lucide-react";

interface TemplatesManagerProps {
  templates: ExamTemplate[];
  onAddTemplate: (temp: ExamTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onLoadTemplate: (temp: ExamTemplate) => void;
}

export default function TemplatesManager({
  templates,
  onAddTemplate,
  onDeleteTemplate,
  onLoadTemplate
}: TemplatesManagerProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [grade, setGrade] = useState<SyrianGrade>("الصف التاسع");
  const [subject, setSubject] = useState("الرياضيات");
  const [totalScore, setTotalScore] = useState(600);

  // Layout Percentages
  const [mcqs, setMcqs] = useState(40);
  const [tf, setTf] = useState(20);
  const [blanks, setBlanks] = useState(20);
  const [essay, setEssay] = useState(20);

  const handleCreate = () => {
    if (!name.trim()) return;

    const newTemp: ExamTemplate = {
      id: `t-${Date.now()}`,
      name: name.trim(),
      description: description.trim(),
      grade,
      subject,
      totalScore,
      distribution: {
        mcqs,
        true_false: tf,
        fill_blanks: blanks,
        essay,
        matching: 0,
        ordering: 0,
        problems: 0,
        explain: 0,
        deduction: 0,
        image_based: 0
      }
    };

    onAddTemplate(newTemp);
    setName("");
    setDescription("");
    alert("تم حفظ النموذج الجديد الحالي في لوحة القوالب بنجاح.");
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 transition">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">إدارية قوالب الأسئلة والتقييم المتكاملة</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">تحليل وتصميم نمط تدرج أسئلة الامتحانات الرسمية السابقة وحفظ هيكلية التوزيع للامتحانات الجديدة.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-right">
        {/* Save current exam as template details */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-105 dark:border-slate-880 space-y-4 transition">
            <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-500" />
              صياغة وإنشاء قالب مخصص
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">اسم القالب الفريد</label>
                <input
                  type="text"
                  placeholder="مثال: قالب أتمتة البكالوريا المطور"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-white rounded-xl text-xs text-right border-0"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 mb-1">وصف موجز للمدرسين</label>
                <input
                  type="text"
                  placeholder="مثال: يقسم الامتحان لـ 4 مجموعات محورية"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-white border-0 rounded-xl text-xs text-right"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">الشهادة / المادة</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(e.target.value as SyrianGrade)}
                    className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-800 rounded text-[10px]"
                  >
                    <option value="الصف التاسع">التاسع</option>
                    <option value="بكالوريا علمي">علمي</option>
                    <option value="بكالوريا أدبي">أدبي</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1">المادة</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-2 py-1.5 bg-slate-50 dark:bg-slate-800 rounded text-[10px] text-right"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 gap-1 space-y-2">
                <p className="text-[10px] font-bold text-indigo-500 mb-1">تحديد نسب الأسئلة %:</p>
                <div className="flex justify-between text-[11px] text-slate-700 dark:text-slate-350">
                  <span>أتمتة (اختياري)</span>
                  <input
                    type="number"
                    value={mcqs}
                    onChange={(e) => setMcqs(Number(e.target.value))}
                    className="w-12 bg-slate-50 text-center rounded text-xs py-0.5 border-0 focus:ring-0"
                  />
                </div>
                <div className="flex justify-between text-[11px] text-slate-705 dark:text-slate-350">
                  <span>صح وخطأ</span>
                  <input
                    type="number"
                    value={tf}
                    onChange={(e) => setTf(Number(e.target.value))}
                    className="w-12 bg-slate-50 text-center rounded text-xs py-0.5 border-0 focus:ring-0"
                  />
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>مقالي ومسائل</span>
                  <input
                    type="number"
                    value={essay}
                    onChange={(e) => setEssay(Number(e.target.value))}
                    className="w-12 bg-slate-50 text-center rounded text-xs py-0.5 border-0 focus:ring-0"
                  />
                </div>
              </div>

              <div className="text-[10px] text-slate-400 mt-2">
                تأكد أن مجموع النسب هو 100% ليحاكي معيار الفحص المطور.
              </div>

              <button
                onClick={handleCreate}
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 text-white rounded-xl text-xs font-bold transition mt-3"
              >
                تأكيد حفظ قالب النمط
              </button>
            </div>
          </div>
        </div>

        {/* Templates cards deck list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-100 dark:border-slate-800 min-h-[400px] transition">
            <h3 className="text-base font-bold text-slate-850 dark:text-slate-100 mb-6 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-500 animate-bounce" />
              قوالب الامتحانات الوطنية المحفوظة في التطبيق
            </h3>

            {templates.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-12">لا يوجد قوالب محفوظة حالياً.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {templates.map((temp) => (
                  <div
                    key={temp.id}
                    className="border border-slate-100 dark:border-slate-800 p-5 rounded-2xl text-right transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex justify-between items-center mb-3">
                        <span className="p-1.5 bg-indigo-50 dark:bg-indigo-950/20 text-indigo-700 dark:text-indigo-400 rounded-lg text-[9px] font-bold">
                          {temp.grade}
                        </span>
                        <button
                          onClick={() => onDeleteTemplate(temp.id)}
                          className="p-1 text-slate-350 hover:text-rose-600 rounded"
                          title="حذف القالب"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-100 mb-1">{temp.name}</h4>
                      <p className="text-[11px] text-slate-450 mb-3 leading-relaxed">{temp.description}</p>

                      {/* Display distribution breakdown list */}
                      <div className="grid grid-cols-2 gap-2 bg-slate-50 dark:bg-slate-850 p-3 rounded-xl border border-dashed text-right text-[10px] text-slate-600 dark:text-slate-400 mb-4">
                        <div className="flex justify-between">
                          <span>مادة:</span>
                          <span className="font-bold text-slate-800 dark:text-slate-200">{temp.subject}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>درجة الفحص:</span>
                          <span className="font-bold text-slate-y00 dark:text-slate-200">{temp.totalScore} د</span>
                        </div>
                        <div className="flex justify-between">
                          <span>أتمتة:</span>
                          <span className="font-semibold">{temp.distribution.mcqs}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>صح/خطأ:</span>
                          <span className="font-semibold">{temp.distribution.true_false}%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>مقالي/مسائل:</span>
                          <span className="font-semibold">{temp.distribution.essay}%</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onLoadTemplate(temp)}
                      className="w-full py-2 bg-slate-50 hover:bg-slate-800 dark:bg-slate-850 hover:text-white text-slate-800 dark:text-slate-200 font-bold rounded-xl text-xs transition"
                    >
                      تحميل وتطبيق نمط هذا القالب الآن
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
