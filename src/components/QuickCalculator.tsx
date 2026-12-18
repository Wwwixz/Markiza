"use client";

import React, { useState } from "react";
import { Calculator, ChevronDown } from "lucide-react";
import { useLeadModal } from "./LeadModal";

const SYSTEM_TYPES = [
  "Биоклиматическая пергола",
  "Тентовая пергола",
  "Локтевая / кассетная маркиза",
  "Гильотинное остекление",
  "Раздвижное остекление",
  "Вертикальная ZIP-система",
];

const WIDTH_OPTIONS = ["до 3 м", "3 – 5 м", "5 – 8 м", "более 8 м"];
const DEPTH_OPTIONS = ["до 3 м", "3 – 4 м", "4 – 6 м", "индивидуально"];
const EXTRA_OPTIONS = [
  "Автоматика Somfy",
  "LED-подсветка + автоматика",
  "Остекление по периметру",
  "Ручное управление / базово",
];

export function QuickCalculator({ defaultSystem }: { defaultSystem?: string }) {
  const { openLeadModal } = useLeadModal();
  const optionsList =
    defaultSystem && !SYSTEM_TYPES.includes(defaultSystem)
      ? [defaultSystem, ...SYSTEM_TYPES]
      : SYSTEM_TYPES;
  const [system, setSystem] = useState(defaultSystem || SYSTEM_TYPES[0]);
  const [width, setWidth] = useState(WIDTH_OPTIONS[1]);
  const [depth, setDepth] = useState(DEPTH_OPTIONS[1]);
  const [extra, setExtra] = useState(EXTRA_OPTIONS[0]);

  function handleCalculate(e: React.FormEvent) {
    e.preventDefault();
    openLeadModal({
      title: "Расчёт стоимости под ваши размеры",
      subtitle: "Подготовим смету в 2–3 вариантах комплектации и бесплатно сделаем 3D-визуализацию.",
      source: "Калькулятор стоимости",
      productName: system,
      details: {
        Ширина: width,
        "Вынос / длина": depth,
        Комплектация: extra,
      },
    });
  }

  return (
    <section className="bg-[#181A1B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <form
          onSubmit={handleCalculate}
          className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="lg:max-w-xs">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#E5A785]">
              <Calculator className="h-4 w-4" />
              Онлайн-запрос
            </div>
            <h2 className="mt-1 text-xl font-bold tracking-tight">Быстрый расчёт стоимости</h2>
          </div>

          <div className="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1.6fr_0.9fr_0.9fr_1.45fr]">
            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-white/60">Система</span>
              <div className="relative">
                <select
                  value={system}
                  onChange={(e) => setSystem(e.target.value)}
                  className="h-[44px] w-full appearance-none truncate rounded-xl border border-white/15 bg-[#242729] pl-3.5 pr-9 font-sans text-sm font-medium text-white outline-none transition hover:border-white/30 focus:border-[#B86B43] cursor-pointer"
                >
                  {optionsList.map((t) => (
                    <option key={t} value={t} className="bg-[#181A1B] text-white">
                      {t}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
              </div>
            </label>

            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-white/60">Ширина</span>
              <div className="relative">
                <select
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  className="h-[44px] w-full appearance-none truncate rounded-xl border border-white/15 bg-[#242729] pl-3.5 pr-9 font-sans text-sm font-medium text-white outline-none transition hover:border-white/30 focus:border-[#B86B43] cursor-pointer"
                >
                  {WIDTH_OPTIONS.map((w) => (
                    <option key={w} value={w} className="bg-[#181A1B] text-white">
                      {w}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
              </div>
            </label>

            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-white/60">Вынос / глубина</span>
              <div className="relative">
                <select
                  value={depth}
                  onChange={(e) => setDepth(e.target.value)}
                  className="h-[44px] w-full appearance-none truncate rounded-xl border border-white/15 bg-[#242729] pl-3.5 pr-9 font-sans text-sm font-medium text-white outline-none transition hover:border-white/30 focus:border-[#B86B43] cursor-pointer"
                >
                  {DEPTH_OPTIONS.map((d) => (
                    <option key={d} value={d} className="bg-[#181A1B] text-white">
                      {d}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
              </div>
            </label>

            <label className="block min-w-0">
              <span className="mb-1 block text-[11px] font-medium text-white/60">Опции</span>
              <div className="relative">
                <select
                  value={extra}
                  onChange={(e) => setExtra(e.target.value)}
                  className="h-[44px] w-full appearance-none truncate rounded-xl border border-white/15 bg-[#242729] pl-3.5 pr-9 font-sans text-sm font-medium text-white outline-none transition hover:border-white/30 focus:border-[#B86B43] cursor-pointer"
                >
                  {EXTRA_OPTIONS.map((o) => (
                    <option key={o} value={o} className="bg-[#181A1B] text-white">
                      {o}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
              </div>
            </label>
          </div>

          <button
            type="submit"
            className="h-[44px] shrink-0 rounded-xl bg-[#B86B43] px-6 font-sans text-sm font-semibold text-white transition hover:bg-[#A15A35] cursor-pointer"
          >
            Рассчитать
          </button>
        </form>
      </div>
    </section>
  );
}
