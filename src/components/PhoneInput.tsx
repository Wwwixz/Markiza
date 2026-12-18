"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { PHONE_COUNTRIES, type PhoneCountryCode } from "@/lib/validation";

interface Props {
  id: string;
  value: string;
  country: PhoneCountryCode;
  onCountryChange: (c: PhoneCountryCode) => void;
  onChange: (fullFormattedPhone: string) => void;
  error?: string;
}

export function PhoneInput({ id, value, country, onCountryChange, onChange, error }: Props) {
  const cfg = PHONE_COUNTRIES[country];
  const [localDigits, setLocalDigits] = useState<string>(() => {
    const digits = value.replace(/\D/g, "");
    const dialDigits = cfg.dial.replace(/\D/g, "");
    return digits.startsWith(dialDigits) ? digits.slice(dialDigits.length, dialDigits.length + cfg.digits) : "";
  });

  function emit(nextCountry: PhoneCountryCode, rawDigits: string) {
    const nextCfg = PHONE_COUNTRIES[nextCountry];
    const clean = rawDigits.replace(/\D/g, "").slice(0, nextCfg.digits);
    setLocalDigits(clean);
    if (!clean) {
      onChange("");
    } else {
      onChange(`${nextCfg.dial} ${nextCfg.format(clean)}`);
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    let digits = e.target.value.replace(/\D/g, "");
    // Handle paste of full number like +7911... or 8911... or +37529...
    if (country === "RU" || country === "KZ") {
      if (digits.length === 11 && (digits.startsWith("7") || digits.startsWith("8"))) {
        digits = digits.slice(1);
      }
    } else if (country === "BY") {
      if (digits.length === 12 && digits.startsWith("375")) {
        digits = digits.slice(3);
      }
    }
    emit(country, digits);
  }

  function handleCountrySelect(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value as PhoneCountryCode;
    onCountryChange(next);
    emit(next, localDigits);
  }

  // Sync reset when parent clears value
  React.useEffect(() => {
    if (!value && localDigits) {
      setLocalDigits("");
    }
  }, [value, localDigits]);

  const formattedLocal = cfg.format(localDigits);

  return (
    <div>
      <div
        className={`mt-1.5 flex overflow-hidden rounded-xl border bg-[#F7F5F2]/60 transition focus-within:bg-white ${
          error ? "border-[#C93B2B] bg-[#FDF3F2]" : "border-[#E6E1D9] focus-within:border-[#B86B43]"
        }`}
      >
        <div className="relative flex shrink-0 items-center border-r border-[#E6E1D9] bg-white/80">
          <span className="pointer-events-none select-none py-3 pl-3 pr-7 font-sans text-xs font-bold text-[#181A1B]">
            {cfg.dial}
          </span>
          <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#66635E]" />
          <select
            aria-label="Выбор страны"
            title={cfg.label}
            value={country}
            onChange={handleCountrySelect}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0 font-sans text-sm text-[#181A1B]"
          >
            <option value="RU">Российская Федерация (+7)</option>
            <option value="BY">Республика Беларусь (+375)</option>
            <option value="KZ">Казахстан (+7)</option>
          </select>
        </div>

        <input
          id={id}
          type="tel"
          inputMode="numeric"
          required
          autoComplete="tel-national"
          value={formattedLocal}
          onChange={handleInputChange}
          placeholder={cfg.placeholder}
          aria-invalid={error ? "true" : "false"}
          className="w-full min-w-0 bg-transparent px-3.5 py-3 font-sans text-sm text-[#181A1B] outline-none"
        />
      </div>
      {error && <p className="mt-1 text-xs text-[#C93B2B]">{error}</p>}
    </div>
  );
}
