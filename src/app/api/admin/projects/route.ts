import { NextResponse } from "next/server";
import { getDb, getProjects } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ projects: getProjects(false) });
  } catch {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json({ error: "Укажите название проекта" }, { status: 400 });
    }
    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO projects (title, category_id, location, year, description, cover_url, video_url, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        title,
        body.category_id ? Number(body.category_id) : null,
        String(body.location || "Санкт-Петербург"),
        String(body.year || new Date().getFullYear()),
        String(body.description || ""),
        String(body.cover_url || ""),
        String(body.video_url || ""),
        body.is_active === false || body.is_active === 0 ? 0 : 1
      );

    return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка создания проекта" }, { status: 500 });
  }
}
