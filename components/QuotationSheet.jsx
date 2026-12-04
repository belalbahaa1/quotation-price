"use client";

import Logo from "./Logo";
import EditableField from "./EditableField";
import MaterialsTable from "./MaterialsTable";
import AccessoriesTable from "./AccessoriesTable";
import { calcQuotationTotals } from "@/lib/quotation";

export default function QuotationSheet({
  sheetRef,
  quotation,
  isCapturing,
  onUpdateField,
  onUpdateSpec,
  onUpdateSignature,
  onUpdateMaterialRow,
  onAddMaterialRow,
  onDeleteMaterialRow,
  onUpdateAccessoryRow,
  onAddAccessoryRow,
  onDeleteAccessoryRow,
  onReorderAccessories,
}) {
  const { accessoriesTotal, grandTotal } = calcQuotationTotals(quotation);

  return (
    <div className="sheet-scroll w-full overflow-x-auto pb-4">
      <div className="mx-auto min-w-[1040px] max-w-[1120px] px-3">
        <div
          ref={sheetRef}
          className="rounded-2xl border border-slate-200/90 border-t-4 border-t-[#C8102E] bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.07)]"
        >
          {/* Side-by-side two-column layout: physical LEFT = Company/Client/Materials, physical RIGHT = Accessories */}
          <div dir="ltr" className="grid grid-cols-12 items-start gap-6">
            {/* LEFT SECTION */}
            <div className="col-span-6 flex flex-col gap-4">
              {/* 1. Company Header Box */}
              <div
                dir="ltr"
                className="flex items-center gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3.5"
              >
                <Logo size={58} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <h1 className="text-[17px] font-extrabold leading-snug tracking-wide text-slate-900">
                    {quotation.companyName}
                  </h1>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <span className="h-[3px] w-14 rounded-full bg-[#C8102E]" />
                    <span className="h-[3px] w-4 rounded-full bg-[#15803D]" />
                    <span className="h-[3px] w-8 rounded-full bg-[#C7DDF0]" />
                  </div>
                </div>
              </div>

              {/* 2. Client Info Box (All fields inline-editable) */}
              <div
                dir="rtl"
                className="rounded-xl border border-[#C8102E]/25 bg-[#F8FAFC] px-5 py-4"
              >
                {/* Centered Title */}
                <div className="h-[36px] border-b border-[#C8102E]/20 pb-1">
                  <EditableField
                    value={quotation.clientTitle}
                    dir="rtl"
                    isCapturing={isCapturing}
                    ariaLabel="اسم العميل وعنوان العرض"
                    onChange={(val) => onUpdateField("clientTitle", val)}
                    onFocus={(e) => e.currentTarget.select()}
                    className="px-2 text-center text-[17px] font-extrabold text-[#C8102E]"
                  />
                </div>

                {/* Centered Specs (3 editable lines) */}
                <div className="mt-2.5 flex flex-col gap-0.5">
                  {quotation.specs.map((specLine, idx) => (
                    <div key={idx} className="h-[29px]">
                      <EditableField
                        value={specLine}
                        dir="rtl"
                        isCapturing={isCapturing}
                        ariaLabel={`مواصفات ${idx + 1}`}
                        onChange={(val) => onUpdateSpec(idx, val)}
                        onFocus={(e) => e.currentTarget.select()}
                        className="px-2 text-center text-[14.5px] font-semibold text-slate-800"
                      />
                    </div>
                  ))}
                </div>

                {/* Left-aligned Signature Block (editable) */}
                <div dir="ltr" className="mt-3 flex justify-start border-t border-slate-200/80 pt-2.5">
                  <div className="flex w-[180px] flex-col gap-0.5">
                    <div className="h-[25px]">
                      <EditableField
                        value={quotation.signature[0]}
                        dir="ltr"
                        isCapturing={isCapturing}
                        ariaLabel="التاريخ"
                        onChange={(val) => onUpdateSignature(0, val)}
                        onFocus={(e) => e.currentTarget.select()}
                        className="tabular-nums px-1.5 text-left text-[13px] font-semibold text-slate-600"
                      />
                    </div>
                    <div className="h-[25px]">
                      <EditableField
                        value={quotation.signature[1]}
                        dir="rtl"
                        isCapturing={isCapturing}
                        ariaLabel="مقدمه لسيادتكم"
                        onChange={(val) => onUpdateSignature(1, val)}
                        onFocus={(e) => e.currentTarget.select()}
                        className="px-1.5 text-left text-[13px] font-semibold text-slate-600"
                      />
                    </div>
                    <div className="h-[26px]">
                      <EditableField
                        value={quotation.signature[2]}
                        dir="rtl"
                        isCapturing={isCapturing}
                        ariaLabel="التوقيع"
                        onChange={(val) => onUpdateSignature(2, val)}
                        onFocus={(e) => e.currentTarget.select()}
                        className="px-1.5 text-left text-[14px] font-bold text-slate-900"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 3. Materials Table */}
              <div dir="rtl">
                <MaterialsTable
                  materials={quotation.materials}
                  headers={quotation.materialsHeaders}
                  linkedAccessoriesLabel={quotation.linkedAccessoriesLabel}
                  grandTotalLabel={quotation.grandTotalLabel}
                  accessoriesTotal={accessoriesTotal}
                  grandTotal={grandTotal}
                  isCapturing={isCapturing}
                  onUpdateRow={onUpdateMaterialRow}
                  onAddRow={onAddMaterialRow}
                  onDeleteRow={onDeleteMaterialRow}
                  onUpdateField={onUpdateField}
                />
              </div>
            </div>

            {/* RIGHT SECTION: Accessories Table */}
            <div dir="rtl" className="col-span-6">
              <AccessoriesTable
                title={quotation.accessoriesTitle}
                headers={quotation.accessoriesHeaders}
                rows={quotation.accessories}
                footerLabel={quotation.accessoriesFooterLabel}
                total={accessoriesTotal}
                isCapturing={isCapturing}
                onUpdateTitle={(val) => onUpdateField("accessoriesTitle", val)}
                onUpdateFooterLabel={(val) => onUpdateField("accessoriesFooterLabel", val)}
                onUpdateRow={onUpdateAccessoryRow}
                onAddRow={onAddAccessoryRow}
                onDeleteRow={onDeleteAccessoryRow}
                onReorderRows={onReorderAccessories}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
