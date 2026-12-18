import { NextResponse } from "next/server";
import { getDb, getProducts } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ products: getProducts({ onlyActive: false }) });
  } catch {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const name = String(body.name || "").trim().slice(0, 120);
    const category_id = Number(body.category_id);
    if (!name || !category_id) {
      return NextResponse.json({ error: "Укажите название и категорию товара" }, { status: 400 });
    }

    const slug = slugify(String(body.slug || name)) || `item-${Date.now()}`;
    const db = getDb();
    const res = db
      .prepare(
        `INSERT INTO products (category_id, slug, name, short_desc, full_desc, price_from, specs_json, options_json, image_url, is_featured, is_active, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        category_id,
        slug,
        name,
        String(body.short_desc || "").trim().slice(0, 180),
        String(body.full_desc || "").trim().slice(0, 3000),
        Number(body.price_from || 0),
        JSON.stringify(Array.isArray(body.specs) ? body.specs : []),
        JSON.stringify(Array.isArray(body.options) ? body.options : []),
        String(body.image_url || ""),
        body.is_featured ? 1 : 0,
        body.is_active === false || body.is_active === 0 ? 0 : 1,
        Number(body.sort_order || 10)
      );

    const productId = Number(res.lastInsertRowid);
    if (Array.isArray(body.media) && body.media.length > 0) {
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

    return NextResponse.json({ ok: true, id: productId }, { status: 201 });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Не удалось создать товар (проверьте уникальность URL)" }, { status: 400 });
  }
}
