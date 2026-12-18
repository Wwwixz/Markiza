import { NextResponse } from "next/server";
import { getCategories, getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ categories: getCategories(false) });
  } catch {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const name = String(body.name || "").trim();
    const short_name = String(body.short_name || name).trim();
    if (!name) {
      return NextResponse.json({ error: "Укажите название категории" }, { status: 400 });
    }
    const slug = slugify(String(body.slug || short_name)) || `cat-${Date.now()}`;
    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO categories (slug, name, short_name, description, price_from, image_url, sort_order, is_active)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        slug,
        name,
        short_name,
        String(body.description || ""),
        Number(body.price_from || 0),
        String(body.image_url || ""),
        Number(body.sort_order || 10),
        body.is_active === false || body.is_active === 0 ? 0 : 1
      );

    return NextResponse.json({ ok: true, id: Number(res.lastInsertRowid) }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Не удалось создать категорию (возможно, такой URL уже занят)" }, { status: 400 });
  }
}
