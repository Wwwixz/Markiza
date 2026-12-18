import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb, getSettings, updateSettings } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ settings: getSettings() });
  } catch {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await requireAdmin();
    const body = await request.json();

    if (body.settings && typeof body.settings === "object") {
      updateSettings(body.settings);
    }

    if (typeof body.new_password === "string" && body.new_password.trim().length >= 6) {
      const hash = bcrypt.hashSync(body.new_password.trim(), 10);
      getDb()
        .prepare("UPDATE users SET password_hash = ? WHERE id = ?")
        .run(hash, session.userId);
    }

    return NextResponse.json({ ok: true, settings: getSettings() });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
    }
    return NextResponse.json({ error: "Ошибка сохранения настроек" }, { status: 500 });
  }
}
