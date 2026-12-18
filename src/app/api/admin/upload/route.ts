import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";
import { requireAdmin } from "@/lib/auth";

function getUploadDir(): string {
  const configured = process.env.UPLOAD_DIR || "./public/uploads";
  const dir = path.isAbsolute(configured) ? configured : path.join(process.cwd(), configured);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

const ALLOWED_VIDEO_EXT = new Set([".mp4", ".webm", ".mov", ".m4v"]);

export async function POST(request: Request) {
  try {
    await requireAdmin();
  } catch {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Файл не передан" }, { status: 400 });
    }

    const uploadDir = getUploadDir();
    const id = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
    const mime = file.type || "";
    const origExt = path.extname(file.name || "").toLowerCase();

    // Handle Video uploads
    if (mime.startsWith("video/") || ALLOWED_VIDEO_EXT.has(origExt)) {
      if (file.size > 120 * 1024 * 1024) {
        return NextResponse.json({ error: "Видео превышает лимит 120 МБ" }, { status: 400 });
      }
      const ext = ALLOWED_VIDEO_EXT.has(origExt) ? origExt : ".mp4";
      const filename = `${id}${ext}`;
      const buffer = Buffer.from(await file.arrayBuffer());
      fs.writeFileSync(path.join(uploadDir, filename), buffer);

      return NextResponse.json({
        ok: true,
        kind: "video",
        url: `/api/media/${filename}`,
        thumb_url: "",
      });
    }

    // Handle Image uploads -> automatic EXIF rotation + resize + WebP compression + thumbnail
    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json({ error: "Изображение превышает лимит 25 МБ" }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    const mainFilename = `${id}.webp`;
    const thumbFilename = `${id}-thumb.webp`;

    await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(uploadDir, mainFilename));

    await sharp(inputBuffer)
      .rotate()
      .resize({ width: 640, height: 640, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(uploadDir, thumbFilename));

    return NextResponse.json({
      ok: true,
      kind: "image",
      url: `/api/media/${mainFilename}`,
      thumb_url: `/api/media/${thumbFilename}`,
    });
  } catch (err) {
    console.error("[POST /api/admin/upload]", err);
    return NextResponse.json(
      { error: "Не удалось обработать файл. Поддерживаются фото (JPG, PNG, HEIC, WebP) и видео (MP4, MOV, WebM)." },
      { status: 500 }
    );
  }
}
