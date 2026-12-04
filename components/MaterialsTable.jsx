"use client";

import { Plus, X } from "lucide-react";
import EditableField from "./EditableField";
import { calcMaterialRowTotal } from "@/lib/quotation";

export default function MaterialsTable({
  materials,
  headers,
  linkedAccessoriesLabel,
  grandTotalLabel,
  accessoriesTotal,
  grandTotal,
  isCapturing,
  onUpdateRow,
  onAddRow,
  onDeleteRow,
  onUpdateField,
}) {
  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-lg border border-slate-300/90 bg-white">
        <table dir="rtl" className="w-full table-fixed border-collapse text-sm">
          <colgroup>
            <col style={{ width: "34%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "26%" }} />
          </colgroup>
          <thead>
            <tr className="h-[38px] bg-[#C8102E] text-white">
              <th className="border-l border-white/25 px-2 text-center text-[13px] font-bold">
                {headers.material}
              </th>
              <th className="border-l border-white/25 px-2 text-center text-[13px] font-bold">
                {headers.meters}
              </th>
              <th className="border-l border-white/25 px-2 text-center text-[13px] font-bold">
                {headers.price}
              </th>
              <th className="px-2 text-center text-[13px] font-bold">
                {headers.total}
              </th>
            </tr>
          </thead>
          <tbody>
            {materials.map((row, idx) => {
              const rowTotal = calcMaterialRowTotal(row);
              return (
                <tr
                  key={row.id}
                  className={`group h-[38px] border-t border-slate-200 ${
                    idx % 2 === 0 ? "bg-white" : "bg-[#F8FAFC]"
                  }`}
                >
                  <td className="h-[38px] border-l border-slate-200 p-0">
                    <EditableField
                      value={row.name}
                      isCapturing={isCapturing}
                      ariaLabel="الخامه"
                      onChange={(val) => onUpdateRow(row.id, "name", val)}
                      onFocus={(e) => e.currentTarget.select()}
                      className="px-2.5 text-center text-[14px] font-semibold text-slate-800"
                    />
                  </td>
                  <td className="h-[38px] border-l border-slate-200 p-0">
                    <EditableField
                      value={row.meters}
                      dir="ltr"
                      inputMode="decimal"
                      isCapturing={isCapturing}
                      ariaLabel="متر"
                      onChange={(val) => onUpdateRow(row.id, "meters", val)}
                      onFocus={(e) => e.currentTarget.select()}
                      className="tabular-nums px-2 text-center text-[14px] font-medium text-slate-800"
                    />
                  </td>
                  <td className="h-[38px] border-l border-slate-200 p-0">
                    <EditableField
                      value={row.price}
                      dir="ltr"
                      inputMode="decimal"
                      isCapturing={isCapturing}
                      ariaLabel="سعر المتر"
                      onChange={(val) => onUpdateRow(row.id, "price", val)}
                      onFocus={(e) => e.currentTarget.select()}
                      className="tabular-nums px-2 text-center text-[14px] font-medium text-slate-800"
                    />
                  </td>
                  <td className="relative h-[38px] p-0">
                    <div
                      dir="ltr"
                      className="tabular-nums flex h-full w-full items-center justify-center px-2 text-center text-[14px] font-bold text-slate-900"
                    >
                      {rowTotal !== null ? String(rowTotal) : "\u00A0"}
                    </div>

                    <button
                      type="button"
                      tabIndex={-1}
                      data-export-ignore="true"
                      onClick={() => onDeleteRow(row.id)}
                      aria-label="حذف الخامة"
                      title="حذف الخامة"
                      className={`absolute left-1 top-1/2 -translate-y-1/2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-slate-400 shadow-xs transition-all hover:bg-red-50 hover:text-[#C8102E] ${
                        isCapturing
                          ? "opacity-0 pointer-events-none"
                          : "opacity-0 group-hover:opacity-100 focus:opacity-100"
                      }`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}

            {/* Linked Accessories Row */}
            <tr className="h-[38px] border-t border-slate-300 bg-[#E6EEF4]/75">
              <td className="h-[38px] border-l border-slate-200 p-0">
                <EditableField
                  value={linkedAccessoriesLabel}
                  isCapturing={isCapturing}
                  ariaLabel="تسمية الإكسسوار"
                  onChange={(val) => onUpdateField("linkedAccessoriesLabel", val)}
                  onFocus={(e) => e.currentTarget.select()}
                  className="px-2.5 text-center text-[14px] font-bold text-slate-800"
                />
              </td>
              <td className="h-[38px] border-l border-slate-200 p-0" />
              <td className="h-[38px] border-l border-slate-200 p-0" />
              <td className="h-[38px] p-0">
                <div
                  dir="ltr"
                  className="tabular-nums flex h-full w-full items-center justify-center px-2 text-center text-[14px] font-bold text-slate-900"
                >
                  {String(accessoriesTotal)}
                </div>
              </td>
            </tr>

            {/* Grand Total Row */}
            <tr className="h-[44px] border-t-2 border-[#C8102E] bg-[#C8102E] text-white">
              <td colSpan={3} className="h-[44px] border-l border-white/25 p-0">
                <EditableField
                  value={grandTotalLabel}
                  isCapturing={isCapturing}
                  ariaLabel="تسمية الإجمالي الكلي"
                  onChange={(val) => onUpdateField("grandTotalLabel", val)}
                  onFocus={(e) => e.currentTarget.select()}
                  className="px-3 text-center text-[13.5px] font-bold text-white focus:bg-white/15 focus:ring-white/40"
                />
              </td>
              <td className="h-[44px] p-0">
                <div
                  dir="ltr"
                  className="tabular-nums flex h-full w-full items-center justify-center px-2 text-center text-[16px] font-extrabold text-white"
                >
                  {String(grandTotal)}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Add Material Button (hidden cleanly during screenshot capture) */}
      {!isCapturing ? (
        <div data-export-ignore="true" className="mt-2 flex justify-start">
          <button
            type="button"
            onClick={onAddRow}
            className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-slate-300 bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-[#C8102E] hover:bg-red-50/40 hover:text-[#C8102E]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>إضافة خامة</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
