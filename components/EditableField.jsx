"use client";

export default function EditableField({
  value,
  onChange,
  isCapturing = false,
  className = "",
  dir,
  placeholder = "",
  ariaLabel,
  readOnly = false,
  inputMode,
  inputRef,
  onKeyDown,
  onFocus,
  title,
}) {
  const stringVal = value === null || value === undefined ? "" : String(value);

  if (isCapturing) {
    return (
      <div
        dir={dir}
        className={`flex h-full w-full items-center overflow-hidden whitespace-nowrap ${className}`}
      >
        <span className="block w-full">{stringVal !== "" ? stringVal : "\u00A0"}</span>
      </div>
    );
  }

  return (
    <input
      ref={inputRef}
      type="text"
      dir={dir}
      value={stringVal}
      readOnly={readOnly}
      inputMode={inputMode}
      placeholder={placeholder}
      aria-label={ariaLabel}
      title={title}
      onChange={readOnly ? undefined : (e) => onChange?.(e.target.value)}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      className={`h-full w-full bg-transparent outline-none transition-colors ${
        readOnly
          ? "cursor-default focus:bg-[#E6EEF4]/40 focus:ring-1 focus:ring-inset focus:ring-slate-400/40"
          : "focus:bg-[#E6EEF4]/75 focus:ring-1 focus:ring-inset focus:ring-[#C8102E]/45"
      } ${className}`}
    />
  );
}
