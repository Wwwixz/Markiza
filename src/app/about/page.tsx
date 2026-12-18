import React from "react";
import type { Metadata } from "next";
import { Award, CheckCircle2, Globe2, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { QuickCalculator } from "@/components/QuickCalculator";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "О компании — Маркиза ТД",
  description:
    "Более 10 лет производим и устанавливаем перголы, маркизы и системы остекления террас с европейскими комплектующими и автоматикой Somfy.",
};

export default function AboutPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
            О компании
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#181A1B] sm:text-4xl">
            Более 10 лет создаём комфортные террасы и архитектурную солнцезащиту
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#66635E]">
            «Маркиза ТД» специализируется на производстве, продаже и монтаже алюминиевых биоклиматических и тентовых пергол, выдвижных и вертикальных маркиз, гильотинного и безрамного раздвижного остекления. Работаем с частными загородными домами, ресторанами, отелями и коммерческими площадками.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Award, num: "10+ лет", text: "опыта в производстве и монтаже систем солнцезащиты" },
            { icon: Globe2, num: "Европа", text: "прямые поставки комплектующих BAT, SIOEN, Dickson, Somfy" },
            { icon: ShieldCheck, num: "до 7 лет", text: "официальная гарантия и постгарантийный сервис" },
            { icon: CheckCircle2, num: "Вся РФ", text: "расчёт по размерам, производство, монтаж и доставка по всей России" },
          ].map((item) => (
            <div key={item.num} className="rounded-3xl border border-[#E6E1D9] bg-white p-6">
              <item.icon className="h-6 w-6 text-[#B86B43]" />
              <div className="mt-4 text-2xl font-extrabold text-[#181A1B]">{item.num}</div>
              <p className="mt-2 text-sm text-[#66635E]">{item.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-3xl border border-[#E6E1D9] bg-white p-8 sm:p-10">
          <h2 className="text-2xl font-bold text-[#181A1B]">Почему выбирают нас</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div>
              <h3 className="text-base font-bold text-[#181A1B]">Прямые цены без посредников</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#66635E]">
                Собственное производство и прямые контракты с европейскими поставщиками позволяют предлагать цены в среднем на 20% выгоднее рыночных.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#181A1B]">Точный подбор под архитектуру</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#66635E]">
                Окрашиваем конструкции в любой цвет по каталогу RAL, подбираем ткани и автоматику, готовим бесплатный 3D-проект до начала работ.
              </p>
            </div>
            <div>
              <h3 className="text-base font-bold text-[#181A1B]">Комплексный сервис</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#66635E]">
                От первичного замера до настройки автоматики Somfy, гарантийного и постгарантийного обслуживания — все задачи решает одна команда.
              </p>
            </div>
          </div>
        </div>
      </section>

      <QuickCalculator />
    </PublicShell>
  );
}
