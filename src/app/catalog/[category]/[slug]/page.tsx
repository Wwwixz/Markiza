import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Check, ChevronRight } from "lucide-react";
import { getProductBySlug } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { ProductGallery } from "@/components/ProductGallery";
import { LeadTriggerButton } from "@/components/LeadTriggerButton";
import { QuickCalculator } from "@/components/QuickCalculator";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) return { title: "Товар не найден" };
  return {
    title: `${product.name} — купить от производителя`,
    description: product.short_desc,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav aria-label="Хлебные крошки" className="flex flex-wrap items-center gap-1.5 text-xs text-[#66635E]">
          <Link href="/" className="hover:text-[#181A1B]">
            Главная
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/catalog" className="hover:text-[#181A1B]">
            Каталог
          </Link>
          {product.category_slug && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link href={`/catalog/${product.category_slug}`} className="hover:text-[#181A1B]">
                {product.category_name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-[#181A1B]">{product.name}</span>
        </nav>

        {/* Main 2-column Product Card matching approved mockup */}
        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="min-w-0 lg:col-span-7">
            <ProductGallery
              mainImage={product.image_url}
              productName={product.name}
              media={product.media || []}
            />
          </div>

          <div className="min-w-0 lg:col-span-5">
            {product.category_name && (
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
                {product.category_name}
              </p>
            )}
            <h1 className="mt-2 break-words [overflow-wrap:anywhere] text-3xl font-extrabold tracking-tight text-[#181A1B] sm:text-4xl">
              {product.name}
            </h1>
            <div className="mt-3 text-2xl font-extrabold text-[#181A1B]">
              {formatPrice(product.price_from)}
            </div>
            <p className="mt-4 break-words [overflow-wrap:anywhere] text-sm leading-relaxed text-[#66635E]">
              {product.short_desc}
            </p>

            {/* Specs */}
            {product.specs.length > 0 && (
              <dl className="mt-6 divide-y divide-[#E6E1D9] border-y border-[#E6E1D9] text-sm">
                {product.specs.map((spec) => (
                  <div key={spec.label} className="flex items-baseline justify-between gap-4 py-3">
                    <dt className="text-[#66635E]">{spec.label}</dt>
                    <dd className="text-right font-semibold text-[#181A1B]">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <LeadTriggerButton
                modalOptions={{
                  title: `Рассчитать: ${product.name}`,
                  subtitle: "Подготовим точную смету под ваши размеры и бесплатный 3D-проект.",
                  source: `Карточка товара: ${product.name}`,
                  productName: product.name,
                }}
                className="flex-1 rounded-xl bg-[#B86B43] px-6 py-4 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-[#A15A35] cursor-pointer"
              >
                Рассчитать под размеры
              </LeadTriggerButton>
            </div>
            <p className="mt-3 text-xs text-[#66635E]">
              Расчёт по вашим размерам в день обращения. Выезд на замер с образцами профиля и тканей — бесплатно при заключении договора.
            </p>
          </div>
        </div>

        {/* Full description & Options */}
        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <div className="min-w-0 rounded-3xl border border-[#E6E1D9] bg-white p-6 sm:p-8 lg:col-span-7">
            <h2 className="text-xl font-bold text-[#181A1B]">Описание конструкции</h2>
            <p className="mt-4 whitespace-pre-line break-words [overflow-wrap:anywhere] text-sm leading-relaxed text-[#181A1B]/80">
              {product.full_desc || product.short_desc}
            </p>
          </div>

          {product.options.length > 0 && (
            <div className="min-w-0 rounded-3xl border border-[#E6E1D9] bg-white p-6 sm:p-8 lg:col-span-5">
              <h2 className="text-xl font-bold text-[#181A1B]">Доступные опции</h2>
              <ul className="mt-4 space-y-3 text-sm text-[#181A1B]">
                {product.options.map((opt) => (
                  <li key={opt} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B86B43]/15 text-[#B86B43]">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 break-words [overflow-wrap:anywhere]">{opt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <QuickCalculator defaultSystem={product.name} />
    </PublicShell>
  );
}
