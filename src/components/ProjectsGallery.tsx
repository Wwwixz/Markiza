"use client";

import React, { useMemo, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import type { Category, Project } from "@/lib/types";

interface Props {
  projects: Project[];
  categories: Category[];
  initialMediaType?: string;
}

export function ProjectsGallery({ projects, categories, initialMediaType }: Props) {
  const [selectedCat, setSelectedCat] = useState<number | "all">("all");
  const [mediaFilter, setMediaFilter] = useState<"all" | "video">(
    initialMediaType === "video" ? "video" : "all"
  );
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (selectedCat !== "all" && p.category_id !== selectedCat) return false;
      if (mediaFilter === "video") {
        const hasVideo = Boolean(p.video_url) || (p.media || []).some((m) => m.kind === "video");
        if (!hasVideo) return false;
      }
      return true;
    });
  }, [projects, selectedCat, mediaFilter]);

  function openProject(proj: Project) {
    setActiveProject(proj);
    dialogRef.current?.showModal();
  }

  function closeProject() {
    dialogRef.current?.close();
    setActiveProject(null);
  }

  return (
    <>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCat("all")}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
              selectedCat === "all"
                ? "bg-[#181A1B] text-white"
                : "border border-[#E6E1D9] bg-white text-[#181A1B] hover:border-[#B86B43]"
            }`}
          >
            Все направления
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition cursor-pointer ${
                selectedCat === cat.id
                  ? "bg-[#181A1B] text-white"
                  : "border border-[#E6E1D9] bg-white text-[#181A1B] hover:border-[#B86B43]"
              }`}
            >
              {cat.short_name}
            </button>
          ))}
        </div>

        <div className="inline-flex rounded-xl border border-[#E6E1D9] bg-white p-1">
          <button
            type="button"
            onClick={() => setMediaFilter("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              mediaFilter === "all" ? "bg-[#F7F5F2] text-[#181A1B]" : "text-[#66635E]"
            }`}
          >
            Все ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setMediaFilter("video")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              mediaFilter === "video" ? "bg-[#F7F5F2] text-[#181A1B]" : "text-[#66635E]"
            }`}
          >
            Только видео
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-[#E6E1D9] bg-white p-12 text-center text-sm text-[#66635E]">
          По выбранному фильтру проектов пока нет. Свежие фото и видео объектов регулярно добавляются через админ-панель.
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((proj) => {
            const hasVideo = Boolean(proj.video_url) || (proj.media || []).some((m) => m.kind === "video");
            return (
              <article
                key={proj.id}
                onClick={() => openProject(proj)}
                className="group cursor-pointer overflow-hidden rounded-3xl border border-[#E6E1D9] bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#EAE6E1]">
                  <img
                    src={proj.cover_url || "/placeholders/pergola.jpg"}
                    alt={proj.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {hasVideo && (
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#181A1B]/85 px-3 py-1 text-[11px] font-semibold text-white">
                      <Play className="h-3 w-3 fill-white" />
                      Видео
                    </span>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#66635E]">
                    {proj.category_name && (
                      <span className="font-semibold text-[#B86B43]">{proj.category_name}</span>
                    )}
                    {proj.location && <span>· {proj.location}</span>}
                    {proj.year && <span>· {proj.year}</span>}
                  </div>
                  <h2 className="mt-2 text-base font-bold text-[#181A1B] group-hover:text-[#B86B43] transition">
                    {proj.title}
                  </h2>
                  {proj.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#66635E]">
                      {proj.description}
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Native <dialog> Lightbox */}
      <dialog
        ref={dialogRef}
        aria-label={activeProject?.title || "Просмотр проекта"}
        {...({ closedby: "any" } as Record<string, string>)}
        className="w-[min(900px,calc(100vw-2rem))] rounded-3xl bg-white p-0 text-[#181A1B] shadow-2xl border border-[#E6E1D9]"
      >
        {activeProject && (
          <div className="relative p-6 sm:p-8">
            <button
              type="button"
              onClick={closeProject}
              aria-label="Закрыть"
              className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#F7F5F2] text-[#181A1B] hover:bg-[#E6E1D9]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="pr-10">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#B86B43]">
                {activeProject.category_name || "Проект"} · {activeProject.location}
              </div>
              <h2 className="mt-1 text-2xl font-bold text-[#181A1B]">{activeProject.title}</h2>
            </div>

            <div className="mt-5 space-y-4">
              {activeProject.video_url ? (
                <video
                  src={activeProject.video_url}
                  controls
                  playsInline
                  className="aspect-video w-full rounded-2xl bg-black"
                />
              ) : (
                <img
                  src={activeProject.cover_url || "/placeholders/pergola.jpg"}
                  alt={activeProject.title}
                  className="max-h-[60vh] w-full rounded-2xl object-cover"
                />
              )}

              {activeProject.media && activeProject.media.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {activeProject.media.map((m) =>
                    m.kind === "video" ? (
                      <video key={m.id} src={m.url} controls playsInline className="w-full rounded-xl bg-black" />
                    ) : (
                      <img key={m.id} src={m.url} alt={m.alt || activeProject.title} className="w-full rounded-xl object-cover" />
                    )
                  )}
                </div>
              )}

              {activeProject.description && (
                <p className="text-sm leading-relaxed text-[#66635E]">{activeProject.description}</p>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
