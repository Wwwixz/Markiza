import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import bcrypt from "bcryptjs";
import type { Category, Lead, MediaItem, Product, ProductSpec, Project, SiteSettings } from "./types";

const globalForDb = globalThis as unknown as {
  __markizaDb?: DatabaseSync;
};

function getDbPath(): string {
  const configured = process.env.DATABASE_PATH || "./data/markiza.db";
  return path.isAbsolute(configured)
    ? configured
    : path.join(process.cwd(), configured);
}

export function getDb(): DatabaseSync {
  if (globalForDb.__markizaDb) {
    return globalForDb.__markizaDb;
  }

  const dbPath = getDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  initSchema(db);
  seedIfEmpty(db);

  globalForDb.__markizaDb = db;
  return db;
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      description TEXT DEFAULT '',
      price_from INTEGER DEFAULT 0,
      image_url TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      short_desc TEXT DEFAULT '',
      full_desc TEXT DEFAULT '',
      price_from INTEGER DEFAULT 0,
      specs_json TEXT DEFAULT '[]',
      options_json TEXT DEFAULT '[]',
      image_url TEXT DEFAULT '',
      is_featured INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category_id INTEGER,
      location TEXT DEFAULT 'Санкт-Петербург',
      year TEXT DEFAULT '2026',
      description TEXT DEFAULT '',
      cover_url TEXT DEFAULT '',
      video_url TEXT DEFAULT '',
      is_active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS media (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity_type TEXT NOT NULL CHECK(entity_type IN ('product', 'project')),
      entity_id INTEGER NOT NULL,
      kind TEXT NOT NULL CHECK(kind IN ('image', 'video')),
      url TEXT NOT NULL,
      thumb_url TEXT DEFAULT '',
      alt TEXT DEFAULT '',
      sort_order INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      source TEXT DEFAULT 'Форма на сайте',
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      product_name TEXT DEFAULT '',
      details_json TEXT DEFAULT '{}',
      comment TEXT DEFAULT '',
      status TEXT DEFAULT 'new',
      notes TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

function seedIfEmpty(db: DatabaseSync) {
  // 1. Admin user
  const userCount = (db.prepare("SELECT COUNT(*) as c FROM users").get() as { c: number }).c;
  if (userCount === 0) {
    const username = process.env.ADMIN_USERNAME || "admin";
    const password = process.env.ADMIN_PASSWORD || "markiza2026";
    const hash = bcrypt.hashSync(password, 10);
    db.prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)").run(username, hash);
  }

  // 2. Default settings
  const defaultSettings: Record<string, string> = {
    company_name: "Маркиза ТД",
    phone_1: "+7 (911) 777-30-31",
    phone_2: "+7 (911) 033-25-82",
    phone_3: "+7 (981) 855-88-85",
    email_1: "markiza_td@bk.ru",
    email_2: "info@markizatd.ru",
    city: "Санкт-Петербург",
    address: "Санкт-Петербург (работаем по всей России)",
    work_hours: "Пн–Сб с 8:00 до 20:00",
    max_phone: "+79117773031",
    max_url: "https://max.ru/u/f9LHodD0cOI4-0E4QVfDW0mOAkZfqnZUTIOhiIVHLmfnJjrr4oTP9Sz5ZxE",
    vk_url: "",
    telegram_url: "",
    whatsapp_url: "",
    legal_name: "ИП Шарый Вадим Николаевич",
    inn: "781018152006",
    ogrnip: "323784700040850",
    leads_email_to: process.env.LEADS_EMAIL_TO || "markiza_td@bk.ru,info@markizatd.ru",
    telegram_bot_token: process.env.TELEGRAM_BOT_TOKEN || "",
    telegram_chat_id: process.env.TELEGRAM_CHAT_ID || "",
  };

  const insertSetting = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, v);
  }

  // 3. Categories
  const catCount = (db.prepare("SELECT COUNT(*) as c FROM categories").get() as { c: number }).c;
  if (catCount === 0) {
    const insertCat = db.prepare(`
      INSERT INTO categories (slug, name, short_name, description, price_from, image_url, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    `);

    insertCat.run(
      "pergoly",
      "Перголы для террас и ресторанов",
      "Перголы",
      "Биоклиматические и тентовые алюминиевые перголы с поворотными ламелями или сдвижным ПВХ-тентом. Встроенный водослив, LED-подсветка и автоматика Somfy.",
      160000,
      "/placeholders/pergola.jpg",
      1
    );
    insertCat.run(
      "markizy",
      "Маркизы для террас, кафе и домов",
      "Маркизы",
      "Локтевые, кассетные и вертикальные ZIP-маркизы из европейских комплектующих BAT (Италия) и акриловых тканей Dickson (Франция). Окраска по каталогу RAL.",
      12000,
      "/placeholders/markiza.jpg",
      2
    );
    insertCat.run(
      "gilotinnoe-osteklenie",
      "Гильотинное остекление",
      "Гильотинное остекление",
      "Моторизованные вертикально-сдвижные стеклянные системы с дистанционным управлением. В закрытом положении защищают от ветра и осадков, в открытом — служат парапетом.",
      97000,
      "/placeholders/guillotine.jpg",
      3
    );
    insertCat.run(
      "razdvizhnoe-osteklenie",
      "Раздвижное безрамное остекление",
      "Раздвижное остекление",
      "Панорамные слайдерные системы из закалённого стекла 8–10 мм для террас, веранд и беседок. Низкий или беспороговый профиль, максимальный обзор.",
      45000,
      "/placeholders/sliding.jpg",
      4
    );
    insertCat.run(
      "zip-sistemy",
      "Вертикальные ZIP-системы",
      "ZIP-системы",
      "Ветроустойчивые солнцезащитные экраны с замком-молнией в боковых направляющих. Защита от солнца до 97%, ветра до 80 км/ч, дождя и насекомых.",
      38000,
      "/placeholders/zip.jpg",
      5
    );
    insertCat.run(
      "avtomatika-somfy",
      "Автоматика и двигатели Somfy",
      "Автоматика Somfy",
      "Французские электроприводы, пульты, настенные выключатели и погодные датчики ветра, солнца и дождя для комфортного управления перголами, маркизами и остеклением.",
      6000,
      "/placeholders/somfy.jpg",
      6
    );
  }

  // 4. Products
  const prodCount = (db.prepare("SELECT COUNT(*) as c FROM products").get() as { c: number }).c;
  if (prodCount === 0) {
    const getCatId = (slug: string) =>
      (db.prepare("SELECT id FROM categories WHERE slug = ?").get(slug) as { id: number })?.id;

    const insertProd = db.prepare(`
      INSERT INTO products (category_id, slug, name, short_desc, full_desc, price_from, specs_json, options_json, image_url, is_featured, is_active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
    `);

    insertProd.run(
      getCatId("pergoly"),
      "bioklimaticheskaya-pergola-q25",
      "Биоклиматическая пергола Q25",
      "Поворотные и сдвижные алюминиевые ламели без угла наклона, встроенный водослив, LED-подсветка и ветроустойчивость 10 баллов.",
      "Флагманская биоклиматическая пергола Q25 из экструдированного алюминия толщиной 3,5–5 мм. Поворотные ламели шириной 25–30 см регулируют естественную вентиляцию и освещённость, а в закрытом состоянии образуют герметичную крышу с интегрированным водоотведением через опорные стойки. Идеально подходит для круглогодичных террас ресторанов и загородных домов.",
      280000,
      JSON.stringify([
        { label: "Каркас", value: "Экструдированный алюминий 3,5–5 мм" },
        { label: "Ламели", value: "Алюминий 3 мм, ширина 250–300 мм" },
        { label: "Привод", value: "Somfy (Франция)" },
        { label: "Ветроустойчивость", value: "10 баллов по шкале Бофорта" },
        { label: "Крепёж", value: "Нержавеющая сталь INOX" },
        { label: "Монтаж", value: "5–8 часов под ключ" },
      ]),
      JSON.stringify([
        "Встроенная LED-подсветка с диммером",
        "Датчики солнца, дождя и ветра",
        "Окраска по каталогу RAL",
        "Резервное управление при отключении питания",
        "Интеграция с гильотинным и слайдерным остеклением",
      ]),
      "/placeholders/pergola.jpg",
      1,
      1
    );

    insertProd.run(
      getCatId("pergoly"),
      "alyuminievaya-pergola-q22",
      "Тентовая пергола Q22",
      "Моторизованная крыша из 4-слойного армированного ПВХ SIOEN (Бельгия, 900 г/м²) с ветровой нагрузкой до 160 км/ч.",
      "Всесезонная алюминиевая пергола Q22 с выдвижным архитектурным тентом. Ткань SIOEN (Бельгия) с плотностью 900 г/м² не пропускает влагу и УФ-лучи, выдерживает снеговую и ветровую нагрузку. Управление с кнопки, пульта или смартфона.",
      160000,
      JSON.stringify([
        { label: "Каркас", value: "Алюминий 3,5–4,5 мм" },
        { label: "Тент", value: "4-слойный ПВХ SIOEN (Бельгия), 900 г/м²" },
        { label: "Привод", value: "Somfy (Франция)" },
        { label: "Ветровая нагрузка", value: "до 160 км/ч" },
        { label: "Весовая нагрузка", value: "до 320 кг/м²" },
        { label: "Гарантия", value: "5 лет" },
      ]),
      JSON.stringify([
        "Встроенный водослив в стойках",
        "Светодиодная подсветка по профилям",
        "Датчики климата (ветер / дождь)",
        "Любой цвет каркаса по RAL",
      ]),
      "/placeholders/pergola.jpg",
      1,
      2
    );

    insertProd.run(
      getCatId("markizy"),
      "loktevaya-markiza-classic",
      "Локтевая маркиза (открытая и кассетная)",
      "Европейские комплектующие BAT (Италия) и акриловая ткань Dickson (Франция). Изготовление в любой размер под фасад.",
      "Выдвижная локтевая маркиза для террас частных домов, летних кафе и витрин. Доступна в открытом исполнении и в закрытой алюминиевой кассете, защищающей ткань и механизм зимой. Пример готового решения: 6000×3100 мм, BAT + Dickson, RAL 9010 — от 109 500 ₽.",
      12000,
      JSON.stringify([
        { label: "Комплектующие", value: "BAT (Италия)" },
        { label: "Ткань", value: "Акрил Dickson (Франция) / Sauleda" },
        { label: "Управление", value: "Ручное или электропривод Somfy" },
        { label: "Цвет конструкции", value: "RAL 9010 или любой цвет по RAL" },
        { label: "Срок изготовления", value: "от 3 рабочих дней" },
        { label: "Гарантия", value: "от 3 лет" },
      ]),
      JSON.stringify([
        "Закрытая кассета для защиты ткани",
        "Электропривод Somfy + пульт ДУ",
        "Датчик ветра и солнца",
        "Нанесение логотипа на волан для ресторанов",
      ]),
      "/placeholders/markiza.jpg",
      1,
      3
    );

    insertProd.run(
      getCatId("razdvizhnoe-osteklenie"),
      "slaydernoe-osteklenie-gorizont",
      "Раздвижное остекление ГОРИЗОНТ",
      "Холодное безрамное слайдерное остекление с закалённым стеклом 8–10 мм, открытием до 4/5 проёма и низким порогом 7 мм.",
      "Панорамная раздвижная система ГОРИЗОНТ для террас, веранд и пергол. Створки плавно скользят по 3- или 5-рельсовой направляющей, освобождая до 80% проёма. Возможна окраска профиля по RAL или декорирование под натуральное дерево.",
      45000,
      JSON.stringify([
        { label: "Стекло", value: "Закалённое 8–10 мм" },
        { label: "Макс. створка", value: "до 1000 × 2300 мм" },
        { label: "Направляющая", value: "3- или 5-рельсовая" },
        { label: "Порог", value: "Низкий 7 мм со щёткой или 35 мм плоский" },
        { label: "Фурнитура", value: "Алюминий + нержавеющая сталь" },
      ]),
      JSON.stringify([
        "Двойная система с открытием в обе стороны",
        "Ручка-кноб, замок или защёлка в пол",
        "Окраска по RAL или декор под дерево",
        "Тонированное или прозрачное закалённое стекло",
      ]),
      "/placeholders/sliding.jpg",
      1,
      4
    );

    insertProd.run(
      getCatId("gilotinnoe-osteklenie"),
      "gilotinnoe-osteklenie-vertikal",
      "Гильотинное остекление с автоматикой",
      "Вертикально-сдвижная стеклянная стена с электроприводом. Превращает открытую веранду в защищённое пространство за 15 секунд.",
      "Современная система гильотинного остекления для ресторанов, веранд и пергол. Стеклянные створки перемещаются вертикально с помощью электропривода, управляемого с пульта или настенного выключателя. Нижняя фиксированная створка образует безопасное стеклянное ограждение-парапет.",
      97000,
      JSON.stringify([
        { label: "Тип открывания", value: "Вертикальное моторизованное" },
        { label: "Остекление", value: "Закалённое стекло или стеклопакет" },
        { label: "Управление", value: "Пульт ДУ / выключатель / смартфон" },
        { label: "Каркас", value: "Усиленный алюминиевый профиль" },
        { label: "Гарантия", value: "до 5 лет" },
      ]),
      JSON.stringify([
        "Тёплый стеклопакет или холодное закалённое стекло",
        "Окраска профиля по RAL",
        "Синхронное управление группой секций",
      ]),
      "/placeholders/guillotine.jpg",
      1,
      5
    );

    insertProd.run(
      getCatId("zip-sistemy"),
      "solncezashchitnaya-sistema-zip",
      "Вертикальная ZIP-система",
      "Ветроустойчивые экранные рольшторы в боковых направляющих с тканями Screen и Soltis. Защита от солнца, ветра до 80 км/ч и насекомых.",
      "Вертикальная солнцезащитная система ZIP с фиксацией полотна по принципу замка-молнии внутри алюминиевых направляющих. Не парусит на ветру, задерживает до 97% ультрафиолета, сохраняя обзор изнутри террасы.",
      38000,
      JSON.stringify([
        { label: "Ширина проёма", value: "575 – 6500 мм" },
        { label: "Высота проёма", value: "500 – 6000 мм" },
        { label: "Ветроустойчивость", value: "до 80 км/ч" },
        { label: "Ткани", value: "Serge Ferrari Screen, Soltis, акрил" },
        { label: "Защита от УФ", value: "до 97%, покрытие TexGard Easy Clean" },
      ]),
      JSON.stringify([
        "Управление с кнопки, пульта или смартфона",
        "Функция антимоскитной сетки",
        "Окраска короба и направляющих по RAL",
      ]),
      "/placeholders/zip.jpg",
      1,
      6
    );

    insertProd.run(
      getCatId("avtomatika-somfy"),
      "avtomatika-somfy-io",
      "Электроприводы и автоматика Somfy",
      "Оригинальные французские моторы, пульты ДУ, датчики ветра, солнца и дождя для пергол, маркиз и остекления.",
      "Полная линейка автоматики Somfy (Франция) для надёжного и бесшумного управления солнцезащитными конструкциями. Датчики автоматически закроют маркизу при сильном порыве ветра или закроют ламели перголы при начале дождя.",
      6000,
      JSON.stringify([
        { label: "Производитель", value: "Somfy (Франция)" },
        { label: "Совместимость", value: "Перголы, маркизы, ZIP, остекление" },
        { label: "Управление", value: "Пульт, клавиша, смартфон, Умный дом" },
        { label: "Гарантия", value: "до 5 лет" },
      ]),
      JSON.stringify([
        "Датчик ветра Eolis 3D",
        "Датчик солнца и дождя",
        "Многоканальные пульты Situo",
        "Подключение к умному дому",
      ]),
      "/placeholders/somfy.jpg",
      0,
      7
    );
  }

  // 5. Projects (Portfolio placeholders ready to replace via admin)
  const projCount = (db.prepare("SELECT COUNT(*) as c FROM projects").get() as { c: number }).c;
  if (projCount === 0) {
    const getCatId = (slug: string) =>
      (db.prepare("SELECT id FROM categories WHERE slug = ?").get(slug) as { id: number })?.id ?? null;

    const insertProj = db.prepare(`
      INSERT INTO projects (title, category_id, location, year, description, cover_url, video_url, is_active)
      VALUES (?, ?, ?, ?, ?, ?, '', 1)
    `);

    insertProj.run(
      "Биоклиматическая пергола Q25 с LED-подсветкой для загородного дома",
      getCatId("pergoly"),
      "Санкт-Петербург, Курортный район",
      "2026",
      "Монтаж алюминиевой биоклиматической перголы 6×4 м в цвете RAL 7016 антрацит с поворотными ламелями, встроенной подсветкой и автоматикой Somfy.",
      "/placeholders/pergola.jpg"
    );
    insertProj.run(
      "Летняя веранда ресторана с гильотинным остеклением",
      getCatId("gilotinnoe-osteklenie"),
      "Санкт-Петербург, центр",
      "2026",
      "Комплексное остекление террасы ресторана моторизованными гильотинными системами с дистанционным управлением.",
      "/placeholders/guillotine.jpg"
    );
    insertProj.run(
      "Кассетная локтевая маркиза 6×3,1 м с тканью Dickson",
      getCatId("markizy"),
      "Ленинградская область",
      "2025",
      "Изготовление и монтаж выдвижной маркизы на комплектующих BAT (Италия) с электроприводом и датчиком ветра.",
      "/placeholders/markiza.jpg"
    );
    insertProj.run(
      "Раздвижное безрамное остекление ГОРИЗОНТ для террасы",
      getCatId("razdvizhnoe-osteklenie"),
      "Санкт-Петербург",
      "2025",
      "5-рельсовая слайдерная система из закалённого стекла 10 мм с низким порогом 7 мм и окраской профиля по RAL.",
      "/placeholders/sliding.jpg"
    );
  }
}

// --- Data Access Helpers ---

export function getSettings(): SiteSettings {
  const db = getDb();
  const rows = db.prepare("SELECT key, value FROM settings").all() as { key: string; value: string }[];
  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;
  return {
    company_name: map.company_name || "Маркиза ТД",
    phone_1: map.phone_1 || "",
    phone_2: map.phone_2 || "",
    phone_3: map.phone_3 || "",
    email_1: map.email_1 || "",
    email_2: map.email_2 || "",
    city: map.city || "Санкт-Петербург",
    address: map.address || "",
    work_hours: map.work_hours || "",
    max_phone: map.max_phone || "",
    max_url: map.max_url || "",
    vk_url: map.vk_url || "",
    telegram_url: map.telegram_url || "",
    whatsapp_url: map.whatsapp_url || "",
    legal_name: map.legal_name || "",
    inn: map.inn || "",
    ogrnip: map.ogrnip || "",
    leads_email_to: map.leads_email_to || "",
    telegram_bot_token: map.telegram_bot_token || "",
    telegram_chat_id: map.telegram_chat_id || "",
  };
}

export function updateSettings(updates: Partial<SiteSettings>) {
  const db = getDb();
  const stmt = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value");
  for (const [k, v] of Object.entries(updates)) {
    if (typeof v === "string") {
      stmt.run(k, v);
    }
  }
}

export function getCategories(onlyActive = true): Category[] {
  const db = getDb();
  const sql = onlyActive
    ? "SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM categories ORDER BY sort_order ASC, id ASC";
  const rows = db.prepare(sql).all() as unknown as Category[];
  return rows.map((r) => ({ ...r }));
}

export function getCategoryBySlug(slug: string): Category | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM categories WHERE slug = ?").get(slug) as unknown as Category | undefined;
  return row ? { ...row } : null;
}

function hydrateProduct(row: Record<string, unknown>, db: DatabaseSync): Product {
  let specs: ProductSpec[] = [];
  let options: string[] = [];
  try {
    specs = JSON.parse(String(row.specs_json || "[]"));
  } catch {
    specs = [];
  }
  try {
    options = JSON.parse(String(row.options_json || "[]"));
  } catch {
    options = [];
  }
  const media = (
    db
      .prepare("SELECT * FROM media WHERE entity_type = 'product' AND entity_id = ? ORDER BY sort_order ASC, id ASC")
      .all(Number(row.id)) as unknown as MediaItem[]
  ).map((m) => ({ ...m }));

  return {
    id: Number(row.id),
    category_id: Number(row.category_id),
    category_slug: row.category_slug ? String(row.category_slug) : undefined,
    category_name: row.category_name ? String(row.category_name) : undefined,
    slug: String(row.slug),
    name: String(row.name),
    short_desc: String(row.short_desc || ""),
    full_desc: String(row.full_desc || ""),
    price_from: Number(row.price_from || 0),
    specs,
    options,
    image_url: String(row.image_url || ""),
    is_featured: Number(row.is_featured || 0),
    is_active: Number(row.is_active || 0),
    sort_order: Number(row.sort_order || 0),
    media,
  };
}

export function getProducts(opts?: { categorySlug?: string; featuredOnly?: boolean; onlyActive?: boolean }): Product[] {
  const db = getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (opts?.onlyActive !== false) {
    conditions.push("p.is_active = 1");
  }
  if (opts?.featuredOnly) {
    conditions.push("p.is_featured = 1");
  }
  if (opts?.categorySlug) {
    conditions.push("c.slug = ?");
    params.push(opts.categorySlug);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const sql = `
    SELECT p.*, c.slug as category_slug, c.short_name as category_name
    FROM products p
    JOIN categories c ON c.id = p.category_id
    ${where}
    ORDER BY p.sort_order ASC, p.id ASC
  `;
  const rows = db.prepare(sql).all(...params) as unknown as Record<string, unknown>[];
  return rows.map((r) => hydrateProduct(r, db));
}

export function getProductBySlug(slug: string): Product | null {
  const db = getDb();
  const row = db
    .prepare(`
      SELECT p.*, c.slug as category_slug, c.short_name as category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ?
    `)
    .get(slug) as unknown as Record<string, unknown> | undefined;
  return row ? hydrateProduct(row, db) : null;
}

export function getProductById(id: number): Product | null {
  const db = getDb();
  const row = db
    .prepare(`
      SELECT p.*, c.slug as category_slug, c.short_name as category_name
      FROM products p
      JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?
    `)
    .get(id) as unknown as Record<string, unknown> | undefined;
  return row ? hydrateProduct(row, db) : null;
}

export function getProjects(onlyActive = true): Project[] {
  const db = getDb();
  const where = onlyActive ? "WHERE pr.is_active = 1" : "";
  const rows = db
    .prepare(`
      SELECT pr.*, c.short_name as category_name
      FROM projects pr
      LEFT JOIN categories c ON c.id = pr.category_id
      ${where}
      ORDER BY pr.id DESC
    `)
    .all() as unknown as Record<string, unknown>[];

  return rows.map((r) => {
    const media = (
      db
        .prepare("SELECT * FROM media WHERE entity_type = 'project' AND entity_id = ? ORDER BY sort_order ASC, id ASC")
        .all(Number(r.id)) as unknown as MediaItem[]
    ).map((m) => ({ ...m }));
    return {
      id: Number(r.id),
      title: String(r.title),
      category_id: r.category_id !== null ? Number(r.category_id) : null,
      category_name: r.category_name ? String(r.category_name) : undefined,
      location: String(r.location || ""),
      year: String(r.year || ""),
      description: String(r.description || ""),
      cover_url: String(r.cover_url || ""),
      video_url: String(r.video_url || ""),
      is_active: Number(r.is_active || 0),
      created_at: String(r.created_at || ""),
      media,
    };
  });
}

export function getLeads(): Lead[] {
  const db = getDb();
  const rows = db.prepare("SELECT * FROM leads ORDER BY id DESC").all() as unknown as Record<string, unknown>[];
  return rows.map((r) => {
    let details: Record<string, string> = {};
    try {
      details = JSON.parse(String(r.details_json || "{}"));
    } catch {
      details = {};
    }
    return {
      id: Number(r.id),
      source: String(r.source || ""),
      name: String(r.name || ""),
      phone: String(r.phone || ""),
      email: String(r.email || ""),
      product_name: String(r.product_name || ""),
      details,
      comment: String(r.comment || ""),
      status: (r.status as Lead["status"]) || "new",
      notes: String(r.notes || ""),
      created_at: String(r.created_at || ""),
    };
  });
}
