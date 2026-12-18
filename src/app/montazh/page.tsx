import React from "react";
import type { Metadata } from "next";
import { Check, Wrench } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { LeadTriggerButton } from "@/components/LeadTriggerButton";
import { QuickCalculator } from "@/components/QuickCalculator";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Монтаж, сервис и ремонт пергол и маркиз",
  description:
    "Профессиональный монтаж пергол, маркиз и остекления террас под ключ. Настройка автоматики Somfy, сервисное обслуживание и ремонт.",
};

export default function MontazhPage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#B86B43]/10 px-3.5 py-1.5 text-xs font-semibold text-[#B86B43]">
              <Wrench className="h-3.5 w-3.5" />
              Монтаж и сервис под ключ
            </div>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#181A1B] sm:text-4xl">
              Профессиональный монтаж пергол, маркиз и остекления
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#66635E]">
              Устанавливаем конструкции любой сложности на фасады, террасы частных домов и летние площадки ресторанов. Выполняем скрытый монтаж электрики, подключение автоматики Somfy, LED-подсветки и погодных датчиков.
            </p>

            <ul className="mt-6 space-y-3 text-sm text-[#181A1B]">
              {[
                "Монтаж локтевых и кассетных маркиз за 2–3 часа",
                "Установка биоклиматических и тентовых пергол за 5–8 часов",
                "Настройка автоматики Somfy, пультов, датчиков ветра, солнца и дождя",
                "Сезонное обслуживание, замена ткани и ремонт конструкций",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B86B43]/15 text-[#B86B43]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8">
              <LeadTriggerButton
                modalOptions={{
                  title: "Заказать выезд инженера / монтаж",
                  source: "Страница монтажа",
                }}
                className="rounded-xl bg-[#B86B43] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A15A35] cursor-pointer"
              >
                Вызвать инженера на замер
              </LeadTriggerButton>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#E6E1D9] bg-white shadow-sm">
              <img
                src="/placeholders/pergola.jpg"
                alt="Монтаж перголы под ключ"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <QuickCalculator />
    </PublicShell>
  );
}
