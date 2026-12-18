export function formatRuPhoneDigits(d: string): string {
  const p1 = d.slice(0, 3);
  const p2 = d.slice(3, 6);
  const p3 = d.slice(6, 8);
  const p4 = d.slice(8, 10);
  if (!p1) return "";
  if (d.length <= 3) return `(${p1}`;
  if (d.length <= 6) return `(${p1}) ${p2}`;
  if (d.length <= 8) return `(${p1}) ${p2}-${p3}`;
  return `(${p1}) ${p2}-${p3}-${p4}`;
}

export function validatePhoneValue(fullPhone: string): string | null {
  const trimmed = fullPhone.trim();
  if (/[^0-9+\-()\s]/.test(trimmed)) {
    return "Номер телефона может содержать только цифры.";
  }

  const digitsOnly = trimmed.replace(/\D/g, "");
  let local = digitsOnly;
  if (digitsOnly.length === 11 && (digitsOnly.startsWith("7") || digitsOnly.startsWith("8"))) {
    local = digitsOnly.slice(1);
  } else if (digitsOnly.startsWith("7")) {
    local = digitsOnly.slice(1);
  }

  if (local.length !== 10) {
    return "Введите полный номер телефона (10 цифр после +7).";
  }

  // РФ: мобильные 9xx, городские 3xx/4xx/8xx
  if (!/^[3489]\d{9}$/.test(local)) {
    return "Введите корректный российский номер (начинается с 9, 8, 4 или 3 после +7).";
  }

  return null;
}

const DOMAIN_TYPO_SUGGESTIONS: Record<string, string> = {
  "mail.com": "mail.ru",
  "mail.con": "mail.ru",
  "mial.ru": "mail.ru",
  "bk.com": "bk.ru",
  "list.com": "list.ru",
  "inbox.com": "inbox.ru",
  "yandex.con": "yandex.ru",
  "yandx.ru": "yandex.ru",
  "ya.com": "ya.ru",
  "rambler.com": "rambler.ru",
  "gmail.ru": "gmail.com",
  "gamil.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gmail.con": "gmail.com",
};

export function validateEmailStrict(email: string): string | null {
  const value = email.trim().toLowerCase();
  if (!value) return null;

  if (!/^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(value)) {
    return "Введите корректный адрес почты (например, name@mail.ru).";
  }

  if (value.includes("..")) {
    return "В адресе почты не должно быть двух точек подряд.";
  }

  const domain = value.split("@")[1];
  const tld = domain.split(".").pop() || "";
  if (tld.length < 2 || tld.length > 10 || !/^[a-z]+$/.test(tld)) {
    return "Проверьте доменную зону почты (например, .ru или .com).";
  }

  if (DOMAIN_TYPO_SUGGESTIONS[domain]) {
    return `Проверьте домен почты: возможно, вы имели в виду @${DOMAIN_TYPO_SUGGESTIONS[domain]}?`;
  }

  return null;
}

export function formatMskDateTime(sqliteUtcString: string): string {
  if (!sqliteUtcString) return "";
  const iso = sqliteUtcString.includes("T")
    ? sqliteUtcString.endsWith("Z")
      ? sqliteUtcString
      : `${sqliteUtcString}Z`
    : `${sqliteUtcString.replace(" ", "T")}Z`;

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return sqliteUtcString;

  const formatted = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Moscow",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  return `${formatted} МСК`;
}
