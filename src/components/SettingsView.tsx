import React, { useState, useRef } from "react";
import { AppSettings, StampImage, AuditLogItem } from "../types";
import { 
  Sliders, 
  HardDrive, 
  ShieldCheck, 
  Sun, 
  Moon, 
  Type, 
  Download, 
  Upload, 
  Trash2, 
  CheckCircle2, 
  ListCheck, 
  Stamp, 
  Search, 
  RefreshCw, 
  Palette,
  Eye,
  Settings,
  HelpCircle
} from "lucide-react";

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
  onExportBackup: () => void;
  onImportBackup: (event: React.ChangeEvent<HTMLInputElement>) => void;
  auditLogs: AuditLogItem[];
  onResetApp: () => void;
}

export default function SettingsView({
  settings,
  onUpdateSettings,
  onExportBackup,
  onImportBackup,
  auditLogs = [],
  onResetApp
}: SettingsViewProps) {
  const backupFileInputRef = useRef<HTMLInputElement>(null);
  const stampFileInputRef = useRef<HTMLInputElement>(null);
  const headerLogoInputRef = useRef<HTMLInputElement>(null);

  const [settingsTab, setSettingsTab] = useState<"general" | "stamps" | "audit" | "reset">("general");

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      alert("يرجى اختيار شعار بحجم أقل من 8 ميغابايت.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      onUpdateSettings({
        ...settings,
        headerLogoUrl: base64String,
        headerLogoWidth: settings.headerLogoWidth || 60
      });
      alert("تم رفع شعار الترويسة العلوي بنجاح وسيتم اعتماده في ورقة الامتحان.");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    onUpdateSettings({
      ...settings,
      headerLogoUrl: ""
    });
    alert("تم إزالة شعار الترويسة المخصص والتحول للشعار العادي الافتراضي.");
  };

  const handleLogoWidthChange = (width: number) => {
    onUpdateSettings({
      ...settings,
      headerLogoWidth: width
    });
  };
  
  // Audits logs filters
  const [logSearchQuery, setLogSearchQuery] = useState("");
  const [logFilterAction, setLogFilterAction] = useState<string>("all");

  const handleToggleTheme = () => {
    onUpdateSettings({
      ...settings,
      theme: settings.theme === "light" ? "dark" : "light"
    });
  };

  const handleFontSizeChange = (size: "sm" | "base" | "lg" | "xl") => {
    onUpdateSettings({
      ...settings,
      fontSize: size
    });
  };

  // Watermark text properties
  const handleWatermarkText = (val: string) => {
    onUpdateSettings({ ...settings, defaultWatermarkText: val });
  };

  const handleWatermarkOpacity = (val: number) => {
    onUpdateSettings({ ...settings, watermarkOpacity: val });
  };

  const handleWatermarkSize = (val: number) => {
    onUpdateSettings({ ...settings, watermarkSize: val });
  };

  const handleWatermarkColor = (val: string) => {
    onUpdateSettings({ ...settings, watermarkColor: val });
  };

  // Advanced Logo & Transparent Stamp upload (Converts to local Base64 URL)
  const handleStampUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 8 * 1024 * 1024) {
      alert("يرجى اختيار ختم أو شعار بحجم أقل من 8 ميغابايت لتخزينه كـ Base64 مدمج.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64String = event.target?.result as string;
      const newStamp: StampImage = {
        id: `stamp-${Date.now()}`,
        name: file.name.split(".")[0] || "شعار المدرسة الجديد",
        imageUrl: base64String,
        width: 110,
        opacity: 0.90,
        position: "bottom_left"
      };

      const customStamps = [...(settings.savedStamps || []), newStamp];
      onUpdateSettings({
        ...settings,
        savedStamps: customStamps,
        activeStampId: settings.activeStampId || newStamp.id
      });
      alert(`تم رفع وتثبيت الشعار "${newStamp.name}" بنجاح في المنظومة.`);
    };
    reader.readAsDataURL(file);
  };

  const handleUpdateStampValue = (stampId: string, field: keyof StampImage, val: any) => {
    const amended = (settings.savedStamps || []).map((s) => 
      s.id === stampId ? { ...s, [field]: val } : s
    );
    onUpdateSettings({
      ...settings,
      savedStamps: amended
    });
  };

  const handleDeleteStamp = (stampId: string) => {
    const amended = (settings.savedStamps || []).filter((s) => s.id !== stampId);
    const nextActiveId = settings.activeStampId === stampId ? (amended[0]?.id || "") : settings.activeStampId;
    onUpdateSettings({
      ...settings,
      savedStamps: amended,
      activeStampId: nextActiveId
    });
    alert("تم إلغاء وحذف الختم المائي من القائمة الرسمية.");
  };

  const handleSelectActiveStamp = (stampId: string) => {
    onUpdateSettings({
      ...settings,
      activeStampId: stampId
    });
  };

  // Filters
  const filteredLogs = auditLogs.filter((log) => {
    const matchesSearch = log.description.toLowerCase().includes(logSearchQuery.toLowerCase()) ||
                          log.operator.toLowerCase().includes(logSearchQuery.toLowerCase());
    const matchesAction = logFilterAction === "all" || log.actionType === logFilterAction;
    return matchesSearch && matchesAction;
  });

  return (
    <div className="space-y-6 text-right">
      
      {/* Dynamic Intro */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200 dark:border-zinc-805 shadow-[0_1px_2px_rgba(0,0,0,0.01)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-md font-black text-slate-900 dark:text-white flex items-center gap-1.5">
            <span>⚙️</span>
            <span>لوحة التحكم الرئيسية وإعدادات ومصادقة الطبع</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            صياغة تفضيلات الشعار السوري الرسمي، الأختام المستقلة، سجل تدقيق العمليات (Audit Log)، والتصفير الكلي للبيانات الوهمية.
          </p>
        </div>

        {/* Tab triggers */}
        <div className="flex bg-slate-100 dark:bg-zinc-800 p-1 rounded-xl gap-1 shrink-0">
          <button
            onClick={() => setSettingsTab("general")}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition ${
              settingsTab === "general"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900 dark:text-zinc-350 dark:hover:text-white"
            }`}
          >
            تخصيص الهوية والترويسة
          </button>
          <button
            onClick={() => setSettingsTab("stamps")}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition ${
              settingsTab === "stamps"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900 dark:text-zinc-350 dark:hover:text-white"
            }`}
          >
            الأختام المائية والشعارات ({settings.savedStamps?.length || 0})
          </button>
          <button
            onClick={() => setSettingsTab("audit")}
            className={`px-3 py-1.5 rounded-lg text-xs font-black transition ${
              settingsTab === "audit"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900 dark:text-zinc-350 dark:hover:text-white"
            }`}
          >
            سجل العمليات (Audit Log)
          </button>
          <button
            onClick={() => setSettingsTab("reset")}
            className={`px-3 py-1.5 rounded-lg text-xs font-black text-red-650 hover:bg-red-50 dark:hover:bg-red-950/20 transition ${
              settingsTab === "reset" ? "bg-red-50 dark:bg-red-950/20 border border-red-200" : ""
            }`}
          >
            مسح البيانات والتصفير
          </button>
        </div>
      </div>

      {settingsTab === "general" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Layout UI Choice */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200 dark:border-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-5">
            <h3 className="text-xs font-black text-slate-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-blue-500" />
              <span>مظهر واجهة صانع الاختبارات</span>
            </h3>

            {/* Dark theme toggle */}
            <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-zinc-850 rounded-xl">
              <div className="flex items-center gap-2">
                {settings.theme === "light" ? <Sun className="w-4.5 h-4.5 text-amber-500" /> : <Moon className="w-4.5 h-4.5 text-blue-400" />}
                <span className="text-xs font-bold text-slate-650 dark:text-zinc-350">{settings.theme === "light" ? "مظهر النظام الفاتح" : "مظهر النظام الداكن المريح للعين"}</span>
              </div>
              <button
                type="button"
                onClick={handleToggleTheme}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-950 font-black text-xs rounded-xl shadow-xs"
              >
                تغيير المظهر ⚡
              </button>
            </div>

            {/* Font size Choice */}
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-550 dark:text-zinc-400 flex items-center gap-1.1">
                <Type className="w-4 h-4 text-slate-400" />
                <span>تباعد الخط للنماذج والطلاب</span>
              </label>
              <div className="grid grid-cols-4 gap-2 bg-slate-50 dark:bg-zinc-800 p-1 rounded-xl">
                {(["sm", "base", "lg", "xl"] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => handleFontSizeChange(sz)}
                    className={`py-2 text-[11px] font-black rounded-lg transition ${
                      settings.fontSize === sz
                        ? "bg-slate-900 text-white shadow dark:bg-white dark:text-slate-900"
                        : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
                    }`}
                  >
                    {sz === "sm" ? "مكثف" : sz === "base" ? "طبيعي" : sz === "lg" ? "كبير" : "كبير جداً"}
                  </button>
                ))}
              </div>
            </div>

            {/* Watermark Section */}
            <div className="pt-4 border-t border-gray-150 dark:border-zinc-800 space-y-4">
              <h4 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                <Palette className="w-4 h-4 text-purple-500" />
                <span>الشكل المطور للعلامامة المائية النصية</span>
              </h4>

              <div className="space-y-3 font-medium text-xs">
                <div>
                  <label className="block text-slate-500 mb-1.5 font-bold">النص المطبوع في الخلفية</label>
                  <input
                    type="text"
                    value={settings.defaultWatermarkText}
                    onChange={(e) => handleWatermarkText(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-500 mb-1.5 font-bold">لون العلامة المائية</label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={settings.watermarkColor || "#E2E8F0"}
                        onChange={(e) => handleWatermarkColor(e.target.value)}
                        className="w-8 h-8 rounded border overflow-hidden cursor-pointer"
                      />
                      <input
                        type="text"
                        value={settings.watermarkColor || "#E2E8F0"}
                        onChange={(e) => handleWatermarkColor(e.target.value)}
                        className="flex-1 px-2.5 bg-slate-50 dark:bg-zinc-800 border-0 rounded text-center text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-500 mb-1.5 font-bold">حجم خط العلامة (px)</label>
                    <input
                      type="number"
                      min={10}
                      max={90}
                      value={settings.watermarkSize}
                      onChange={(e) => handleWatermarkSize(Number(e.target.value))}
                      className="w-full px-3.5 py-2 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg text-xs text-center font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-500 mb-1.5 font-bold">شفافية الطبع المائي ({Math.round((settings.watermarkOpacity || 0.12) * 100)}%)</label>
                  <input
                    type="range"
                    min="1"
                    max="100"
                    value={Math.round((settings.watermarkOpacity || 0.12) * 100)}
                    onChange={(e) => handleWatermarkOpacity(Number(e.target.value) / 100)}
                    className="w-full accent-blue-600"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* School Credentials Panel */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200 dark:border-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-4">
            <h3 className="text-xs font-black text-slate-400 dark:text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>ترويسة وهوية الامتحانات الموحدة</span>
            </h3>

            <div className="space-y-3 font-medium text-xs">
              <div>
                <label className="block text-slate-500 mb-1 font-bold">الجهة الإدارية / الوزارة العليا</label>
                <input
                  type="text"
                  value={settings.institutionName}
                  onChange={(e) => onUpdateSettings({ ...settings, institutionName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-zinc-850 border-0 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1 font-bold">اسم المدرسة / الثانوية العامة</label>
                <input
                  type="text"
                  value={settings.schoolName}
                  onChange={(e) => onUpdateSettings({ ...settings, schoolName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-zinc-850 border-0 rounded-lg text-xs font-black"
                />
              </div>

              <div>
                <label className="block text-slate-500 mb-1 font-bold">اسم المدرس لورقة التوقيع</label>
                <input
                  type="text"
                  value={settings.teacherName}
                  onChange={(e) => onUpdateSettings({ ...settings, teacherName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-zinc-850 border-0 rounded-lg text-xs"
                />
              </div>

              {/* Custom Header Logo Upload Section */}
              <div className="pt-3 border-t border-dashed border-gray-150 dark:border-zinc-800 space-y-2.5">
                <span className="block text-slate-500 font-bold text-xs">شعار الترويسة العلوي المخصص لمستند الامتحان (بديل الختم الدائري الافتراضي)</span>
                
                {settings.headerLogoUrl ? (
                  <div className="bg-slate-50 dark:bg-zinc-850 p-3 rounded-lg border border-gray-150 dark:border-zinc-800 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 p-1 flex items-center justify-center overflow-hidden shrink-0 rounded-lg">
                        <img 
                          src={settings.headerLogoUrl} 
                          alt="شعار الترويسة المخصص" 
                          className="max-h-full max-w-full object-contain"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="flex-1 space-y-1">
                        <p className="text-xs font-black text-slate-800 dark:text-zinc-200">تم تفعيل شعار الترويسة بنجاح</p>
                        <button
                          type="button"
                          onClick={handleRemoveLogo}
                          className="text-[10px] font-black text-rose-600 hover:text-rose-700 flex items-center gap-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>إزالة الشعار والرجوع للافتراضي</span>
                        </button>
                      </div>
                    </div>

                    {/* Width slider */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[10px] font-bold text-slate-450">
                        <span>عرض الشعار بالورقة:</span>
                        <span className="font-mono text-slate-650 dark:text-zinc-350">{settings.headerLogoWidth || 60}px</span>
                      </div>
                      <input 
                        type="range"
                        min="25"
                        max="140"
                        value={settings.headerLogoWidth || 60}
                        onChange={(e) => handleLogoWidthChange(Number(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-50 dark:bg-zinc-850 border border-dashed border-gray-200 dark:border-zinc-800 p-3.5 rounded-lg text-center space-y-2">
                    <p className="text-[10px] text-slate-450 leading-relaxed font-bold">سيتوضح ورقة الامتحان بشعار الجمهورية الدائري الافتراضي. يمكنك رفع شعار مدرسة، معهد، أو وزارة التربية هنا.</p>
                    <button
                      type="button"
                      onClick={() => headerLogoInputRef.current?.click()}
                      className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-950 font-black text-[11px] rounded-lg shadow-xs inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>رفع الشعار المخصص</span>
                    </button>
                    <input 
                      ref={headerLogoInputRef}
                      type="file"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Backups Integration block */}
            <div className="pt-4 border-t border-gray-150 dark:border-zinc-800/80 space-y-3">
              <h4 className="text-xs font-extrabold text-slate-700 dark:text-zinc-300 flex items-center gap-1">
                <HardDrive className="w-3.5 h-3.5 text-slate-400" />
                <span>النسخ التام والترحيل</span>
              </h4>
              <p className="text-[10px] text-slate-450 leading-relaxed pr-2">
                يدعم التطبيق الاحتفاظ بجميع قوالب الأسئلة ومفاتيح حلول الأتمتة محلياً برقم معرّف مشفّر. صيانة قاعدة بيانات المدرس بمستند واحد احتياطي.
              </p>
              
              <div className="flex gap-2.5 pt-1">
                <button
                  onClick={onExportBackup}
                  className="flex-1 py-2 bg-slate-50 hover:bg-slate-100 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-705 dark:text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 border border-gray-200 dark:border-zinc-700"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>تصدير الاحتياطي JSON</span>
                </button>
                <button
                  onClick={() => backupFileInputRef.current?.click()}
                  className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-950 text-xs font-black rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>استعادة الملف</span>
                </button>
                <input
                  ref={backupFileInputRef}
                  type="file"
                  accept=".json"
                  onChange={onImportBackup}
                  className="hidden"
                />
              </div>
            </div>

          </div>

        </div>
      )}

      {settingsTab === "stamps" && (
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200 dark:border-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-6">
          
          <div className="flex justify-between items-center pb-3 border-b border-gray-150 dark:border-zinc-800">
            <div>
              <h3 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                <Stamp className="w-4 h-4 text-rose-500" />
                <span>إدارة الأختام المائية الرسمية واللوغوهات الشفافة</span>
              </h3>
              <p className="text-[10px] text-slate-450 mt-1">تضمين أختام الإدارة وتوقيع المدرس وشعار محافظة دمشق المعتمد وحفظها في باقة مخصصة للاختيار مرئياً.</p>
            </div>

            <button
              onClick={() => stampFileInputRef.current?.click()}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-black flex items-center gap-1.5 shadow-xs transition"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>تحميل ختم جديد (PNG شفاف)</span>
            </button>
            <input
              ref={stampFileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleStampUpload}
              className="hidden"
            />
          </div>

          {/* Stamps Loop Grid */}
          {(!settings.savedStamps || settings.savedStamps.length === 0) ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <Stamp className="w-12 h-12 text-slate-200 mx-auto" />
              <p className="font-extrabold text-xs">لا يوجد أختام مخصصة محفوظة بعد</p>
              <p className="text-[10px] text-slate-400 max-w-sm mx-auto">قم بتحميل الختم الرسمي للمدرسة أو توقيعك الشخصي بصيغة PNG شفافة ذات خلفية معزولة لإدراجه بالجانب المناسب للورقة.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {settings.savedStamps.map((stamp) => {
                const isActive = settings.activeStampId === stamp.id;
                return (
                  <div 
                    key={stamp.id} 
                    className={`p-4 rounded-xl border relative transition-all flex flex-col justify-between space-y-4 ${
                      isActive 
                        ? "bg-rose-50/20 border-rose-400 " 
                        : "bg-white border-gray-200 dark:bg-zinc-850 dark:border-zinc-800"
                    }`}
                  >
                    
                    {/* Stamp Name & Selector */}
                    <div className="flex justify-between items-start gap-3">
                      <div className="space-y-0.5 text-right">
                        <h4 className="font-black text-xs text-slate-905 dark:text-white">{stamp.name}</h4>
                        <span className="text-[9px] text-slate-400 dark:text-zinc-500">حجم الملف: Base64 مدمج</span>
                      </div>

                      <button
                        onClick={() => handleSelectActiveStamp(stamp.id)}
                        className={`px-2.5 py-1 rounded text-[9px] font-black ${
                          isActive
                            ? "bg-rose-600 text-white"
                            : "bg-gray-150 text-slate-655 hover:bg-gray-200 dark:bg-zinc-800 dark:text-zinc-300"
                        }`}
                      >
                        {isActive ? "نشط بالمسودة" : "تفعيل كأول خيار"}
                      </button>
                    </div>

                    {/* Preview Box with Transparent Grid details */}
                    <div className="h-28 bg-[#fafafa] dark:bg-zinc-900 border rounded-lg flex items-center justify-center overflow-hidden p-2 relative">
                      <img
                        src={stamp.imageUrl}
                        alt={stamp.name}
                        className="max-h-full max-w-full object-contain"
                        style={{ opacity: stamp.opacity }}
                        referrerPolicy="no-referrer"
                      />
                      <span className="absolute bottom-1 right-2 bg-black/60 text-white text-[8px] font-mono px-1 rounded">
                        موضع: {stamp.position}
                      </span>
                    </div>

                    {/* Tune options values */}
                    <div className="space-y-2.5 text-[10px] font-bold">
                      
                      {/* Name editor text */}
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-slate-450">اسم الختم:</span>
                        <input
                          type="text"
                          value={stamp.name}
                          onChange={(e) => handleUpdateStampValue(stamp.id, "name", e.target.value)}
                          className="px-2 py-0.5 border-0 bg-gray-50 dark:bg-zinc-805 text-right rounded w-36 text-[10px]"
                        />
                      </div>

                      {/* Position Choice select */}
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-slate-450">موضع الختم بالورقة:</span>
                        <select
                          value={stamp.position}
                          onChange={(e) => handleUpdateStampValue(stamp.id, "position", e.target.value)}
                          className="px-1.5 py-0.5 border-0 bg-gray-50 dark:bg-zinc-805 rounded text-[10px]"
                        >
                          <option value="top_right">أعلى اليمين</option>
                          <option value="top_left">أعلى اليسار</option>
                          <option value="bottom_right">أسفل اليمين</option>
                          <option value="bottom_left">أسفل اليسار</option>
                          <option value="center">مركز الميدان</option>
                        </select>
                      </div>

                      {/* Width px */}
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-slate-450">عرض الختم (px):</span>
                        <input
                          type="number"
                          value={stamp.width}
                          onChange={(e) => handleUpdateStampValue(stamp.id, "width", Number(e.target.value))}
                          className="px-1 py-0.5 border-0 bg-gray-50 dark:bg-zinc-805 text-center rounded w-16 font-mono"
                        />
                      </div>

                      {/* Opacity */}
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-slate-450">شفافية الختم ({Math.round(stamp.opacity * 100)}%):</span>
                        <input
                          type="range"
                          min="1"
                          max="100"
                          value={Math.round(stamp.opacity * 100)}
                          onChange={(e) => handleUpdateStampValue(stamp.id, "opacity", Number(e.target.value) / 100)}
                          className="w-24 border-0"
                        />
                      </div>

                    </div>

                    {/* Delete button */}
                    <button
                      onClick={() => handleDeleteStamp(stamp.id)}
                      className="w-full py-1 bg-rose-50 hover:bg-rose-100 text-rose-550 border border-rose-200/50 rounded-lg text-[10px] font-black flex items-center justify-center gap-1 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف الختم من الباقة</span>
                    </button>

                  </div>
                );
              })}
            </div>
          )}

        </div>
      )}

      {settingsTab === "audit" && (
        <div className="bg-white dark:bg-zinc-900 rounded-xl p-5 border border-gray-200 dark:border-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.015)] space-y-4">
          
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-gray-150">
            <div>
              <h3 className="text-xs font-black text-slate-800 dark:text-white flex items-center gap-1.5">
                <ListCheck className="w-4 h-4 text-indigo-505" />
                <span>سجل تدقيق ومراجعة العمليات لمدير النظام (Audit Log Console)</span>
              </h3>
              <p className="text-[10px] text-slate-450 mt-1">سجل رقمي لحظي آمن لتسلسلات أحداث المدرسين لحماية الامتحانات من التلاعب أو التسريب.</p>
            </div>

            <div className="flex gap-2 text-xs font-bold leading-none">
              <span className="bg-slate-50 dark:bg-zinc-800 px-3 py-1.5 rounded-lg text-slate-655 font-mono">
                مجموع العمليات: {auditLogs.length} سطر
              </span>
            </div>
          </div>

          {/* Keyword and classification filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="relative col-span-2">
              <Search className="absolute right-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="ابحث بالكلمات المفتاحية كاسم المدرس أو تفاصيل الإجراء..."
                value={logSearchQuery}
                onChange={(e) => setLogSearchQuery(e.target.value)}
                className="w-full text-xs pr-9 pl-3 py-2 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg"
              />
            </div>

            <div>
              <select
                value={logFilterAction}
                onChange={(e) => setLogFilterAction(e.target.value)}
                className="w-full text-xs py-2 px-3 bg-slate-50 dark:bg-zinc-800 border-0 rounded-lg"
              >
                <option value="all">كل العمليات مجتمعة</option>
                <option value="إضافة سؤال">إضافة أسئلة</option>
                <option value="تعديل سؤال">تعديل أسئلة</option>
                <option value="حذف سؤال">حذف أسئلة</option>
                <option value="استيراد أسئلة">استيراد الأسئلة OCR</option>
                <option value="إنشاء اختبار">توليد اختبارات</option>
                <option value="طباعة اختبار">طباعة امتحانات رسمية</option>
                <option value="تصحيح أتمتة">تصحيح أوراق تظليل</option>
                <option value="تصفير التطبيق">تصفير المنصة والبيانات</option>
              </select>
            </div>
          </div>

          {/* Interactive Logs List container */}
          <div className="border border-gray-150 rounded-xl overflow-hidden">
            <div className="max-h-96 overflow-y-auto">
              <table className="w-full text-xs text-right font-sans divide-y divide-gray-100 dark:divide-zinc-800">
                <thead>
                  <tr className="text-[10px] text-slate-400 font-extrabold uppercase bg-gray-50 dark:bg-zinc-850/50 py-2">
                    <th className="p-3">التاريخ والوقت</th>
                    <th className="p-3">نوع العملية</th>
                    <th className="p-3">الوصف والتفاصيل</th>
                    <th className="p-3">منفذ الإجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-zinc-850 font-medium">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-slate-400">لا يوجد عمليات مطابقة لبنود البحث الحالية.</td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => {
                      let badgeColor = "bg-gray-100 text-gray-700";
                      if (log.actionType === "إضافة سؤال" || log.actionType === "استيراد أسئلة") badgeColor = "bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400";
                      else if (log.actionType === "تعديل سؤال") badgeColor = "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400";
                      else if (log.actionType === "حذف سؤال" || log.actionType === "تصفير التطبيق") badgeColor = "bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-455";
                      else if (log.actionType === "إنشاء اختبار" || log.actionType === "تصحيح أتمتة") badgeColor = "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400";

                      return (
                        <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-zinc-850/40">
                          <td className="p-3 text-slate-450 dark:text-zinc-550 font-mono tracking-tight text-[10px] w-40">
                            {new Date(log.timestamp).toLocaleDateString("ar-SY", { day: "numeric", month: "numeric" })} {new Date(log.timestamp).toLocaleTimeString("ar-SY", { hour: "2-digit", minute: "2-digit" })}
                          </td>
                          <td className="p-3 w-32">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black ${badgeColor}`}>
                              {log.actionType}
                            </span>
                          </td>
                          <td className="p-3 text-slate-800 dark:text-zinc-200">{log.description}</td>
                          <td className="p-3 text-slate-500 font-extrabold w-36">{log.operator}</td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {settingsTab === "reset" && (
        <div className="bg-red-50/20 dark:bg-red-950/5 rounded-xl p-5 border border-red-200 dark:border-red-900/40 space-y-4">
          <div className="space-y-1">
            <h3 className="text-xs font-black text-red-700 dark:text-red-400 flex items-center gap-1.5">
              <span>⚠️</span>
              <span>تدمير البيانات الوهمية والتصفير كلياً (Hard Reset Control)</span>
            </h3>
            <p className="text-[11px] text-red-650 leading-relaxed">
              تحذير حاسم: يؤدي النقر على تصفير التطبيق أدناه لطلب تدمير وحذف كافة الأسئلة المحملة بقاعدة البيانات والمواد والامتحانات والأختام المدرسية المخصصة بشكل فوري ولا يمكن استرجاعها مطلقاً إلا في حال قمت مسبقاً بتصدير نسخة ترحيل JSON احتياطية.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={onResetApp}
              className="px-6 py-3 bg-red-650 hover:bg-red-700 text-white font-black text-xs rounded-lg transition shadow-xs flex items-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" />
              <span>نعم، تصفير بنوك المنصة والبدء من الصفر</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
