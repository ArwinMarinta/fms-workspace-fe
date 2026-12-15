"use client";

import type { InputHTMLAttributes } from "react";

interface DecimalInputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "type" | "value" | "onChange"
  > {
  value: string;
  onChange: (value: string) => void;
}

export default function DecimalInput({
  value,
  onChange,
  className = "",
  ...props
}: DecimalInputProps) {
  return (
    <input
      {...props}
      type="text"
      inputMode="decimal"
      value={value}
      onChange={(event) => {
        const rawValue = event.target.value;

        const normalized = rawValue.replace(/,/g, ".");

        // Hanya menerima angka dan satu titik desimal
        if (/^\d*(\.\d*)?$/.test(normalized)) {
          onChange(normalized);
        }
      }}
      className={`
        w-full rounded-lg border border-slate-200
        bg-white px-3.5 py-2.5 text-sm
        outline-none transition-all
        placeholder:text-slate-400
        focus:border-[#C7091C]
        focus:ring-2 focus:ring-red-100
        ${className}
      `}
    />
  );
}