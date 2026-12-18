import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const db = getDb();

    db.prepare(
      `UPDATE projects
       SET title = ?, category_id = ?, location = ?, year = ?, description = ?, cover_url = ?, video_url = ?, is_active = ?
       WHERE id = ?`
    ).run(
      String(body.title || "").trim(),
      body.category_id ? Number(body.category_id) : null,
      String(body.location || ""),
      String(body.year || ""),
      String(body.description || ""),
      String(body.cover_url || ""),
      String(body.video_url || ""),
      body.is_active ? 1 : 0,
      Number(id)
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка обновления проекта" }, { status: 500 });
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
    db.prepare("DELETE FROM media WHERE entity_type = 'project' AND entity_id = ?").run(Number(id));
    db.prepare("DELETE FROM projects WHERE id = ?").run(Number(id));
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка удаления проекта" }, { status: 500 });
  }
}
