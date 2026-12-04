"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { GripVertical, Plus, X } from "lucide-react";
import EditableField from "./EditableField";
import { calcAccessoryRowTotal } from "@/lib/quotation";

const COLUMN_COUNT = 4;

export default function AccessoriesTable({
  title,
  headers,
  rows,
  footerLabel,
  total,
  isCapturing,
  onUpdateTitle,
  onUpdateFooterLabel,
  onUpdateRow,
  onAddRow,
  onDeleteRow,
  onReorderRows,
}) {
  const cellRefs = useRef(new Map());
  const rowRefs = useRef([]);
  const [dragState, setDragState] = useState(null);
  const dragSessionRef = useRef(null);

  const setCellRef = useCallback((rowIdx, colIdx, el) => {
    const key = `${rowIdx}-${colIdx}`;
    if (el) {
      cellRefs.current.set(key, el);
    } else {
      cellRefs.current.delete(key);
    }
  }, []);

  // Vertical Tab navigation inside Accessories table (RTL columns: نوع -> العدد -> السعر -> مجموع)
  const handleCellKeyDown = useCallback(
    (e, rowIdx, colIdx) => {
      if (e.key !== "Tab") return;
      e.preventDefault();

      const rowCount = rows.length;
      if (rowCount === 0) return;

      let nextRow = rowIdx;
      let nextCol = colIdx;

      if (!e.shiftKey) {
        if (rowIdx + 1 < rowCount) {
          nextRow = rowIdx + 1;
        } else {
          nextRow = 0;
          nextCol = (colIdx + 1) % COLUMN_COUNT;
        }
      } else {
        if (rowIdx - 1 >= 0) {
          nextRow = rowIdx - 1;
        } else {
          nextRow = rowCount - 1;
          nextCol = (colIdx - 1 + COLUMN_COUNT) % COLUMN_COUNT;
        }
      }

      const target = cellRefs.current.get(`${nextRow}-${nextCol}`);
      if (target) {
        target.focus();
        target.select();
      }
    },
    [rows.length]
  );

  // Pointer-event vertical drag-and-drop (supports both mouse and touch)
  const handleDragPointerDown = useCallback(
    (e, fromIndex) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.preventDefault();

      const rects = rows.map((_, i) => rowRefs.current[i]?.getBoundingClientRect());
      if (!rects[fromIndex]) return;

      const midpoints = rects.map((r) => (r ? r.top + r.height / 2 : 0));
      const rowHeight = rects[fromIndex].height;
      const minDelta = (rects[0]?.top ?? rects[fromIndex].top) - rects[fromIndex].top;
      const lastRect = rects[rects.length - 1] ?? rects[fromIndex];
      const maxDelta = lastRect.bottom - rects[fromIndex].bottom;

      const session = {
        fromIndex,
        overIndex: fromIndex,
        startY: e.clientY,
        rowHeight,
        midpoints,
        minDelta,
        maxDelta,
        pointerId: e.pointerId,
      };

      dragSessionRef.current = session;
      setDragState({
        fromIndex,
        overIndex: fromIndex,
        deltaY: 0,
        rowHeight,
      });
    },
    [rows]
  );

  const isDragging = dragState !== null;

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e) => {
      const session = dragSessionRef.current;
      if (!session || e.pointerId !== session.pointerId) return;

      const rawDelta = e.clientY - session.startY;
      const deltaY = Math.max(session.minDelta, Math.min(session.maxDelta, rawDelta));
      const draggedCenterY = session.midpoints[session.fromIndex] + deltaY;

      let closestIdx = session.fromIndex;
      let closestDist = Infinity;
      for (let i = 0; i < session.midpoints.length; i += 1) {
        const dist = Math.abs(draggedCenterY - session.midpoints[i]);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      }

      session.overIndex = closestIdx;
      setDragState({
        fromIndex: session.fromIndex,
        overIndex: closestIdx,
        deltaY,
        rowHeight: session.rowHeight,
      });
    };

    const finishDrag = (e) => {
      const session = dragSessionRef.current;
      if (!session || e.pointerId !== session.pointerId) return;

      const { fromIndex, overIndex } = session;
      dragSessionRef.current = null;
      setDragState(null);

      if (fromIndex !== overIndex) {
        onReorderRows(fromIndex, overIndex);
      }
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", finishDrag);
    window.addEventListener("pointercancel", finishDrag);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", finishDrag);
      window.removeEventListener("pointercancel", finishDrag);
    };
  }, [isDragging, onReorderRows]);

  return (
    <div className="w-full">
      <div className="overflow-hidden rounded-lg border border-slate-300/90 bg-white">
        {/* Editable Top Header */}
        <div className="h-[40px] bg-[#C8102E] text-white">
          <EditableField
            value={title}
            isCapturing={isCapturing}
            ariaLabel="عنوان جدول الإكسسوارات"
            onChange={onUpdateTitle}
            onFocus={(e) => e.currentTarget.select()}
            className="px-4 text-center text-[15px] font-bold text-white focus:bg-white/15 focus:ring-white/40"
          />
        </div>

        <table dir="rtl" className="w-full table-fixed border-collapse text-sm">
          <colgroup>
            <col style={{ width: "40%" }} />
            <col style={{ width: "18%" }} />
            <col style={{ width: "20%" }} />
            <col style={{ width: "22%" }} />
          </colgroup>
          <thead>
            <tr className="h-[34px] border-b border-slate-300 bg-[#E6EEF4] text-slate-800">
              <th className="border-l border-slate-300/80 px-2 text-center text-[13px] font-bold">
                {headers.type}
              </th>
              <th className="border-l border-slate-300/80 px-2 text-center text-[13px] font-bold">
                {headers.qty}
              </th>
              <th className="border-l border-slate-300/80 px-2 text-center text-[13px] font-bold">
                {headers.price}
              </th>
              <th className="px-2 text-center text-[13px] font-bold">
                {headers.total}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => {
              const { value: computedTotal, isAuto } = calcAccessoryRowTotal(row);
              const totalDisplayValue = isAuto
                ? String(computedTotal)
                : row.manualTotal;

              // Calculate smooth vertical transform for DnD
              let rowTransform = "";
              let rowTransition = "";
              let isDraggingRow = false;

              if (dragState) {
                if (idx === dragState.fromIndex) {
                  isDraggingRow = true;
                  rowTransform = `translateY(${dragState.deltaY}px)`;
                } else if (
                  dragState.fromIndex < dragState.overIndex &&
                  idx > dragState.fromIndex &&
                  idx <= dragState.overIndex
                ) {
                  rowTransform = `translateY(-${dragState.rowHeight}px)`;
                  rowTransition = "transform 150ms cubic-bezier(0.2, 0, 0, 1)";
                } else if (
                  dragState.fromIndex > dragState.overIndex &&
                  idx < dragState.fromIndex &&
                  idx >= dragState.overIndex
                ) {
                  rowTransform = `translateY(${dragState.rowHeight}px)`;
                  rowTransition = "transform 150ms cubic-bezier(0.2, 0, 0, 1)";
                } else {
                  rowTransition = "transform 150ms cubic-bezier(0.2, 0, 0, 1)";
                }
              }

              return (
                <tr
                  key={row.id}
                  ref={(el) => {
                    rowRefs.current[idx] = el;
                  }}
                  style={
                    dragState
                      ? {
                          transform: rowTransform,
                          transition: rowTransition,
                        }
                      : undefined
                  }
                  className={`group h-[34px] border-t border-slate-200 ${
                    isDraggingRow
                      ? "relative z-20 bg-[#F8FAFC] shadow-md outline-1 outline-[#C8102E]/60"
                      : idx % 2 === 0
                        ? "bg-white"
                        : "bg-[#F8FAFC]"
                  }`}
                >
                  {/* Column 0: نوع (with absolutely positioned drag handle on right edge) */}
                  <td className="relative h-[34px] border-l border-slate-200 p-0">
                    <button
                      type="button"
                      tabIndex={-1}
                      data-export-ignore="true"
                      onPointerDown={(e) => handleDragPointerDown(e, idx)}
                      aria-label="سحب لترتيب البند"
                      title="اسحب لإعادة الترتيب"
                      className={`absolute right-0.5 top-1/2 -translate-y-1/2 z-10 flex h-6 w-5 cursor-grab touch-none items-center justify-center rounded text-slate-400 transition-opacity hover:text-[#C8102E] active:cursor-grabbing ${
                        isCapturing
                          ? "opacity-0 pointer-events-none"
                          : isDraggingRow
                            ? "opacity-100 text-[#C8102E]"
                            : "opacity-35 sm:opacity-0 sm:group-hover:opacity-100"
                      }`}
                    >
                      <GripVertical className="h-3.5 w-3.5" />
                    </button>

                    <EditableField
                      value={row.name}
                      isCapturing={isCapturing}
                      ariaLabel="نوع الإكسسوار"
                      inputRef={(el) => setCellRef(idx, 0, el)}
                      onChange={(val) => onUpdateRow(row.id, "name", val)}
                      onKeyDown={(e) => handleCellKeyDown(e, idx, 0)}
                      onFocus={(e) => e.currentTarget.select()}
                      className="px-2.5 text-center text-[13.5px] font-semibold text-slate-800"
                    />
                  </td>

                  {/* Column 1: العدد */}
                  <td className="h-[34px] border-l border-slate-200 p-0">
                    <EditableField
                      value={row.qty}
                      dir="ltr"
                      inputMode="decimal"
                      isCapturing={isCapturing}
                      ariaLabel="العدد"
                      inputRef={(el) => setCellRef(idx, 1, el)}
                      onChange={(val) => onUpdateRow(row.id, "qty", val)}
                      onKeyDown={(e) => handleCellKeyDown(e, idx, 1)}
                      onFocus={(e) => e.currentTarget.select()}
                      className="tabular-nums px-1.5 text-center text-[13.5px] font-medium text-slate-800"
                    />
                  </td>

                  {/* Column 2: السعر */}
                  <td className="h-[34px] border-l border-slate-200 p-0">
                    <EditableField
                      value={row.price}
                      dir="ltr"
                      inputMode="decimal"
                      isCapturing={isCapturing}
                      ariaLabel="السعر"
                      inputRef={(el) => setCellRef(idx, 2, el)}
                      onChange={(val) => onUpdateRow(row.id, "price", val)}
                      onKeyDown={(e) => handleCellKeyDown(e, idx, 2)}
                      onFocus={(e) => e.currentTarget.select()}
                      className="tabular-nums px-1.5 text-center text-[13.5px] font-medium text-slate-800"
                    />
                  </td>

                  {/* Column 3: مجموع (auto or manual + absolutely positioned delete button on left edge) */}
                  <td className="relative h-[34px] p-0">
                    <EditableField
                      value={totalDisplayValue}
                      dir="ltr"
                      inputMode="decimal"
                      readOnly={isAuto}
                      isCapturing={isCapturing}
                      ariaLabel="مجموع البند"
                      title={
                        isAuto
                          ? "محسوب تلقائياً (العدد × السعر)"
                          : "يمكنك إدخال المجموع يدوياً"
                      }
                      inputRef={(el) => setCellRef(idx, 3, el)}
                      onChange={(val) => onUpdateRow(row.id, "manualTotal", val)}
                      onKeyDown={(e) => handleCellKeyDown(e, idx, 3)}
                      onFocus={(e) => e.currentTarget.select()}
                      className="tabular-nums px-2 text-center text-[13.5px] font-bold text-slate-900"
                    />

                    <button
                      type="button"
                      tabIndex={-1}
                      data-export-ignore="true"
                      onClick={() => onDeleteRow(row.id)}
                      aria-label="حذف البند"
                      title="حذف البند"
                      className={`absolute left-0.5 top-1/2 -translate-y-1/2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-slate-400 shadow-xs transition-all hover:bg-red-50 hover:text-[#C8102E] ${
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

            {/* Footer Total Row */}
            <tr className="h-[40px] border-t-2 border-[#C8102E] bg-[#E6EEF4]">
              <td colSpan={3} className="h-[40px] border-l border-slate-300/80 p-0">
                <EditableField
                  value={footerLabel}
                  isCapturing={isCapturing}
                  ariaLabel="تسمية مجموع الإكسسوارات"
                  onChange={onUpdateFooterLabel}
                  onFocus={(e) => e.currentTarget.select()}
                  className="px-3 text-center text-[14px] font-bold text-slate-900"
                />
              </td>
              <td className="h-[40px] p-0">
                <div
                  dir="ltr"
                  className="tabular-nums flex h-full w-full items-center justify-center px-2 text-center text-[15px] font-extrabold text-[#C8102E]"
                >
                  {String(total)}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Add Accessory Row Button (hidden cleanly during screenshot capture) */}
      {!isCapturing ? (
        <div data-export-ignore="true" className="mt-2 flex justify-start">
          <button
            type="button"
            onClick={onAddRow}
            className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-slate-300 bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-slate-600 transition-colors hover:border-[#C8102E] hover:bg-red-50/40 hover:text-[#C8102E]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>إضافة بند</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
