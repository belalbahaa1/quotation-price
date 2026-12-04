"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { domToBlob } from "modern-screenshot";
import QuotationTabs from "@/components/QuotationTabs";
import ScreenshotBar from "@/components/ScreenshotBar";
import QuotationSheet from "@/components/QuotationSheet";
import {
  createDeterministicInitialQuotation,
  createDefaultQuotation,
  extractTabTitle,
  loadStoredTabs,
  saveStoredTabs,
  makeId,
} from "@/lib/quotation";

const INITIAL_TAB = createDeterministicInitialQuotation();

export default function QuotationPage() {
  const [tabs, setTabs] = useState([INITIAL_TAB]);
  const [activeTabId, setActiveTabId] = useState(INITIAL_TAB.id);
  const [hydrated, setHydrated] = useState(false);

  const [isCapturing, setIsCapturing] = useState(false);
  const [capturedImage, setCapturedImage] = useState(null);
  const [captureError, setCaptureError] = useState("");

  const sheetRef = useRef(null);
  const capturedUrlRef = useRef(null);

  // Safe client-side hydration from localStorage (prevents SSR hydration mismatch)
  useEffect(() => {
    const stored = loadStoredTabs();
    if (stored) {
      setTabs(stored.tabs);
      setActiveTabId(stored.activeTabId);
    }
    setHydrated(true);
  }, []);

  // Auto-persist tabs and activeTabId to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    saveStoredTabs(tabs, activeTabId);
  }, [tabs, activeTabId, hydrated]);

  // Revoke object URL on unmount
  useEffect(() => {
    return () => {
      if (capturedUrlRef.current) {
        URL.revokeObjectURL(capturedUrlRef.current);
      }
    };
  }, []);

  const activeQuotation =
    tabs.find((t) => t.id === activeTabId) ?? tabs[0];

  const updateActiveQuotation = useCallback(
    (updater) => {
      setTabs((prev) =>
        prev.map((tab) => (tab.id === activeTabId ? updater(tab) : tab))
      );
    },
    [activeTabId]
  );

  // Clear previous screenshot URL helper
  const clearCapture = useCallback(() => {
    if (capturedUrlRef.current) {
      URL.revokeObjectURL(capturedUrlRef.current);
      capturedUrlRef.current = null;
    }
    setCapturedImage(null);
    setCaptureError("");
  }, []);

  // Tab Actions
  const handleSelectTab = useCallback(
    (tabId) => {
      setActiveTabId(tabId);
      clearCapture();
    },
    [clearCapture]
  );

  const handleAddTab = useCallback(() => {
    const newTab = createDefaultQuotation(makeId("tab"), true);
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
    clearCapture();
  }, [clearCapture]);

  const handleDeleteTab = useCallback(
    (tabId) => {
      clearCapture();
      setTabs((prev) => {
        if (prev.length <= 1) {
          const fresh = createDefaultQuotation(makeId("tab"), false);
          setActiveTabId(fresh.id);
          return [fresh];
        }
        const idx = prev.findIndex((t) => t.id === tabId);
        const remaining = prev.filter((t) => t.id !== tabId);
        if (tabId === activeTabId) {
          const nextTab = remaining[Math.min(idx, remaining.length - 1)];
          setActiveTabId(nextTab.id);
        }
        return remaining;
      });
    },
    [activeTabId, clearCapture]
  );

  // Quotation Field Updaters
  const handleUpdateField = useCallback(
    (field, value) => {
      updateActiveQuotation((q) => ({ ...q, [field]: value }));
    },
    [updateActiveQuotation]
  );

  const handleUpdateSpec = useCallback(
    (index, value) => {
      updateActiveQuotation((q) => {
        const nextSpecs = [...q.specs];
        nextSpecs[index] = value;
        return { ...q, specs: nextSpecs };
      });
    },
    [updateActiveQuotation]
  );

  const handleUpdateSignature = useCallback(
    (index, value) => {
      updateActiveQuotation((q) => {
        const nextSig = [...q.signature];
        nextSig[index] = value;
        return { ...q, signature: nextSig };
      });
    },
    [updateActiveQuotation]
  );

  // Materials Table Updaters
  const handleUpdateMaterialRow = useCallback(
    (rowId, field, value) => {
      updateActiveQuotation((q) => ({
        ...q,
        materials: q.materials.map((row) =>
          row.id === rowId ? { ...row, [field]: value } : row
        ),
      }));
    },
    [updateActiveQuotation]
  );

  const handleAddMaterialRow = useCallback(() => {
    updateActiveQuotation((q) => ({
      ...q,
      materials: [
        ...q.materials,
        { id: makeId("mat"), name: "", meters: "", price: "" },
      ],
    }));
  }, [updateActiveQuotation]);

  const handleDeleteMaterialRow = useCallback(
    (rowId) => {
      updateActiveQuotation((q) => ({
        ...q,
        materials: q.materials.filter((row) => row.id !== rowId),
      }));
    },
    [updateActiveQuotation]
  );

  // Accessories Table Updaters
  const handleUpdateAccessoryRow = useCallback(
    (rowId, field, value) => {
      updateActiveQuotation((q) => ({
        ...q,
        accessories: q.accessories.map((row) =>
          row.id === rowId ? { ...row, [field]: value } : row
        ),
      }));
    },
    [updateActiveQuotation]
  );

  const handleAddAccessoryRow = useCallback(() => {
    updateActiveQuotation((q) => ({
      ...q,
      accessories: [
        ...q.accessories,
        { id: makeId("acc"), name: "", qty: "", price: "", manualTotal: "" },
      ],
    }));
  }, [updateActiveQuotation]);

  const handleDeleteAccessoryRow = useCallback(
    (rowId) => {
      updateActiveQuotation((q) => ({
        ...q,
        accessories: q.accessories.filter((row) => row.id !== rowId),
      }));
    },
    [updateActiveQuotation]
  );

  const handleReorderAccessories = useCallback(
    (fromIndex, toIndex) => {
      if (fromIndex === toIndex) return;
      updateActiveQuotation((q) => {
        const next = [...q.accessories];
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return { ...q, accessories: next };
      });
    },
    [updateActiveQuotation]
  );

  // Pixel-Perfect Retina Screenshot Capture
  const handleCaptureScreenshot = useCallback(async () => {
    if (!sheetRef.current || isCapturing) return;

    setCaptureError("");

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    setIsCapturing(true);

    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      // Wait two animation frames so inputs cleanly swap to static text spans
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );

      const blob = await domToBlob(sheetRef.current, {
        scale: 2,
        type: "image/png",
        backgroundColor: "#ffffff",
        filter: (node) =>
          !(node instanceof HTMLElement && node.dataset?.exportIgnore === "true"),
      });

      if (!blob) {
        throw new Error("تعذر إنشاء الصورة");
      }

      if (capturedUrlRef.current) {
        URL.revokeObjectURL(capturedUrlRef.current);
      }

      const url = URL.createObjectURL(blob);
      capturedUrlRef.current = url;
      setCapturedImage({ blob, url });
    } catch {
      setCaptureError("حدث خطأ أثناء التقاط الصورة. يرجى المحاولة مرة أخرى.");
    } finally {
      setIsCapturing(false);
    }
  }, [isCapturing]);

  const activeClientName = extractTabTitle(activeQuotation?.clientTitle);

  return (
    <div className="min-h-screen bg-[#E6EEF4] pb-10">
      {/* Browser-Style Client Tabs (Outside Screenshot Area) */}
      <QuotationTabs
        tabs={tabs}
        activeTabId={activeTabId}
        onSelectTab={handleSelectTab}
        onAddTab={handleAddTab}
        onDeleteTab={handleDeleteTab}
      />

      {/* Compact Action & Screenshot Preview Bar (Outside Screenshot Area) */}
      <ScreenshotBar
        clientName={activeClientName}
        isCapturing={isCapturing}
        capturedImage={capturedImage}
        captureError={captureError}
        onCapture={handleCaptureScreenshot}
        onClearCapture={clearCapture}
      />

      {/* Fixed-Width Desktop Quotation Canvas */}
      <main className="mt-5">
        <QuotationSheet
          sheetRef={sheetRef}
          quotation={activeQuotation}
          isCapturing={isCapturing}
          onUpdateField={handleUpdateField}
          onUpdateSpec={handleUpdateSpec}
          onUpdateSignature={handleUpdateSignature}
          onUpdateMaterialRow={handleUpdateMaterialRow}
          onAddMaterialRow={handleAddMaterialRow}
          onDeleteMaterialRow={handleDeleteMaterialRow}
          onUpdateAccessoryRow={handleUpdateAccessoryRow}
          onAddAccessoryRow={handleAddAccessoryRow}
          onDeleteAccessoryRow={handleDeleteAccessoryRow}
          onReorderAccessories={handleReorderAccessories}
        />
      </main>
    </div>
  );
}
