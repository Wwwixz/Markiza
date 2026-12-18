import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, ChevronRight } from "lucide-react";
import { getCategories, getCategoryBySlug, getProducts } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { QuickCalculator } from "@/components/QuickCalculator";
import { LeadTriggerButton } from "@/components/LeadTriggerButton";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  const cat = getCategoryBySlug(category);
  if (!cat) return { title: "Категория не найдена" };
  return {
    title: cat.name,
    description: cat.description,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const currentCat = getCategoryBySlug(category);
  if (!currentCat) notFound();

  const allCategories = getCategories(true);
  const products = getProducts({ categorySlug: currentCat.slug, onlyActive: true });

  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav aria-label="Хлебные крошки" className="flex items-center gap-1.5 text-xs text-[#66635E]">
          <Link href="/" className="hover:text-[#181A1B]">
            Главная
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/catalog" className="hover:text-[#181A1B]">
            Каталог
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-[#181A1B]">{currentCat.short_name}</span>
        </nav>

        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
              {formatPrice(currentCat.price_from)}
            </p>
            <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight text-[#181A1B] sm:text-4xl">
              {currentCat.name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-[#66635E]">{currentCat.description}</p>
          </div>
          <LeadTriggerButton
            modalOptions={{
              title: `Расчёт: ${currentCat.short_name}`,
              productName: currentCat.name,
              source: `Страница категории: ${currentCat.short_name}`,
            }}
            className="shrink-0 rounded-xl bg-[#B86B43] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#A15A35] cursor-pointer"
          >
            Заказать расчёт
          </LeadTriggerButton>
        </div>

        {/* Category switcher */}
        <div className="mt-8 flex flex-wrap gap-2">
          <Link
            href="/catalog"
            className="rounded-full border border-[#E6E1D9] bg-white px-4 py-2 text-xs font-semibold text-[#181A1B] transition hover:border-[#B86B43]"
          >
            Все системы
          </Link>
          {allCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/catalog/${cat.slug}`}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                cat.slug === currentCat.slug
                  ? "bg-[#181A1B] text-white"
                  : "border border-[#E6E1D9] bg-white text-[#181A1B] hover:border-[#B86B43]"
              }`}
            >
              {cat.short_name}
            </Link>
          ))}
        </div>

        {/* Products */}
        {products.length === 0 ? (
          <div className="mt-12 rounded-3xl border border-[#E6E1D9] bg-white p-10 text-center">
            <p className="text-base font-semibold text-[#181A1B]">
              Модели в этой категории изготавливаются по индивидуальному проекту.
            </p>
            <p className="mt-2 text-sm text-[#66635E]">
              Оставьте заявку — инженер подберёт решение и рассчитает точную стоимость.
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#E6E1D9] bg-white shadow-sm transition hover:shadow-md"
              >
                <Link
                  href={`/catalog/${currentCat.slug}/${product.slug}`}
                  className="relative aspect-[16/10] overflow-hidden bg-[#EAE6E1]"
                >
                  <img
                    src={product.image_url || currentCat.image_url || "/placeholders/pergola.jpg"}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col p-6">
                  <Link href={`/catalog/${currentCat.slug}/${product.slug}`}>
                    <h2 className="break-words [overflow-wrap:anywhere] text-lg font-bold text-[#181A1B] group-hover:text-[#B86B43] transition">
                      {product.name}
                    </h2>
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
                      href={`/catalog/${currentCat.slug}/${product.slug}`}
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
        )}
      </section>

      <QuickCalculator defaultSystem={currentCat.short_name} />
    </PublicShell>
  );
}
