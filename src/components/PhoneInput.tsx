"use client";

import React, { useState } from "react";
import { formatRuPhoneDigits } from "@/lib/validation";

interface Props {
  id: string;
  value: string;
  onChange: (fullFormattedPhone: string) => void;
  error?: string;
}

export function PhoneInput({ id, value, onChange, error }: Props) {
  const [localDigits, setLocalDigits] = useState<string>(() => {
    const digits = value.replace(/\D/g, "");
    return digits.startsWith("7") ? digits.slice(1, 11) : digits.slice(0, 10);
  });

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    let digits = e.target.value.replace(/\D/g, "");
    if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) {
      digits = digits.slice(1);
    }
    const clean = digits.slice(0, 10);
    setLocalDigits(clean);
    if (!clean) {
      onChange("");
    } else {
      onChange(`+7 ${formatRuPhoneDigits(clean)}`);
    }
  }

  React.useEffect(() => {
    if (!value && localDigits) {
      setLocalDigits("");
    }
  }, [value, localDigits]);

  return (
    <div>
      <div
        className={`mt-1.5 flex overflow-hidden rounded-xl border bg-[#F7F5F2]/60 transition focus-within:bg-white ${
          error ? "border-[#C93B2B] bg-[#FDF3F2]" : "border-[#E6E1D9] focus-within:border-[#B86B43]"
        }`}
      >
        <span className="flex shrink-0 select-none items-center border-r border-[#E6E1D9] bg-white/80 px-3.5 font-sans text-sm font-bold text-[#181A1B]">
          +7
        </span>

        <input
          id={id}
          type="tel"
          inputMode="numeric"
          required
          autoComplete="tel-national"
          value={formatRuPhoneDigits(localDigits)}
          onChange={handleInputChange}
          placeholder="(911) 000-00-00"
          aria-invalid={error ? "true" : "false"}
          className="w-full min-w-0 bg-transparent px-3.5 py-3 font-sans text-sm text-[#181A1B] outline-none"
        />
      </div>
      {error && <p className="mt-1 text-xs text-[#C93B2B]">{error}</p>}
    </div>
  );
}
