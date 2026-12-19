import React from "react";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSettings } from "@/lib/db";
import { cleanPhoneHref } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { InlineLeadForm } from "@/components/InlineLeadForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Контакты — Маркиза ТД",
  description:
    "Контакты компании Маркиза ТД в Санкт-Петербурге: телефоны, мессенджер MAX, электронная почта, реквизиты и форма заявки на расчёт.",
};

export default function ContactsPage() {
  const settings = getSettings();

  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
            Контакты
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#181A1B] sm:text-4xl">
            Свяжитесь с «{settings.company_name}»
          </h1>
          <p className="mt-3 text-base text-[#66635E]">
            Работаем по всей России: рассчитываем стоимость по вашим размерам, организуем доставку и монтаж. Выезд на замер — бесплатно при заключении договора.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl border border-[#E6E1D9] bg-white p-6">
            <Phone className="h-5 w-5 text-[#B86B43]" />
            <h2 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#66635E]">
              Телефоны
            </h2>
            <div className="mt-3 space-y-1.5 text-sm font-bold text-[#181A1B]">
              {settings.phone_1 && (
                <a href={cleanPhoneHref(settings.phone_1)} className="block hover:text-[#B86B43]">
                  {settings.phone_1}
                </a>
              )}
              {settings.phone_2 && (
                <a href={cleanPhoneHref(settings.phone_2)} className="block hover:text-[#B86B43]">
                  {settings.phone_2}
                </a>
              )}
              {settings.phone_3 && (
                <a href={cleanPhoneHref(settings.phone_3)} className="block hover:text-[#B86B43]">
                  {settings.phone_3}
                </a>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E6E1D9] bg-white p-6">
            <Mail className="h-5 w-5 text-[#B86B43]" />
            <h2 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#66635E]">
              Электронная почта
            </h2>
            <div className="mt-3 space-y-1.5 text-sm font-semibold text-[#181A1B]">
              {settings.email_1 && (
                <a href={`mailto:${settings.email_1}`} className="block hover:text-[#B86B43]">
                  {settings.email_1}
                </a>
              )}
              {settings.email_2 && (
                <a href={`mailto:${settings.email_2}`} className="block hover:text-[#B86B43]">
                  {settings.email_2}
                </a>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E6E1D9] bg-white p-6">
            <MessageCircle className="h-5 w-5 text-[#B86B43]" />
            <h2 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#66635E]">
              Мессенджеры и соцсети
            </h2>
            <div className="mt-3 space-y-2 text-sm">
              {settings.max_url ? (
                <a
                  href={settings.max_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block font-semibold text-[#B86B43] hover:underline"
                >
                  Написать в MAX →
                </a>
              ) : settings.max_phone ? (
                <div className="font-semibold text-[#181A1B]">
                  MAX: <span className="text-[#B86B43]">{settings.max_phone}</span>
                </div>
              ) : null}
              {settings.vk_url && (
                <a href={settings.vk_url} target="_blank" rel="noopener noreferrer" className="block font-semibold text-[#181A1B] hover:text-[#B86B43]">
                  ВКонтакте →
                </a>
              )}
              {settings.telegram_url && (
                <a href={settings.telegram_url} target="_blank" rel="noopener noreferrer" className="block font-semibold text-[#181A1B] hover:text-[#B86B43]">
                  Telegram →
                </a>
              )}
              {settings.whatsapp_url && (
                <a href={settings.whatsapp_url} target="_blank" rel="noopener noreferrer" className="block font-semibold text-[#181A1B] hover:text-[#B86B43]">
                  WhatsApp →
                </a>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E6E1D9] bg-white p-6">
            <Clock className="h-5 w-5 text-[#B86B43]" />
            <h2 className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#66635E]">
              Режим работы и город
            </h2>
            <div className="mt-3 space-y-1.5 text-sm text-[#181A1B]">
              <div className="font-semibold">{settings.city}</div>
              {settings.address && <div className="text-xs text-[#66635E]">{settings.address}</div>}
              {settings.work_hours && <div className="pt-1 text-xs font-medium text-[#181A1B]">{settings.work_hours}</div>}
            </div>
          </div>
        </div>

        {/* Form + Requisites */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="rounded-3xl border border-[#E6E1D9] bg-white p-6 sm:p-10 lg:col-span-7">
            <h2 className="text-2xl font-bold text-[#181A1B]">Написать нам</h2>
            <p className="mt-2 text-sm text-[#66635E]">
              Оставьте контакты и опишите задачу — свяжемся с вами в рабочее время, проконсультируем и рассчитаем стоимость.
            </p>
            <div className="mt-6">
              <InlineLeadForm source="Страница контактов" />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <div className="rounded-3xl border border-[#E6E1D9] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#B86B43]">
                <MapPin className="h-4 w-4" />
                Реквизиты компании
              </div>
              <dl className="mt-4 divide-y divide-[#E6E1D9] text-sm">
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#66635E]">Наименование</dt>
                  <dd className="text-right font-semibold text-[#181A1B]">{settings.legal_name}</dd>
                </div>
                {settings.inn && (
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#66635E]">ИНН</dt>
                    <dd className="text-right font-semibold text-[#181A1B]">{settings.inn}</dd>
                  </div>
                )}
                {settings.ogrnip && (
                  <div className="flex justify-between py-2.5">
                    <dt className="text-[#66635E]">ОГРНИП</dt>
                    <dd className="text-right font-semibold text-[#181A1B]">{settings.ogrnip}</dd>
                  </div>
                )}
                <div className="flex justify-between py-2.5">
                  <dt className="text-[#66635E]">Регион</dt>
                  <dd className="text-right font-semibold text-[#181A1B]">{settings.city} и вся Россия</dd>
                </div>
              </dl>
            </div>

            <div className="overflow-hidden rounded-3xl border border-[#E6E1D9] bg-white">
              <iframe
                title="Карта — Санкт-Петербург"
                src="https://yandex.ru/map-widget/v1/?ll=30.435%2C59.932&z=12"
                className="h-64 w-full border-0"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
