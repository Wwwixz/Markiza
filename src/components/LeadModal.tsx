"use client";

import React, { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { PhoneInput } from "./PhoneInput";
import { validateEmailStrict, validatePhoneValue, type PhoneCountryCode } from "@/lib/validation";

export interface LeadModalOptions {
  title?: string;
  subtitle?: string;
  source?: string;
  productName?: string;
  details?: Record<string, string>;
}

interface LeadModalContextValue {
  openLeadModal: (opts?: LeadModalOptions) => void;
}

const LeadModalContext = createContext<LeadModalContextValue>({
  openLeadModal: () => {},
});

export function useLeadModal() {
  return useContext(LeadModalContext);
}

export function LeadModalProvider({ children }: { children: React.ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [opts, setOpts] = useState<LeadModalOptions>({});
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCountry, setPhoneCountry] = useState<PhoneCountryCode>("RU");
  const [phoneError, setPhoneError] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [comment, setComment] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const openLeadModal = useCallback((nextOpts?: LeadModalOptions) => {
    setOpts(nextOpts || {});
    setSubmitted(false);
    setError("");
    setPhoneError("");
    setEmailError("");
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, []);

  const closeModal = useCallback(() => {
    dialogRef.current?.close();
  }, []);

  // Modern Web Guidance: Safari/fallback light-dismiss for dialog[closedby="any"]
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ("closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onDown);
    dialog.addEventListener("pointerup", onUp);
    return () => {
      dialog.removeEventListener("pointerdown", onDown);
      dialog.removeEventListener("pointerup", onUp);
    };
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const pErr = validatePhoneValue(phone, phoneCountry);
    const eErr = validateEmailStrict(email);
    setPhoneError(pErr || "");
    setEmailError(eErr || "");
    if (pErr || eErr) return;

    if (!consent) {
      setError("Необходимо согласие на обработку персональных данных.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: opts.source || "Модальное окно",
          name,
          phone,
          phone_country: phoneCountry,
          email,
          product_name: opts.productName || "",
          details: opts.details || {},
          comment,
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Не удалось отправить заявку. Попробуйте ещё раз.");
      } else {
        setSubmitted(true);
        setName("");
        setPhone("");
        setEmail("");
        setComment("");
      }
    } catch {
      setError("Ошибка сети. Проверьте подключение или позвоните нам.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <LeadModalContext.Provider value={{ openLeadModal }}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="w-[min(520px,calc(100vw-2rem))] rounded-2xl bg-white p-0 text-[#181A1B] shadow-2xl border border-[#E6E1D9]"
      >
        <div className="relative p-6 sm:p-8">
          <button
            type="button"
            onClick={closeModal}
            aria-label="Закрыть окно"
            className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full text-[#66635E] transition hover:bg-[#F7F5F2] hover:text-[#181A1B]"
          >
            <X className="h-5 w-5" />
          </button>

          {submitted ? (
            <div className="flex flex-col items-center py-6 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 id={titleId} className="text-2xl font-bold tracking-tight">
                Заявка принята
              </h1>
              <p className="mt-2 max-w-sm text-sm text-[#66635E]">
                Мы получили ваш запрос и свяжемся с вами в ближайшее время для уточнения деталей и расчёта.
              </p>
              <button
                type="button"
                onClick={closeModal}
                className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#181A1B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#242729] cursor-pointer"
              >
                Вернуться на сайт
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
                Маркиза ТД
              </p>
              <h1 id={titleId} className="mt-1.5 text-2xl font-bold tracking-tight text-[#181A1B]">
                {opts.title || "Заявка на расчёт и замер"}
              </h1>
              <p className="mt-2 text-sm text-[#66635E]">
                {opts.subtitle || "Оставьте контакты — инженер проконсультирует и подготовит 3D-проект бесплатно."}
              </p>

              {(opts.productName || (opts.details && Object.keys(opts.details).length > 0)) && (
                <div className="mt-4 rounded-xl bg-[#F7F5F2] px-4 py-3 text-xs text-[#181A1B]">
                  {opts.productName && (
                    <div className="font-semibold">Система: {opts.productName}</div>
                  )}
                  {opts.details &&
                    Object.entries(opts.details)
                      .filter(([, v]) => Boolean(v))
                      .map(([k, v]) => (
                        <div key={k} className="mt-0.5 text-[#66635E]">
                          {k}: <span className="font-medium text-[#181A1B]">{v}</span>
                        </div>
                      ))}
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                {/* Honeypot anti-spam field */}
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

                <div>
                  <label htmlFor="modal-name" className="block text-xs font-semibold text-[#181A1B]">
                    Ваше имя *
                  </label>
                  <input
                    id="modal-name"
                    type="text"
                    required
                    minLength={2}
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Александр"
                    className="field-input mt-1.5 w-full rounded-xl border border-[#E6E1D9] bg-[#F7F5F2]/60 px-4 py-3 text-sm outline-none transition focus:border-[#B86B43] focus:bg-white"
                  />
                  <p className="field-error mt-1 text-xs text-[#C93B2B]">Укажите ваше имя (минимум 2 символа).</p>
                </div>

                <div>
                  <label htmlFor="modal-phone" className="block text-xs font-semibold text-[#181A1B]">
                    Телефон *
                  </label>
                  <PhoneInput
                    id="modal-phone"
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

                <div>
                  <label htmlFor="modal-email" className="block text-xs font-semibold text-[#181A1B]">
                    E-mail <span className="font-normal text-[#66635E]">(необязательно)</span>
                  </label>
                  <input
                    id="modal-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError("");
                    }}
                    onBlur={() => setEmailError(validateEmailStrict(email) || "")}
                    placeholder="name@mail.ru"
                    aria-invalid={emailError ? "true" : "false"}
                    className={`field-input mt-1.5 w-full rounded-xl border bg-[#F7F5F2]/60 px-4 py-3 text-sm outline-none transition focus:bg-white ${
                      emailError ? "border-[#C93B2B] bg-[#FDF3F2]" : "border-[#E6E1D9] focus:border-[#B86B43]"
                    }`}
                  />
                  {emailError ? (
                    <p className="mt-1 text-xs text-[#C93B2B]">{emailError}</p>
                  ) : (
                    <p className="field-error mt-1 text-xs text-[#C93B2B]">Введите корректный адрес электронной почты.</p>
                  )}
                </div>

                <div>
                  <label htmlFor="modal-comment" className="block text-xs font-semibold text-[#181A1B]">
                    Комментарий или примерные размеры
                  </label>
                  <textarea
                    id="modal-comment"
                    rows={2}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Например: терраса 5×3 м, нужна подсветка и автоматика"
                    className="mt-1.5 w-full rounded-xl border border-[#E6E1D9] bg-[#F7F5F2]/60 px-4 py-2.5 text-sm outline-none transition focus:border-[#B86B43] focus:bg-white"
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
                    Согласен с{" "}
                    <a href="/privacy" target="_blank" className="underline hover:text-[#181A1B]">
                      политикой конфиденциальности
                    </a>{" "}
                    и обработкой персональных данных.
                  </span>
                </label>

                {error && (
                  <div className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#B86B43] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A15A35] disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? "Отправляем..." : "Отправить заявку"}
                </button>
              </form>
            </>
          )}
        </div>
      </dialog>
    </LeadModalContext.Provider>
  );
}
