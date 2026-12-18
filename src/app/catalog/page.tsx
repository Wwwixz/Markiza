import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { getCategories, getProducts } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { PublicShell } from "@/components/PublicShell";
import { QuickCalculator } from "@/components/QuickCalculator";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Каталог пергол, маркиз и остекления террас",
  description:
    "Полный каталог систем Маркиза ТД: биоклиматические и тентовые перголы, локтевые и кассетные маркизы, гильотинное и раздвижное остекление, ZIP-системы и автоматика Somfy.",
};

export default function CatalogPage() {
  const categories = getCategories(true);
  const products = getProducts({ onlyActive: true });

  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
            Каталог продукции
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#181A1B] sm:text-4xl">
            Перголы, маркизы, остекление и автоматика
          </h1>
          <p className="mt-3 text-base text-[#66635E]">
            Изготавливаем системы в индивидуальный размер под архитектуру вашего дома, кафе или ресторана.
          </p>
        </div>

        {/* Category filter pills */}
        <div className="mt-8 flex flex-wrap gap-2.5">
          <Link
            href="/catalog"
            className="rounded-full bg-[#181A1B] px-4 py-2 text-xs font-semibold text-white"
          >
            Все системы ({products.length})
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/catalog/${cat.slug}`}
              className="rounded-full border border-[#E6E1D9] bg-white px-4 py-2 text-xs font-semibold text-[#181A1B] transition hover:border-[#B86B43] hover:text-[#B86B43]"
            >
              {cat.short_name}
            </Link>
          ))}
        </div>

        {/* Products Grid */}
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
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
                  <h2 className="break-words [overflow-wrap:anywhere] text-lg font-bold text-[#181A1B] transition group-hover:text-[#B86B43]">
                    {product.name}
                  </h2>
                </Link>
                <p className="mt-2 line-clamp-2 break-words [overflow-wrap:anywhere] text-sm text-[#66635E]">
                  {product.short_desc}
                </p>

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

      <QuickCalculator />
    </PublicShell>
  );
}
