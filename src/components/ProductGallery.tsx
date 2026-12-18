"use client";

import React, { useState } from "react";
import { Play } from "lucide-react";
import type { MediaItem } from "@/lib/types";

interface Props {
  mainImage: string;
  productName: string;
  media: MediaItem[];
}

export function ProductGallery({ mainImage, productName, media }: Props) {
  const items: Array<{ kind: "image" | "video"; url: string; thumb: string; alt: string }> = [];

  if (mainImage) {
    items.push({ kind: "image", url: mainImage, thumb: mainImage, alt: productName });
  }
  for (const m of media) {
    if (m.url && m.url !== mainImage) {
      items.push({
        kind: m.kind,
        url: m.url,
        thumb: m.thumb_url || m.url,
        alt: m.alt || productName,
      });
    }
  }

  if (items.length === 0) {
    items.push({
      kind: "image",
      url: "/placeholders/pergola.jpg",
      thumb: "/placeholders/pergola.jpg",
      alt: productName,
    });
  }

  const [activeIdx, setActiveIdx] = useState(0);
  const current = items[activeIdx] || items[0];

  return (
    <div>
      <div className="relative aspect-[16/11] overflow-hidden rounded-3xl border border-[#E6E1D9] bg-[#181A1B]">
        {current.kind === "video" ? (
          <video
            key={current.url}
            src={current.url}
            controls
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <img
            src={current.url}
            alt={current.alt}
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
        )}
      </div>

      {items.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
          {items.map((item, idx) => (
            <button
              key={`${item.url}-${idx}`}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`relative aspect-[16/10] overflow-hidden rounded-xl border-2 transition cursor-pointer ${
                idx === activeIdx
                  ? "border-[#B86B43]"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              {item.kind === "video" ? (
                <div className="flex h-full w-full items-center justify-center bg-[#181A1B] text-white">
                  <Play className="h-5 w-5 fill-white" />
                </div>
              ) : (
                <img
                  src={item.thumb}
                  alt={item.alt}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
