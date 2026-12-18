import React from "react";
import type { Metadata } from "next";
import { getCategories, getProjects } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";
import { ProjectsGallery } from "@/components/ProjectsGallery";
import { QuickCalculator } from "@/components/QuickCalculator";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Выполненные проекты — фото и видео объектов",
  description:
    "Портфолио реализованных объектов Маркиза ТД: перголы, маркизы, гильотинное и раздвижное остекление террас в Санкт-Петербурге и регионах России.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const sp = await searchParams;
  const projects = getProjects(true);
  const categories = getCategories(true);

  return (
    <PublicShell>
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B86B43]">
            Портфолио
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#181A1B] sm:text-4xl">
            Выполненные работы
          </h1>
          <p className="mt-3 text-base text-[#66635E]">
            Фото и видео реализованных террас, ресторанов и загородных домов. Нажмите на любой проект для просмотра деталей.
          </p>
        </div>

        <ProjectsGallery
          projects={projects}
          categories={categories}
          initialMediaType={sp.type}
        />
      </section>

      <QuickCalculator />
    </PublicShell>
  );
}
