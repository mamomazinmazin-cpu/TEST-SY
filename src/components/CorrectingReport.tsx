import React, { useState } from "react";
import { FileSpreadsheet, Printer, Search, Award, CheckCircle2, AlertCircle } from "lucide-react";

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

interface CorrectingReportProps {
  results: StudentResult[];
  subject: string;
  grade: string;
  onExportExcel?: () => void;
  onViewDetails?: (std: StudentResult) => void;
}

export default function CorrectingReport({
  results,
  subject,
  grade,
  onExportExcel,
  onViewDetails
}: CorrectingReportProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "ناجح" | "راسب">("all");

  const filteredResults = results.filter((res) => {
    const matchesSearch = res.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || res.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getPassPercentage = () => {
    if (results.length === 0) return 0;
    const passes = results.filter(r => r.status === "ناجح").length;
    return Math.round((passes / results.length) * 100);
  };

  const getAverageScore = () => {
    if (results.length === 0) return 0;
    const sum = results.reduce((acc, r) => acc + r.score, 0);
    return Math.round(sum / results.length);
  };

  const handlePrintPDF = () => {
    // Generate specialized report print style dynamic overlay
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("يرجى السماح بالنوافذ المنبثقة لطباعة التقرير.");
      return;
    }

    const rowsHtml = results.map((r, i) => `
      <tr style="border-bottom: 1px solid #ddd; text-align: right;">
        <td style="padding: 10px; font-weight: bold;">${i + 1}</td>
        <td style="padding: 10px; font-weight: bold;">${r.name}</td>
        <td style="padding: 10px; text-align: center; font-size: 14px; font-weight: bold;">${r.score} / ${r.maxScore}</td>
        <td style="padding: 10px; text-align: center; color: #10b981; font-weight: bold;">${r.correctCount}</td>
        <td style="padding: 10px; text-align: center; color: #ef4444; font-weight: bold;">${r.incorrectCount}</td>
        <td style="padding: 10px; text-align: center; font-family: monospace; font-weight: bold;">${r.successRate}%</td>
        <td style="padding: 10px; text-align: center;">
          <span style="padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; ${
            r.status === "ناجح" 
              ? "background-color: #ecfdf5; color: #047857;" 
              : "background-color: #fef2f2; color: #b91c1c;"
          }">${r.status}</span>
        </td>
      </tr>
    `).join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="ar" dir="rtl">
      <head>
        <meta charset="UTF-8">
        <title>تقرير نتائج التصحيح الآلي - ${subject}</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background-color: #fff;
            color: #111;
            padding: 40px;
            margin: 0;
          }
          .header-table {
            width: 100%;
            border-bottom: 3px double #000;
            padding-bottom: 20px;
            margin-bottom: 30px;
          }
          .header-cell {
            vertical-align: top;
          }
          h1 {
            font-size: 20px;
            margin: 0 0 10px 0;
            font-weight: 900;
          }
          h2 {
            font-size: 15px;
            margin: 0 0 5px 0;
            color: #555;
          }
          .stats-grid {
            display: grid;
            grid-cols-3: repeat(3, minmax(0, 1fr));
            display: flex;
            justify-content: space-between;
            gap: 20px;
            margin-bottom: 30px;
          }
          .stats-card {
            flex: 1;
            border: 1px solid #ccc;
            border-radius: 8px;
            padding: 15px;
            text-align: center;
            background-color: #fafafa;
          }
          .stats-title {
            font-size: 11px;
            color: #666;
            margin-bottom: 5px;
            font-weight: bold;
          }
          .stats-val {
            font-size: 20px;
            font-weight: 900;
            color: #111;
          }
          table.report-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          table.report-table th {
            background-color: #f3f4f6;
            padding: 12px 10px;
            font-weight: bold;
            font-size: 12px;
            border-bottom: 2px solid #374151;
            text-align: right;
          }
          .footer-section {
            margin-top: 50px;
            border-top: 1px dashed #bbb;
            padding-top: 15px;
            text-align: center;
            color: #666;
            font-size: 11px;
          }
          @media print {
            body { padding: 0; }
            .no-print-btn { display: none; }
          }
        </style>
      </head>
      <body>
        <table class="header-table">
          <tr>
            <td class="header-cell" style="width: 35%; text-align: right; line-height: 1.6;">
              <strong>الجمهورية العربية السورية</strong><br/>
              <strong>وزارة التربية والتعليم</strong><br/>
              <strong>مستند تقرير امتحاني مؤتمت</strong>
            </td>
            <td class="header-cell" style="width: 30%; text-align: center;">
              <div style="font-size: 32px; margin-bottom: 5px;">📊</div>
              <h1 style="font-size: 18px; font-weight: 900;">تقرير نتائج تصنيف الفحص النهائي</h1>
              <span style="font-size: 11px; color:#555; background-color:#eaeaea; padding: 2px 8px; border-radius:10px;">القارئ الضوئي السوري</span>
            </td>
            <td class="header-cell" style="width: 35%; text-align: left; line-height: 1.6;">
              التاريخ: ${new Date().toLocaleDateString("ar-SY")}<br/>
              المادة الدراسية: ${subject}<br/>
              المستوى: ${grade}
            </td>
          </tr>
        </table>

        <!-- Statistics grid summary -->
        <div class="stats-grid">
          <div class="stats-card">
            <div class="stats-title">متوسط علامات الطلاب</div>
            <div class="stats-val" style="color: #2563eb;">${getAverageScore()} / 600</div>
          </div>
          <div class="stats-card">
            <div class="stats-title">إجمالي أوراق التصحيح الآمنة</div>
            <div class="stats-val">${results.length} طلاب</div>
          </div>
          <div class="stats-card">
            <div class="stats-title">نسبة النجاح الكلية</div>
            <div class="stats-val" style="color: #10b981;">${getPassPercentage()}%</div>
          </div>
        </div>

        <!-- Student results table -->
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 50px;">رقم</th>
              <th>اسم الطالب</th>
              <th style="text-align: center;">الدرجة النهائية / 600</th>
              <th style="text-align: center;">إجابات صحيحة</th>
              <th style="text-align: center;">إجابات خاطئة</th>
              <th style="text-align: center;">معدل الدقة %</th>
              <th style="text-align: center;">القرار الامتحاني</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>

        <div class="footer-section">
          تقرير تصحيح فوري مُصَدَّر من نظام صانع الاختبارات السوري الشامل للامتحانات المؤتمتة بالتوافق مع القارئ الضوئي OMR.
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200 dark:border-zinc-805 shadow-md space-y-5" id="correcting-report-section">
      
      {/* Header and tools */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 dark:border-zinc-800 pb-4">
        <div>
          <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-500" />
            <span>تقرير التصحيح والتدقيق الآلي الإلكتروني (CorrectingReport)</span>
          </h3>
          <p className="text-xs text-slate-450 mt-1">
            مستند إحصائي مدمج لمراجعة كشوف علامات تلامذة مادة <strong className="text-slate-700 dark:text-zinc-200">{subject}</strong> لشعبة <strong className="text-slate-700 dark:text-zinc-200">{grade}</strong>.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2">
          {onExportExcel && (
            <button
              onClick={onExportExcel}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 rounded-lg text-xs font-black transition-all"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>تصدير Excel (CSV)</span>
            </button>
          )}
          
          <button
            onClick={handlePrintPDF}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-black transition-all shadow-sm"
            id="print-pdf-report-btn"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة وتصدير التقرير PDF</span>
          </button>
        </div>
      </div>

      {/* Grid statistics summaries */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-50 dark:bg-zinc-850 p-4 rounded-xl border border-gray-200/50 dark:border-zinc-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] text-slate-400 font-extrabold uppercase">متوسط درجات المجموعة</p>
            <p className="text-lg font-black font-mono text-blue-600 dark:text-blue-400">{getAverageScore()} / 600</p>
          </div>
          <span className="text-2xl">📈</span>
        </div>
        
        <div className="bg-slate-50 dark:bg-zinc-850 p-4 rounded-xl border border-gray-200/50 dark:border-zinc-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] text-slate-400 font-extrabold uppercase">أوراق تم تفتيشها ضوئياً</p>
            <p className="text-lg font-black font-mono text-slate-800 dark:text-zinc-100">{results.length} طالب</p>
          </div>
          <span className="text-2xl">📝</span>
        </div>

        <div className="bg-slate-50 dark:bg-zinc-850 p-4 rounded-xl border border-gray-200/50 dark:border-zinc-800 flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="text-[10px] text-slate-400 font-extrabold uppercase">نسبة النجاح الافتراضية</p>
            <p className="text-lg font-black font-mono text-emerald-600 dark:text-emerald-400">{getPassPercentage()}%</p>
          </div>
          <span className="text-2xl">🎓</span>
        </div>
      </div>

      {/* Filters bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-zinc-850 p-3 rounded-xl border border-gray-200/40 dark:border-zinc-800/60">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="ابحث عن تلميذ بالاسم المكتمل..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full text-xs pr-9 pl-3 py-2 bg-white dark:bg-zinc-900 border border-gray-250/50 dark:border-zinc-750 rounded-lg text-slate-800 dark:text-zinc-200 focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-slate-450">الحالة الكلية:</span>
          <div className="flex bg-white dark:bg-zinc-800 p-1 rounded-lg border border-gray-200/50 dark:border-zinc-750 gap-1.5">
            {(["all", "ناجح", "راسب"] as const).map((status) => (
              <button
                key={status}
                onClick={() => setStatusFilter(status)}
                className={`px-2.5 py-1 text-[10px] font-black rounded-md transition-colors ${
                  statusFilter === status
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                    : "text-slate-550 hover:text-slate-800 dark:hover:text-zinc-200"
                }`}
              >
                {status === "all" ? "الكل" : status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="border border-gray-150 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs font-medium text-right font-sans divide-y divide-gray-100 dark:divide-zinc-800">
            <thead>
              <tr className="text-[10px] text-slate-400 font-extrabold uppercase bg-gray-50 dark:bg-zinc-850/50">
                <th className="p-3">#</th>
                <th className="p-3">اسم الطالب الكامل</th>
                <th className="p-3 text-center">علم العلامة / 600</th>
                <th className="p-3 text-center">صحيح</th>
                <th className="p-3 text-center">خاطئ</th>
                <th className="p-3 text-center">معدل النجاح والدقة</th>
                <th className="p-3 text-center">قرار اللجنة</th>
                {onViewDetails && <th className="p-3 text-left">التفاصيل</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-850 font-medium">
              {filteredResults.length === 0 ? (
                <tr>
                  <td colSpan={onViewDetails ? 8 : 7} className="p-8 text-center text-slate-400 dark:text-zinc-500">
                    <div className="flex flex-col items-center justify-center space-y-1.5">
                      <AlertCircle className="w-7 h-7 text-slate-300" />
                      <p className="font-extrabold text-[11px]">لا يوجد نتائج تصحيح ضابطة متوفرة تحت معيار الفلترة الحالي.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredResults.map((std, idx) => (
                  <tr key={std.id} className="hover:bg-slate-50 dark:hover:bg-zinc-850/30 transition-colors">
                    <td className="p-3 font-mono font-bold text-slate-400">{idx + 1}</td>
                    <td className="p-3 font-extrabold text-slate-900 dark:text-zinc-150">{std.name}</td>
                    <td className="p-3 text-center font-bold text-slate-905 dark:text-white text-sm">{std.score}</td>
                    <td className="p-3 text-center text-emerald-600 font-mono font-extrabold">{std.correctCount}</td>
                    <td className="p-3 text-center text-rose-500 font-mono font-extrabold">{std.incorrectCount}</td>
                    <td className="p-3 text-center font-mono font-extrabold text-slate-550 dark:text-zinc-350">{std.successRate}%</td>
                    <td className="p-3 text-center">
                      <span className={`px-2.5 py-0.5 rounded text-[10px] font-black inline-block ${
                        std.status === "ناجح"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400"
                          : "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400"
                      }`}>
                        {std.status}
                      </span>
                    </td>
                    {onViewDetails && (
                      <td className="p-3 text-left">
                        <button
                          onClick={() => onViewDetails(std)}
                          className="text-blue-600 hover:text-blue-700 hover:underline font-extrabold text-[10px]"
                        >
                          عرض ورقة التخطيط
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
