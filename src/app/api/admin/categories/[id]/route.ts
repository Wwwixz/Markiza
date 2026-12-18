import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const db = getDb();

    const name = String(body.name || "").trim();
    const short_name = String(body.short_name || name).trim();
    const slug = slugify(String(body.slug || short_name));

    db.prepare(
      `UPDATE categories
       SET slug = ?, name = ?, short_name = ?, description = ?, price_from = ?, image_url = ?, sort_order = ?, is_active = ?
       WHERE id = ?`
    ).run(
      slug,
      name,
      short_name,
      String(body.description || ""),
      Number(body.price_from || 0),
      String(body.image_url || ""),
      Number(body.sort_order || 0),
      body.is_active ? 1 : 0,
      Number(id)
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка сохранения категории" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const db = getDb();
    db.prepare("DELETE FROM categories WHERE id = ?").run(Number(id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка удаления категории" }, { status: 500 });
  }
}
