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

    if (typeof body.status === "string") {
      db.prepare("UPDATE leads SET status = ? WHERE id = ?").run(body.status, Number(id));
    }
    if (typeof body.notes === "string") {
      db.prepare("UPDATE leads SET notes = ? WHERE id = ?").run(body.notes, Number(id));
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка обновления заявки" }, { status: 500 });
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
    db.prepare("DELETE FROM leads WHERE id = ?").run(Number(id));

    // Reset autoincrement sequence so deleting all leads restarts numbering at #1
    const row = db.prepare("SELECT COALESCE(MAX(id), 0) as maxId FROM leads").get() as { maxId: number };
    if (row.maxId === 0) {
      db.prepare("DELETE FROM sqlite_sequence WHERE name = 'leads'").run();
    } else {
      db.prepare("UPDATE sqlite_sequence SET seq = ? WHERE name = 'leads'").run(row.maxId);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка удаления заявки" }, { status: 500 });
  }
}
