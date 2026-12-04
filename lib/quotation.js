export const STORAGE_KEY = "rehab_exception_quotations_v1";

const ARABIC_DIGITS_MAP = {
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
  "٫": ".",
  "٬": "",
};

let idCounter = 0;

export function makeId(prefix = "id") {
  idCounter += 1;
  return `${prefix}_${Date.now().toString(36)}_${idCounter}_${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeNumericString(value) {
  if (value === null || value === undefined) return "";
  return String(value)
    .replace(/[٠-٩٫٬]/g, (ch) => ARABIC_DIGITS_MAP[ch] ?? ch)
    .replace(/,/g, "")
    .trim();
}

export function parseNum(value) {
  const normalized = normalizeNumericString(value);
  if (normalized === "") return null;
  const num = Number(normalized);
  return Number.isFinite(num) ? num : null;
}

export function calcMaterialRowTotal(row) {
  const meters = parseNum(row.meters);
  const price = parseNum(row.price);
  if (meters === null || price === null) return null;
  return Math.round(meters * price);
}

export function calcAccessoryRowTotal(row) {
  const qty = parseNum(row.qty);
  const price = parseNum(row.price);
  if (qty !== null && price !== null) {
    return {
      value: Math.round(qty * price),
      isAuto: true,
    };
  }
  const manual = parseNum(row.manualTotal);
  return {
    value: manual,
    isAuto: false,
  };
}

export function calcQuotationTotals(quotation) {
  const accessoriesTotal = quotation.accessories.reduce((sum, row) => {
    const { value } = calcAccessoryRowTotal(row);
    return sum + (value ?? 0);
  }, 0);

  const materialsTotal = quotation.materials.reduce((sum, row) => {
    const total = calcMaterialRowTotal(row);
    return sum + (total ?? 0);
  }, 0);

  return {
    accessoriesTotal,
    materialsTotal,
    grandTotal: materialsTotal + accessoriesTotal,
  };
}

export function extractTabTitle(clientTitle) {
  const raw = (clientTitle || "").trim();
  if (!raw) return "عرض سعر جديد";
  const stripped = raw
    .replace(/^هذا\s+العرض\s+خاص\s*(بـ|ب)?\s*/u, "")
    .replace(/^[:\-–—\s]+/u, "")
    .trim();
  return stripped || "عرض سعر جديد";
}

export function createDefaultQuotation(id = makeId("tab"), isBlankClient = false) {
  return {
    id,
    companyName: "REHAB EXCEPTION FOR KITCHENS AND WINDOWS",
    clientTitle: isBlankClient ? "هذا العرض خاص " : "هذا العرض خاص م/ عز الدين محمد",
    specs: [
      "مطبخ خامه hpl - poly lac",
      "شاسيه كونتر",
      "شرقاوي - فنيه - عمده",
    ],
    signature: [
      "17/11/2026",
      "مقدمه لسيادتكم",
      "م/ بلال",
    ],
    materialsHeaders: {
      material: "الخامه",
      meters: "متر",
      price: "سعر المتر",
      total: "المجموع",
    },
    materials: [
      { id: makeId("mat"), name: "poly lac", meters: "7.89", price: "7500" },
      { id: makeId("mat"), name: "hpl", meters: "24.06", price: "5500" },
      { id: makeId("mat"), name: "رخام", meters: "12.62", price: "5450" },
    ],
    linkedAccessoriesLabel: "اكسسوار",
    grandTotalLabel: "مجموع الامتار بالاكسسوارات قبل الخصم",
    accessoriesTitle: "الاكسسوارات",
    accessoriesHeaders: {
      type: "نوع",
      qty: "العدد",
      price: "السعر",
      total: "مجموع",
    },
    accessories: [
      { id: makeId("acc"), name: "مقابض بلت ان", qty: "13.91", price: "650", manualTotal: "" },
      { id: makeId("acc"), name: "ليد", qty: "16.02", price: "650", manualTotal: "" },
      { id: makeId("acc"), name: "زجاج كبير", qty: "3", price: "3400", manualTotal: "" },
      { id: makeId("acc"), name: "زجاج صغير", qty: "4", price: "2000", manualTotal: "" },
      { id: makeId("acc"), name: "مطبقيه ثابته", qty: "1", price: "3350", manualTotal: "" },
      { id: makeId("acc"), name: "ترولي", qty: "1", price: "4500", manualTotal: "" },
      { id: makeId("acc"), name: "تريو خضار", qty: "2", price: "1550", manualTotal: "" },
      { id: makeId("acc"), name: "مقسم معالق", qty: "1", price: "1400", manualTotal: "" },
      { id: makeId("acc"), name: "مقسم توابل", qty: "1", price: "1400", manualTotal: "" },
      { id: makeId("acc"), name: "مقسم صواني", qty: "1", price: "1400", manualTotal: "" },
      { id: makeId("acc"), name: "مقسم مقشات", qty: "1", price: "1400", manualTotal: "" },
      { id: makeId("acc"), name: "تاتش", qty: "7", price: "350", manualTotal: "" },
      { id: makeId("acc"), name: "باكم", qty: "10", price: "550", manualTotal: "" },
      { id: makeId("acc"), name: "نقل", qty: "", price: "", manualTotal: "3200" },
      { id: makeId("acc"), name: "", qty: "", price: "", manualTotal: "" },
      { id: makeId("acc"), name: "", qty: "", price: "", manualTotal: "" },
    ],
    accessoriesFooterLabel: "المجموع",
  };
}

// Deterministic SSR initial state so server HTML and first client render always match with zero hydration warnings
export function createDeterministicInitialQuotation() {
  return {
    id: "tab_initial",
    companyName: "REHAB EXCEPTION FOR KITCHENS AND WINDOWS",
    clientTitle: "هذا العرض خاص م/ عز الدين محمد",
    specs: [
      "مطبخ خامه hpl - poly lac",
      "شاسيه كونتر",
      "شرقاوي - فنيه - عمده",
    ],
    signature: [
      "17/11/2026",
      "مقدمه لسيادتكم",
      "م/ بلال",
    ],
    materialsHeaders: {
      material: "الخامه",
      meters: "متر",
      price: "سعر المتر",
      total: "المجموع",
    },
    materials: [
      { id: "mat_1", name: "poly lac", meters: "7.89", price: "7500" },
      { id: "mat_2", name: "hpl", meters: "24.06", price: "5500" },
      { id: "mat_3", name: "رخام", meters: "12.62", price: "5450" },
    ],
    linkedAccessoriesLabel: "اكسسوار",
    grandTotalLabel: "مجموع الامتار بالاكسسوارات قبل الخصم",
    accessoriesTitle: "الاكسسوارات",
    accessoriesHeaders: {
      type: "نوع",
      qty: "العدد",
      price: "السعر",
      total: "مجموع",
    },
    accessories: [
      { id: "acc_1", name: "مقابض بلت ان", qty: "13.91", price: "650", manualTotal: "" },
      { id: "acc_2", name: "ليد", qty: "16.02", price: "650", manualTotal: "" },
      { id: "acc_3", name: "زجاج كبير", qty: "3", price: "3400", manualTotal: "" },
      { id: "acc_4", name: "زجاج صغير", qty: "4", price: "2000", manualTotal: "" },
      { id: "acc_5", name: "مطبقيه ثابته", qty: "1", price: "3350", manualTotal: "" },
      { id: "acc_6", name: "ترولي", qty: "1", price: "4500", manualTotal: "" },
      { id: "acc_7", name: "تريو خضار", qty: "2", price: "1550", manualTotal: "" },
      { id: "acc_8", name: "مقسم معالق", qty: "1", price: "1400", manualTotal: "" },
      { id: "acc_9", name: "مقسم توابل", qty: "1", price: "1400", manualTotal: "" },
      { id: "acc_10", name: "مقسم صواني", qty: "1", price: "1400", manualTotal: "" },
      { id: "acc_11", name: "مقسم مقشات", qty: "1", price: "1400", manualTotal: "" },
      { id: "acc_12", name: "تاتش", qty: "7", price: "350", manualTotal: "" },
      { id: "acc_13", name: "باكم", qty: "10", price: "550", manualTotal: "" },
      { id: "acc_14", name: "نقل", qty: "", price: "", manualTotal: "3200" },
      { id: "acc_15", name: "", qty: "", price: "", manualTotal: "" },
      { id: "acc_16", name: "", qty: "", price: "", manualTotal: "" },
    ],
    accessoriesFooterLabel: "المجموع",
  };
}

export function loadStoredTabs() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.tabs) || parsed.tabs.length === 0) {
      return null;
    }
    const validTabs = parsed.tabs.filter(
      (t) => t && typeof t.id === "string" && Array.isArray(t.materials) && Array.isArray(t.accessories)
    );
    if (validTabs.length === 0) return null;
    const activeTabId = validTabs.some((t) => t.id === parsed.activeTabId)
      ? parsed.activeTabId
      : validTabs[0].id;
    return { tabs: validTabs, activeTabId };
  } catch {
    return null;
  }
}

export function saveStoredTabs(tabs, activeTabId) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ version: 1, activeTabId, tabs })
    );
  } catch {
    // Ignore storage quota or private mode errors safely
  }
}
