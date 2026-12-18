import React from "react";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Category, SiteSettings } from "@/lib/types";
import { cleanPhoneHref } from "@/lib/format";

export function SiteFooter({
  settings,
  categories,
}: {
  settings: SiteSettings;
  categories: Category[];
}) {
  return (
    <footer className="bg-[#181A1B] text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Col 1: Brand */}
          <div>
            <div className="text-base font-extrabold tracking-[0.08em] uppercase">
              {settings.company_name || "МАРКИЗА ТД"}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-white/65">
              Производство, продажа и монтаж алюминиевых пергол, маркиз, гильотинного и раздвижного остекления террас с автоматикой Somfy.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {(settings.max_url || settings.max_phone) && (
                <a
                  href={settings.max_url || "https://max.ru/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={settings.max_phone ? `MAX: ${settings.max_phone}` : "Написать в MAX"}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/90 transition hover:border-[#B86B43] hover:text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#B86B43]" />
                  Написать в MAX
                </a>
              )}
              {settings.vk_url && (
                <a
                  href={settings.vk_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/90 transition hover:border-[#B86B43]"
                >
                  ВКонтакте
                </a>
              )}
              {settings.telegram_url && (
                <a
                  href={settings.telegram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/90 transition hover:border-[#B86B43]"
                >
                  Telegram
                </a>
              )}
              {settings.whatsapp_url && (
                <a
                  href={settings.whatsapp_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/90 transition hover:border-[#B86B43]"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Catalog */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
              Каталог систем
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              {categories.map((cat) => (
                <li key={cat.id}>
                  <Link href={`/catalog/${cat.slug}`} className="transition hover:text-white">
                    {cat.short_name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Navigation */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
              Разделы
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/catalog" className="transition hover:text-white">
                  Весь каталог
                </Link>
              </li>
              <li>
                <Link href="/projects" className="transition hover:text-white">
                  Выполненные проекты
                </Link>
              </li>
              <li>
                <Link href="/montazh" className="transition hover:text-white">
                  Монтаж и сервис
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-white">
                  О компании
                </Link>
              </li>
              <li>
                <Link href="/contacts" className="transition hover:text-white">
                  Контакты
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Contacts */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-white/45">
              Контакты
            </h2>
            <div className="mt-4 space-y-3 text-sm text-white/80">
              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#B86B43]" />
                <div className="space-y-1">
                  {settings.phone_1 && (
                    <a href={cleanPhoneHref(settings.phone_1)} className="block font-semibold text-white hover:text-[#E5A785]">
                      {settings.phone_1}
                    </a>
                  )}
                  {settings.phone_2 && (
                    <a href={cleanPhoneHref(settings.phone_2)} className="block text-white/75 hover:text-white">
                      {settings.phone_2}
                    </a>
                  )}
                  {settings.phone_3 && (
                    <a href={cleanPhoneHref(settings.phone_3)} className="block text-white/75 hover:text-white">
                      {settings.phone_3}
                    </a>
                  )}
                </div>
              </div>

              {(settings.email_1 || settings.email_2) && (
                <div className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#B86B43]" />
                  <div className="space-y-1">
                    {settings.email_1 && (
                      <a href={`mailto:${settings.email_1}`} className="block hover:text-white">
                        {settings.email_1}
                      </a>
                    )}
                    {settings.email_2 && (
                      <a href={`mailto:${settings.email_2}`} className="block hover:text-white">
                        {settings.email_2}
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B86B43]" />
                <div>
                  <div>{settings.address || settings.city}</div>
                  {settings.work_hours && (
                    <div className="mt-0.5 text-xs text-white/55">{settings.work_hours}</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <div>
            © {new Date().getFullYear()} {settings.company_name}. {settings.legal_name}
            {settings.inn ? ` · ИНН ${settings.inn}` : ""}
            {settings.ogrnip ? ` · ОГРНИП ${settings.ogrnip}` : ""}
          </div>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="hover:text-white/80">
              Политика конфиденциальности
            </Link>
            <Link href="/admin" className="hover:text-white/80">
              Вход для владельца
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
