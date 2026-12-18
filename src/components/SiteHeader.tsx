"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, X } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { cleanPhoneHref } from "@/lib/format";
import { useLeadModal } from "./LeadModal";

const navItems = [
  { href: "/catalog", label: "Каталог" },
  { href: "/projects", label: "Проекты" },
  { href: "/montazh", label: "Монтаж" },
  { href: "/about", label: "О компании" },
  { href: "/contacts", label: "Контакты" },
];

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const { openLeadModal } = useLeadModal();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isHome = pathname === "/";

  return (
    <header
      className={`sticky top-0 z-40 transition-colors ${
        isHome
          ? "bg-[#181A1B]/92 text-white backdrop-blur-md border-b border-white/10"
          : "bg-white/95 text-[#181A1B] backdrop-blur-md border-b border-[#E6E1D9]"
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-3 shrink-0">
          <span
            className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
              isHome ? "border-white/20 bg-white/10 text-white" : "border-[#181A1B]/15 bg-[#181A1B] text-white"
            }`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M3 9l9-5 9 5" />
              <path d="M5 10v10M19 10v10M9 10v4M15 10v4M3 20h18" />
            </svg>
          </span>
          <div className="leading-tight">
            <div className="text-sm font-extrabold tracking-[0.08em] uppercase">
              {settings.company_name || "МАРКИЗА ТД"}
            </div>
            <div className={`text-[11px] ${isHome ? "text-white/65" : "text-[#66635E]"}`}>
              Перголы · Маркизы · Остекление
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Основная навигация" className="hidden lg:flex items-center gap-5 xl:gap-7">
          {navItems.map((item) => {
            const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-sm font-medium transition ${
                  active
                    ? "text-[#B86B43]"
                    : isHome
                      ? "text-white/85 hover:text-white"
                      : "text-[#181A1B]/80 hover:text-[#181A1B]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right */}
        <div className="hidden md:flex shrink-0 items-center gap-4">
          {settings.phone_1 && (
            <a
              href={cleanPhoneHref(settings.phone_1)}
              className={`flex items-center gap-2 whitespace-nowrap text-sm font-semibold transition ${
                isHome ? "text-white hover:text-[#E5A785]" : "text-[#181A1B] hover:text-[#B86B43]"
              }`}
            >
              <Phone className="h-4 w-4 shrink-0 text-[#B86B43]" />
              <span>{settings.phone_1}</span>
            </a>
          )}
          <button
            type="button"
            onClick={() =>
              openLeadModal({
                title: "Заказать расчёт или замер",
                subtitle: "Пришлите размеры для расчёта стоимости. Выезд на замер — бесплатно при заключении договора.",
                source: "Шапка сайта",
              })
            }
            className="whitespace-nowrap rounded-xl bg-[#B86B43] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#A15A35] cursor-pointer"
          >
            Заказать замер
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex items-center gap-2 lg:hidden">
          {settings.phone_1 && (
            <a
              href={cleanPhoneHref(settings.phone_1)}
              aria-label="Позвонить"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${
                isHome ? "border-white/20 text-white" : "border-[#E6E1D9] text-[#181A1B]"
              }`}
            >
              <Phone className="h-4 w-4" />
            </a>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            aria-expanded={mobileOpen}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${
              isHome ? "border-white/20 text-white" : "border-[#E6E1D9] text-[#181A1B]"
            }`}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E6E1D9] bg-white px-4 pb-6 pt-4 text-[#181A1B] shadow-xl lg:hidden">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-3 text-base font-medium transition ${
                  pathname.startsWith(item.href) ? "bg-[#F7F5F2] text-[#B86B43]" : "hover:bg-[#F7F5F2]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 space-y-3 border-t border-[#E6E1D9] pt-4">
            {settings.phone_1 && (
              <a href={cleanPhoneHref(settings.phone_1)} className="block text-base font-bold text-[#181A1B]">
                {settings.phone_1}
              </a>
            )}
            {settings.max_phone && (
              <div className="text-xs text-[#66635E]">
                Мессенджер <span className="font-semibold text-[#181A1B]">MAX</span>: {settings.max_phone}
              </div>
            )}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openLeadModal({
                  title: "Заказать расчёт или замер",
                  subtitle: "Пришлите размеры для расчёта стоимости. Выезд на замер — бесплатно при заключении договора.",
                  source: "Мобильное меню",
                });
              }}
              className="w-full rounded-xl bg-[#B86B43] px-5 py-3.5 text-sm font-semibold text-white"
            >
              Заказать замер
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
