import React from "react";
import Link from "next/link";
import { ArrowRight, Check, Compass, MessageCircle, ShieldCheck, Sparkles, Wrench } from "lucide-react";
import { getCategories, getProducts, getProjects, getSettings } from "@/lib/db";
import { formatPrice, cleanPhoneHref } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { LeadTriggerButton } from "@/components/LeadTriggerButton";
import { QuickCalculator } from "@/components/QuickCalculator";
import { InlineLeadForm } from "@/components/InlineLeadForm";

export const dynamic = "force-dynamic";

const REVIEWS = [
  {
    name: "Дмитрий И.",
    object: "Ресторан, Санкт-Петербург",
    text: "Заказывали биоклиматическую перголу и гильотинное остекление для летней веранды. Сделали 3D-визуализацию в день замера, уложились в сроки, монтаж прошёл аккуратно и быстро.",
  },
  {
    name: "Вера С.",
    object: "Частный дом, Курортный район",
    text: "Выбирали локтевую маркизу с тканью Dickson и автоматикой Somfy. Очень порадовало качество алюминиевого профиля и точная покраска в цвет фасада по RAL.",
  },
  {
    name: "Андрей К.",
    object: "Загородная терраса, ЛО",
    text: "Установили раздвижное безрамное остекление ГОРИЗОНТ с низким порогом. Терраса защищена от ветра и дождя, а в хорошую погоду створки полностью сдвигаются.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Расчёт по размерам и замер",
    desc: "Присылаете примерные размеры — готовим смету и 3D-визуализацию. Выезд замерщика — бесплатно при заключении договора.",
  },
  {
    num: "02",
    title: "Собственное производство",
    desc: "Изготавливаем конструкции в нужный размер из европейских комплектующих Италии, Франции, Бельгии и Германии.",
  },
  {
    num: "03",
    title: "Монтаж под ключ",
    desc: "Аккуратная установка штатной бригадой с подключением автоматики Somfy, подсветки и погодных датчиков.",
  },
  {
    num: "04",
    title: "Гарантия и доставка по РФ",
    desc: "Официальная гарантия до 7 лет, постгарантийное обслуживание, монтаж и доставка транспортными компаниями по всей России.",
  },
];

export default function HomePage() {
  const categories = getCategories(true);
  const featuredProducts = getProducts({ featuredOnly: true, onlyActive: true }).slice(0, 6);
  const projects = getProjects(true).slice(0, 4);
  const settings = getSettings();

  const bentoPrimary = categories[0];
  const bentoSecondary = categories.slice(1, 4);
  const bentoExtra = categories.slice(4);

  return (
    <PublicShell>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-[#181A1B] text-white">
        <div className="absolute inset-0">
          {/* Modern Web Guidance: LCP Hero Image with fetchpriority="high" and NO loading="lazy" */}
          <img
            src="/placeholders/hero.jpg"
            alt="Современная биоклиматическая пергола с подсветкой и панорамным остеклением террасы"
            fetchPriority="high"
            className="h-full w-full object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#181A1B]/95 via-[#181A1B]/72 to-[#181A1B]/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#181A1B] via-transparent to-[#181A1B]/40" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pt-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#E5A785]" />
              Собственное производство · Работаем по всей России
            </div>

            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[56px] lg:leading-[1.08]">
              Перголы, маркизы и остекление террас
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
              Архитектурные солнцезащитные системы для частных домов, кафе и ресторанов. Европейские комплектующие, окраска по RAL и автоматика Somfy.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <LeadTriggerButton
                modalOptions={{
                  title: "Рассчитать стоимость конструкции",
                  subtitle: "Пришлите размеры — рассчитаем стоимость. Выезд на замер бесплатно при заключении договора.",
                  source: "Главный экран (Hero)",
                }}
                className="inline-flex items-center justify-center rounded-xl bg-[#B86B43] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-black/20 transition hover:bg-[#A15A35] cursor-pointer"
              >
                Рассчитать стоимость
              </LeadTriggerButton>

              <Link
                href="/catalog"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Смотреть каталог
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* 4-metric glassmorphic bar */}
          <div className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/15 bg-white/10 backdrop-blur-md lg:mt-20 lg:grid-cols-4">
            {[
              { icon: Compass, title: "Расчёт по размерам", sub: "Замер бесплатно при договоре" },
              { icon: Sparkles, title: "3D-проект в подарок", sub: "Визуализация в день обращения" },
              { icon: ShieldCheck, title: "Гарантия до 7 лет", sub: "Европейские комплектующие" },
              { icon: Wrench, title: "Работаем по всей РФ", sub: "Изготовление от 3 дней" },
            ].map((item) => (
              <div key={item.title} className="bg-[#181A1B]/55 px-5 py-4">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-white">
                  <item.icon className="h-4 w-4 shrink-0 text-[#E5A785]" />
                  <span>{item.title}</span>
                </div>
                <p className="mt-1 text-xs text-white/60">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. BENTO CATALOG DIRECTIONS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
              Каталог продукции
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#181A1B] sm:text-4xl">
              Направления и системы
            </h2>
          </div>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#181A1B] transition hover:text-[#B86B43]"
          >
            Все категории и модели
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Asymmetric Bento Grid matching approved mockup */}
        <div className="mt-10 grid gap-5 lg:grid-cols-12">
          {bentoPrimary && (
            <Link
              href={`/catalog/${bentoPrimary.slug}`}
              className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden rounded-3xl bg-[#181A1B] p-5 shadow-sm lg:col-span-6 lg:min-h-[480px]"
            >
              <img
                src={bentoPrimary.image_url || "/placeholders/pergola.jpg"}
                alt={bentoPrimary.name}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
              <div className="relative flex items-center justify-between rounded-2xl bg-white/95 p-5 backdrop-blur-sm transition group-hover:bg-white">
                <div>
                  <h3 className="text-xl font-bold text-[#181A1B]">{bentoPrimary.short_name}</h3>
                  <p className="mt-1 text-sm font-semibold text-[#B86B43]">
                    {formatPrice(bentoPrimary.price_from)}
                  </p>
                </div>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F5F2] text-[#B86B43] transition group-hover:bg-[#B86B43] group-hover:text-white">
                  <ArrowRight className="h-5 w-5" />
                </span>
              </div>
            </Link>
          )}

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6">
            {bentoSecondary[0] && (
              <Link
                href={`/catalog/${bentoSecondary[0].slug}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#E6E1D9] bg-white shadow-sm transition hover:shadow-md sm:col-span-2"
              >
                <div className="relative h-52 overflow-hidden bg-[#EAE6E1]">
                  <img
                    src={bentoSecondary[0].image_url || "/placeholders/markiza.jpg"}
                    alt={bentoSecondary[0].name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between p-5">
                  <div>
                    <h3 className="text-lg font-bold text-[#181A1B]">{bentoSecondary[0].short_name}</h3>
                    <p className="mt-0.5 text-sm font-semibold text-[#B86B43]">
                      {formatPrice(bentoSecondary[0].price_from)}
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-[#B86B43] transition group-hover:translate-x-1" />
                </div>
              </Link>
            )}

            {bentoSecondary.slice(1).map((cat) => (
              <Link
                key={cat.id}
                href={`/catalog/${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#E6E1D9] bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative h-44 overflow-hidden bg-[#EAE6E1]">
                  <img
                    src={cat.image_url || "/placeholders/sliding.jpg"}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 items-center justify-between gap-2 p-4">
                  <div>
                    <h3 className="text-base font-bold leading-snug text-[#181A1B]">{cat.short_name}</h3>
                    <p className="mt-1 text-sm font-semibold text-[#B86B43]">
                      {formatPrice(cat.price_from)}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#B86B43] transition group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Extra Categories Strip (ZIP & Somfy) */}
        {bentoExtra.length > 0 && (
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {bentoExtra.map((cat) => (
              <Link
                key={cat.id}
                href={`/catalog/${cat.slug}`}
                className="group flex items-center gap-5 overflow-hidden rounded-2xl border border-[#E6E1D9] bg-white p-4 shadow-sm transition hover:shadow-md"
              >
                <div className="h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-[#EAE6E1]">
                  <img
                    src={cat.image_url || "/placeholders/zip.jpg"}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold text-[#181A1B] group-hover:text-[#B86B43] transition">
                    {cat.short_name}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-[#66635E]">{cat.description}</p>
                  <p className="mt-2 text-sm font-semibold text-[#B86B43]">
                    {formatPrice(cat.price_from)}
                  </p>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-[#B86B43] transition group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 3. QUICK CALCULATOR STRIP */}
      <QuickCalculator />

      {/* 4. FEATURED FLAGSHIP MODELS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
              Популярные решения
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#181A1B] sm:text-4xl">
              Флагманские модели
            </h2>
          </div>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#181A1B] hover:text-[#B86B43]"
          >
            Перейти в каталог
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <article
              key={product.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#E6E1D9] bg-white shadow-sm transition hover:shadow-md"
            >
              <Link
                href={`/catalog/${product.category_slug}/${product.slug}`}
                className="relative aspect-[16/10] overflow-hidden bg-[#EAE6E1]"
              >
                <img
                  src={product.image_url || "/placeholders/pergola.jpg"}
                  alt={product.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                {product.category_name && (
                  <span className="absolute left-4 top-4 rounded-full bg-[#181A1B]/80 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                    {product.category_name}
                  </span>
                )}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col p-6">
                <Link href={`/catalog/${product.category_slug}/${product.slug}`}>
                  <h3 className="break-words [overflow-wrap:anywhere] text-lg font-bold text-[#181A1B] transition group-hover:text-[#B86B43]">
                    {product.name}
                  </h3>
                </Link>
                <p className="mt-2 line-clamp-2 break-words [overflow-wrap:anywhere] text-sm text-[#66635E]">
                  {product.short_desc}
                </p>

                {product.specs.length > 0 && (
                  <dl className="mt-4 space-y-1.5 border-t border-[#E6E1D9] pt-4 text-xs">
                    {product.specs.slice(0, 3).map((s) => (
                      <div key={s.label} className="flex justify-between gap-2">
                        <dt className="text-[#66635E]">{s.label}</dt>
                        <dd className="text-right font-semibold text-[#181A1B]">{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                  <div className="text-lg font-extrabold text-[#181A1B]">
                    {formatPrice(product.price_from)}
                  </div>
                  <Link
                    href={`/catalog/${product.category_slug}/${product.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#F7F5F2] px-4 py-2.5 text-xs font-semibold text-[#181A1B] transition hover:bg-[#181A1B] hover:text-white"
                  >
                    Подробнее
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 5. WORK STEPS */}
      <section className="border-y border-[#E6E1D9] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
              Как мы работаем
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#181A1B] sm:text-4xl">
              От замера до готовой террасы под ключ
            </h2>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className="rounded-2xl border border-[#E6E1D9] bg-[#F7F5F2]/60 p-6"
              >
                <div className="text-3xl font-extrabold text-[#B86B43]/80">{step.num}</div>
                <h3 className="mt-4 text-base font-bold text-[#181A1B]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#66635E]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PORTFOLIO PREVIEW */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
              Портфолио
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#181A1B] sm:text-4xl">
              Выполненные объекты
            </h2>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#181A1B] hover:text-[#B86B43]"
          >
            Все фото и видео проектов
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {projects.map((proj) => (
            <Link
              key={proj.id}
              href="/projects"
              className="group relative overflow-hidden rounded-3xl border border-[#E6E1D9] bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="aspect-[16/10] overflow-hidden bg-[#EAE6E1]">
                <img
                  src={proj.cover_url || "/placeholders/pergola.jpg"}
                  alt={proj.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#66635E]">
                  {proj.category_name && (
                    <span className="rounded-full bg-[#F7F5F2] px-2.5 py-1 font-semibold text-[#B86B43]">
                      {proj.category_name}
                    </span>
                  )}
                  <span>{proj.location}</span>
                  {proj.year && <span>· {proj.year}</span>}
                </div>
                <h3 className="mt-3 text-lg font-bold text-[#181A1B] group-hover:text-[#B86B43] transition">
                  {proj.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm text-[#66635E]">{proj.description}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. REVIEWS */}
      <section className="border-t border-[#E6E1D9] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
            Отзывы клиентов
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#181A1B]">
            Нам доверяют частные заказчики и рестораны
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {REVIEWS.map((r) => (
              <div
                key={r.name}
                className="flex flex-col rounded-2xl border border-[#E6E1D9] bg-[#F7F5F2]/60 p-6"
              >
                <p className="text-sm leading-relaxed text-[#181A1B]/85">«{r.text}»</p>
                <div className="mt-auto pt-5">
                  <div className="text-sm font-bold text-[#181A1B]">{r.name}</div>
                  <div className="text-xs text-[#66635E]">{r.object}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. BOTTOM LEAD CTA + CONTACTS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
        <div className="grid gap-10 rounded-3xl border border-[#E6E1D9] bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
              Свяжитесь с нами
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#181A1B]">
              Оставьте заявку на расчёт
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#66635E]">
              Ответим на вопросы, поможем подобрать оптимальную систему под бюджет и архитектуру объекта, рассчитаем точную стоимость с монтажом.
            </p>

            <ul className="mt-6 space-y-2.5 text-sm text-[#181A1B]">
              {[
                "Быстрый расчёт стоимости по вашим размерам",
                "Выезд на замер — бесплатно при заключении договора",
                "Прямые цены производителя, доставка по всей России",
              ].map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#B86B43]/15 text-[#B86B43]">
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 border-t border-[#E6E1D9] pt-6 text-sm">
              {settings.phone_1 && (
                <a
                  href={cleanPhoneHref(settings.phone_1)}
                  className="block text-xl font-extrabold text-[#181A1B] hover:text-[#B86B43]"
                >
                  {settings.phone_1}
                </a>
              )}
              <div className="mt-1 text-xs text-[#66635E]">{settings.work_hours}</div>
              {(settings.max_url || settings.max_phone) && (
                <a
                  href={settings.max_url || "https://max.ru/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={settings.max_phone ? `MAX: ${settings.max_phone}` : "Написать в MAX"}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#E6E1D9] bg-[#F7F5F2] px-4 py-2.5 text-xs font-semibold text-[#181A1B] transition hover:border-[#B86B43] hover:text-[#B86B43]"
                >
                  <MessageCircle className="h-4 w-4 text-[#B86B43]" />
                  Написать в MAX
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-7">
            <InlineLeadForm source="Форма расчёта на главной" />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
