"use client";

import * as React from "react";
import { Check, ChevronDown } from "lucide-react";

export interface StyledSelectOption {
  value: string;
  label: string;
}

export interface StyledSelectProps {
  id?: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly StyledSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Custom accessible floating neo-brutalist dropdown menu so BOTH the closed
 * trigger AND the opened options popover match ShrutiLekhok's card aesthetic.
 */
export function StyledSelect({
  id,
  name,
  value,
  onChange,
  options,
  placeholder = "Select an option",
  ariaLabel,
  disabled = false,
  className = "",
}: StyledSelectProps) {
  const [open, setOpen] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value) ?? null;

  React.useEffect(() => {
    if (!open) return;
    function onOutside(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      {name && <input type="hidden" name={name} value={value} />}
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 w-full items-center justify-between gap-2 rounded-lg border-2 border-[#0f1113] bg-white px-3 text-left text-sm font-semibold text-[#0f1113] shadow-[2px_2px_0_#0f1113] transition-colors hover:bg-[#f4f6fa] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1875ee] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className={selected ? "truncate text-[#0f1113]" : "truncate text-[#6e7279]"}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#0f1113] transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={ariaLabel ?? placeholder}
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-64 overflow-y-auto rounded-xl border-2 border-[#0f1113] bg-white p-1.5 shadow-[4px_4px_0_#0f1113]"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors ${
                    isSelected
                      ? "bg-[#dbeafe] text-[#0f2459]"
                      : "text-[#0f1113] hover:bg-[#f4f6fa]"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check
                      className="h-4 w-4 shrink-0 text-[#1875ee]"
                      strokeWidth={2.5}
                      aria-hidden="true"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
