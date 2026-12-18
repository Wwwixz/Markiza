"use client";

import React, { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { PhoneInput } from "./PhoneInput";
import { validatePhoneValue, type PhoneCountryCode } from "@/lib/validation";

export function InlineLeadForm({ source = "Форма внизу страницы" }: { source?: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountry, setPhoneCountry] = useState<PhoneCountryCode>("RU");
  const [phoneError, setPhoneError] = useState("");
  const [comment, setComment] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const pErr = validatePhoneValue(phone, phoneCountry);
    setPhoneError(pErr || "");
    if (pErr) return;

    if (!consent) {
      setError("Подтвердите согласие на обработку персональных данных.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source,
          name,
          phone,
          phone_country: phoneCountry,
          comment,
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Ошибка отправки. Попробуйте ещё раз.");
      } else {
        setSubmitted(true);
        setName("");
        setPhone("");
        setComment("");
      }
    } catch {
      setError("Не удалось подключиться к серверу.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-700" />
        <h3 className="mt-3 text-xl font-bold text-[#181A1B]">Заявка успешно отправлена</h3>
        <p className="mt-2 text-sm text-[#66635E]">
          Благодарим за обращение! Инженер «Маркиза ТД» свяжется с вами в ближайшее время.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="mt-5 rounded-xl border border-[#E6E1D9] bg-white px-5 py-2.5 text-sm font-semibold text-[#181A1B] hover:bg-[#F7F5F2]"
        >
          Отправить ещё одну заявку
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="inline-name" className="block text-xs font-semibold text-[#181A1B]">
            Ваше имя *
          </label>
          <input
            id="inline-name"
            type="text"
            required
            minLength={2}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ваше имя"
            className="field-input mt-1.5 w-full rounded-xl border border-[#E6E1D9] bg-[#F7F5F2]/70 px-4 py-3 text-sm outline-none transition focus:border-[#B86B43] focus:bg-white"
          />
          <p className="field-error mt-1 text-xs text-[#C93B2B]">Укажите ваше имя.</p>
        </div>

        <div>
          <label htmlFor="inline-phone" className="block text-xs font-semibold text-[#181A1B]">
            Телефон *
          </label>
          <PhoneInput
            id="inline-phone"
            value={phone}
            country={phoneCountry}
            onCountryChange={(c) => {
              setPhoneCountry(c);
              setPhoneError("");
            }}
            onChange={(val) => {
              setPhone(val);
              if (phoneError) setPhoneError("");
            }}
            error={phoneError}
          />
        </div>
      </div>

      <div>
        <label htmlFor="inline-comment" className="block text-xs font-semibold text-[#181A1B]">
          Задача или размеры террасы
        </label>
        <textarea
          id="inline-comment"
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Расскажите о вашем объекте: частный дом или ресторан, примерные размеры, город"
          className="mt-1.5 w-full rounded-xl border border-[#E6E1D9] bg-[#F7F5F2]/70 px-4 py-3 text-sm outline-none transition focus:border-[#B86B43] focus:bg-white"
        />
      </div>

      <label className="flex items-start gap-2.5 text-xs text-[#66635E] cursor-pointer">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          required
          className="mt-0.5 h-4 w-4 rounded border-[#E6E1D9] accent-[#B86B43]"
        />
        <span>
          Нажимая «Отправить», вы соглашаетесь с{" "}
          <a href="/privacy" className="underline hover:text-[#181A1B]">
            политикой конфиденциальности
          </a>{" "}
          и обработкой персональных данных.
        </span>
      </label>

      {error && (
        <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">{error}</div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-xl bg-[#B86B43] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A15A35] disabled:opacity-60 sm:w-auto sm:min-w-[220px] cursor-pointer"
      >
        {submitting ? "Отправляем..." : "Получить расчёт"}
      </button>
    </form>
  );
}
