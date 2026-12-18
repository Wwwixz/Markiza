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
    const productId = Number(id);
    const body = await request.json();
    const db = getDb();

    const name = String(body.name || "").trim().slice(0, 120);
    const slug = slugify(String(body.slug || name));

    db.prepare(
      `UPDATE products
       SET category_id = ?, slug = ?, name = ?, short_desc = ?, full_desc = ?, price_from = ?,
           specs_json = ?, options_json = ?, image_url = ?, is_featured = ?, is_active = ?, sort_order = ?
       WHERE id = ?`
    ).run(
      Number(body.category_id),
      slug,
      name,
      String(body.short_desc || "").trim().slice(0, 180),
      String(body.full_desc || "").trim().slice(0, 3000),
      Number(body.price_from || 0),
      JSON.stringify(Array.isArray(body.specs) ? body.specs : []),
      JSON.stringify(Array.isArray(body.options) ? body.options : []),
      String(body.image_url || ""),
      body.is_featured ? 1 : 0,
      body.is_active ? 1 : 0,
      Number(body.sort_order || 0),
      productId
    );

    if (Array.isArray(body.media)) {
      db.prepare("DELETE FROM media WHERE entity_type = 'product' AND entity_id = ?").run(productId);
      const insertMedia = db.prepare(
        `INSERT INTO media (entity_type, entity_id, kind, url, thumb_url, alt, sort_order)
         VALUES ('product', ?, ?, ?, ?, ?, ?)`
      );
      body.media.forEach((m: { kind?: string; url?: string; thumb_url?: string; alt?: string }, i: number) => {
        if (m.url) {
          insertMedia.run(productId, m.kind === "video" ? "video" : "image", m.url, m.thumb_url || "", m.alt || name, i);
        }
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка обновления товара" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const productId = Number(id);
    const db = getDb();
    db.prepare("DELETE FROM media WHERE entity_type = 'product' AND entity_id = ?").run(productId);
    db.prepare("DELETE FROM products WHERE id = ?").run(productId);
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка удаления товара" }, { status: 500 });
  }
}
