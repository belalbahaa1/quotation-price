"use client";

import { useState, useEffect } from "react";
import {
  Camera,
  Download,
  Copy,
  Check,
  MessageCircle,
  X,
  Loader2,
  ZoomIn,
} from "lucide-react";

export default function ScreenshotBar({
  clientName,
  isCapturing,
  capturedImage,
  captureError,
  onCapture,
  onClearCapture,
}) {
  const [copied, setCopied] = useState(false);
  const [waFeedback, setWaFeedback] = useState("");
  const [showFullPreview, setShowFullPreview] = useState(false);

  useEffect(() => {
    setCopied(false);
    setWaFeedback("");
  }, [capturedImage?.url]);

  useEffect(() => {
    if (!showFullPreview) return;
    const onKey = (e) => {
      if (e.key === "Escape") setShowFullPreview(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showFullPreview]);

  const safeFilename = () => {
    const clean = (clientName || "quotation")
      .replace(/[\\/:*?"<>|]+/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 60);
    return `REHAB-EXCEPTION-${clean || "quotation"}.png`;
  };

  const handleDownload = () => {
    if (!capturedImage?.url) return;
    const a = document.createElement("a");
    a.href = capturedImage.url;
    a.download = safeFilename();
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const copyBlobToClipboard = async (blob) => {
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard &&
      typeof window !== "undefined" &&
      typeof window.ClipboardItem !== "undefined"
    ) {
      await navigator.clipboard.write([
        new window.ClipboardItem({ "image/png": blob }),
      ]);
      return true;
    }
    return false;
  };

  const handleCopyImage = async () => {
    if (!capturedImage?.blob) return;
    try {
      const ok = await copyBlobToClipboard(capturedImage.blob);
      if (ok) {
        setCopied(true);
        setWaFeedback("");
        setTimeout(() => setCopied(false), 2500);
      } else {
        setWaFeedback("المتصفح لا يدعم نسخ الصور مباشرة — استخدم تحميل PNG");
      }
    } catch {
      setWaFeedback("تعذر النسخ التلقائي — يمكنك استخدام تحميل PNG");
    }
  };

  const handleWhatsAppShare = async () => {
    if (!capturedImage?.blob) return;
    const filename = safeFilename();
    const file = new File([capturedImage.blob], filename, { type: "image/png" });

    // Mobile / supported browsers: native Web Share API with PNG file
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({
          files: [file],
          title: `عرض سعر - ${clientName}`,
        });
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }

    // Desktop fallback: copy PNG image + open WhatsApp Web/App
    let didCopy = false;
    try {
      didCopy = await copyBlobToClipboard(capturedImage.blob);
    } catch {
      didCopy = false;
    }

    if (didCopy) {
      setCopied(true);
      setWaFeedback("تم نسخ الصورة — افتح المحادثة واضغط Ctrl+V للصقها في واتساب");
    } else {
      setWaFeedback("قم بتحميل الصورة ثم إرفاقها في محادثة واتساب");
    }

    window.open("https://wa.me/", "_blank", "noopener,noreferrer");
  };

  return (
    <>
      {/* Compact Action Strip (outside captured sheet) */}
      <div dir="rtl" className="w-full border-b border-slate-200/90 bg-[#F8FAFC] px-3 py-2.5">
        <div className="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span className="inline-block h-2 w-2 rounded-full bg-[#C8102E]" />
            <span>عرض السعر الحالي:</span>
            <span className="font-bold text-slate-900">{clientName}</span>
          </div>

          <button
            type="button"
            disabled={isCapturing}
            onClick={onCapture}
            className="inline-flex items-center gap-2 rounded-lg bg-[#C8102E] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#A50D26] disabled:cursor-wait disabled:opacity-70"
          >
            {isCapturing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>جاري التقاط الصورة...</span>
              </>
            ) : (
              <>
                <Camera className="h-4 w-4" />
                <span>التقاط صورة للعرض</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error Notice */}
      {captureError ? (
        <div dir="rtl" className="mx-auto mt-3 max-w-[1120px] px-3">
          <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-[#C8102E]">
            <span>{captureError}</span>
            <button
              type="button"
              onClick={onClearCapture}
              aria-label="إغلاق التنبيه"
              className="rounded p-1 hover:bg-red-100"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Compact Captured Screenshot Toast / Action Bar */}
      {capturedImage ? (
        <div dir="rtl" className="mx-auto mt-3 max-w-[1120px] px-3">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-sm">
            <div className="flex items-center gap-3">
              {/* Live Thumbnail Preview */}
              <button
                type="button"
                onClick={() => setShowFullPreview(true)}
                title="معاينة الصورة بالحجم الكامل"
                className="group relative h-14 w-24 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC] shadow-xs"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={capturedImage.url}
                  alt="معاينة صورة عرض السعر"
                  className="h-full w-full object-contain"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-slate-900/35 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <ZoomIn className="h-4 w-4" />
                </span>
              </button>

              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900">
                  تم تجهيز صورة عرض السعر بجودة عالية (PNG)
                </p>
                {waFeedback ? (
                  <p className="mt-0.5 text-[11px] font-semibold text-[#15803D]">
                    {waFeedback}
                  </p>
                ) : (
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    اضغط على المعاينة للتكبير أو اختر التحميل أو النسخ أو الإرسال عبر واتساب
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5 text-slate-600" />
                <span>تحميل PNG</span>
              </button>

              <button
                type="button"
                onClick={handleCopyImage}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 transition-colors hover:bg-slate-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#15803D]" />
                    <span className="text-[#15803D]">تم النسخ</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-600" />
                    <span>نسخ الصورة</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#15803D] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#166534]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>إرسال عبر واتساب</span>
              </button>

              <button
                type="button"
                onClick={onClearCapture}
                aria-label="إغلاق شريط المعاينة"
                title="إغلاق"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Fullscreen Lightbox Preview Modal */}
      {showFullPreview && capturedImage ? (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label="معاينة الصورة"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs"
          onClick={() => setShowFullPreview(false)}
        >
          <div
            className="relative max-h-[92vh] max-w-[95vw] overflow-auto rounded-2xl bg-white p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowFullPreview(false)}
              aria-label="إغلاق المعاينة"
              className="absolute left-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/75 text-white transition-colors hover:bg-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={capturedImage.url}
              alt="صورة عرض السعر بالحجم الكامل"
              className="block max-h-[85vh] w-auto rounded-xl"
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
