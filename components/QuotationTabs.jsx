"use client";

import { useState, useEffect } from "react";
import { Plus, X, FileText, AlertTriangle } from "lucide-react";
import { extractTabTitle } from "@/lib/quotation";

export default function QuotationTabs({
  tabs,
  activeTabId,
  onSelectTab,
  onAddTab,
  onDeleteTab,
}) {
  const [confirmTab, setConfirmTab] = useState(null);

  useEffect(() => {
    if (!confirmTab) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setConfirmTab(null);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [confirmTab]);

  const handleRequestClose = (e, tab) => {
    e.stopPropagation();
    setConfirmTab(tab);
  };

  const handleConfirmDelete = () => {
    if (!confirmTab) return;
    onDeleteTab(confirmTab.id);
    setConfirmTab(null);
  };

  return (
    <>
      <div
        dir="rtl"
        className="w-full bg-[#DCE6EE] border-b border-slate-300/80 pt-2 px-3 select-none"
      >
        <div className="mx-auto flex max-w-[1120px] items-end gap-1 overflow-x-auto pb-0">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            const title = extractTabTitle(tab.clientTitle);

            return (
              <div
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                tabIndex={0}
                onClick={() => onSelectTab(tab.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectTab(tab.id);
                  }
                }}
                title={title}
                className={`group relative flex h-9 min-w-[140px] max-w-[230px] shrink-0 cursor-pointer items-center justify-between gap-2 rounded-t-lg px-3 text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-[#F8FAFC] text-slate-900 shadow-[0_-1px_4px_rgba(15,23,42,0.06)] border-t-2 border-x border-t-[#C8102E] border-x-slate-300/80 -mb-px z-10"
                    : "bg-[#CBD8E4]/75 text-slate-600 hover:bg-[#D5E1EC] hover:text-slate-800 border border-transparent"
                }`}
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  <FileText
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? "text-[#C8102E]" : "text-slate-500"
                    }`}
                  />
                  <span className="truncate">{title}</span>
                </div>

                <button
                  type="button"
                  onClick={(e) => handleRequestClose(e, tab)}
                  aria-label={`إغلاق ${title}`}
                  title="إغلاق التبويب"
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                    isActive
                      ? "text-slate-400 hover:bg-red-50 hover:text-[#C8102E]"
                      : "text-slate-500 opacity-70 hover:bg-slate-300/70 hover:text-[#C8102E] group-hover:opacity-100"
                  }`}
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            );
          })}

          <button
            type="button"
            onClick={onAddTab}
            aria-label="إضافة عرض سعر جديد"
            title="إضافة عرض سعر جديد"
            className="mb-1 mr-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-white/80 hover:text-[#C8102E] active:scale-95"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Lightweight Delete Confirmation Modal */}
      {confirmTab ? (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-tab-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
          onClick={() => setConfirmTab(null)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#C8102E]">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 id="delete-tab-title" className="text-base font-bold text-slate-900">
                  تأكيد حذف عرض السعر
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  هل أنت متأكد من حذف تبويب{" "}
                  <span className="font-bold text-slate-900">
                    &ldquo;{extractTabTitle(confirmTab.clientTitle)}&rdquo;
                  </span>
                  ؟
                  {tabs.length === 1
                    ? " سيتم إعادة التبويب إلى القالب الافتراضي الجديد."
                    : " لا يمكن التراجع عن هذه الخطوة."}
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmTab(null)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-1.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-[#C8102E] px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-[#A50D26]"
              >
                حذف
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
