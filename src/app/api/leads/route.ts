import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb, getLeads } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { notifyNewLead } from "@/lib/notifications";
import { validateEmailStrict, validatePhoneValue, type PhoneCountryCode } from "@/lib/validation";

const LeadSchema = z.object({
  source: z.string().max(120).optional().default("Форма на сайте"),
  name: z.string().trim().min(2, "Укажите имя").max(120),
  phone: z.string().trim().min(7, "Укажите телефон").max(40),
  phone_country: z.enum(["RU", "BY", "KZ"]).optional(),
  email: z.string().trim().max(120).optional().default(""),
  product_name: z.string().max(200).optional().default(""),
  details: z.record(z.string(), z.string()).optional().default({}),
  comment: z.string().max(2000).optional().default(""),
  website: z.string().optional().default(""), // honeypot
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = LeadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Проверьте заполнение полей" },
        { status: 400 }
      );
    }

    const data = parsed.data;
    // Honeypot triggered -> pretend success without saving
    if (data.website && data.website.trim().length > 0) {
      return NextResponse.json({ ok: true, id: 0 });
    }

    const phoneErr = validatePhoneValue(data.phone, data.phone_country as PhoneCountryCode | undefined);
    if (phoneErr) {
      return NextResponse.json({ error: phoneErr }, { status: 400 });
    }

    const emailErr = validateEmailStrict(data.email || "");
    if (emailErr) {
      return NextResponse.json({ error: emailErr }, { status: 400 });
    }

    const db = getDb();
    const result = db
      .prepare(
        `INSERT INTO leads (source, name, phone, email, product_name, details_json, comment, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'new')`
      )
      .run(
        data.source,
        data.name,
        data.phone,
        data.email || "",
        data.product_name || "",
        JSON.stringify(data.details || {}),
        data.comment || ""
      );

    const leadId = Number(result.lastInsertRowid);

    // Fire-and-forget notification (don't fail user request if SMTP isn't configured yet)
    notifyNewLead({
      id: leadId,
      source: data.source,
      name: data.name,
      phone: data.phone,
      email: data.email || undefined,
      product_name: data.product_name || undefined,
      details: data.details,
      comment: data.comment || undefined,
    }).catch((err) => console.error("[Leads] Notify error:", err));

    return NextResponse.json({ ok: true, id: leadId }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/leads]", err);
    return NextResponse.json({ error: "Ошибка сервера при сохранении заявки" }, { status: 500 });
  }
}

export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json({ leads: getLeads() });
  } catch {
    return NextResponse.json({ error: "Требуется авторизация" }, { status: 401 });
  }
}
