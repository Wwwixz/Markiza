export type PhoneCountryCode = "RU" | "BY" | "KZ";

export interface CountryPhoneConfig {
  code: PhoneCountryCode;
  label: string;
  dial: string;
  digits: number;
  placeholder: string;
  format: (digits: string) => string;
  validatePrefix: (digits: string) => boolean;
  prefixHint: string;
}

export const PHONE_COUNTRIES: Record<PhoneCountryCode, CountryPhoneConfig> = {
  RU: {
    code: "RU",
    label: "Российская Федерация",
    dial: "+7",
    digits: 10,
    placeholder: "(911) 000-00-00",
    format: (d) => {
      const p1 = d.slice(0, 3);
      const p2 = d.slice(3, 6);
      const p3 = d.slice(6, 8);
      const p4 = d.slice(8, 10);
      if (!p1) return "";
      if (d.length <= 3) return `(${p1}`;
      if (d.length <= 6) return `(${p1}) ${p2}`;
      if (d.length <= 8) return `(${p1}) ${p2}-${p3}`;
      return `(${p1}) ${p2}-${p3}-${p4}`;
    },
    // РФ: мобильные 9xx, городские 3xx/4xx/8xx (без КЗ 6xx/7xx)
    validatePrefix: (d) => /^[3489]\d{9}$/.test(d),
    prefixHint: "Для Российской Федерации номер начинается с 9, 8, 4 или 3 (10 цифр после +7).",
  },
  BY: {
    code: "BY",
    label: "Республика Беларусь",
    dial: "+375",
    digits: 9,
    placeholder: "(29) 000-00-00",
    format: (d) => {
      const p1 = d.slice(0, 2);
      const p2 = d.slice(2, 5);
      const p3 = d.slice(5, 7);
      const p4 = d.slice(7, 9);
      if (!p1) return "";
      if (d.length <= 2) return `(${p1}`;
      if (d.length <= 5) return `(${p1}) ${p2}`;
      if (d.length <= 7) return `(${p1}) ${p2}-${p3}`;
      return `(${p1}) ${p2}-${p3}-${p4}`;
    },
    // РБ: мобильные 25, 29, 33, 44 и основные городские коды 15, 16, 17, 21, 22, 23
    validatePrefix: (d) => /^(25|29|33|44|15|16|17|21|22|23)\d{7}$/.test(d),
    prefixHint: "Для Республики Беларусь укажите код оператора (25, 29, 33, 44) или города — всего 9 цифр после +375.",
  },
  KZ: {
    code: "KZ",
    label: "Казахстан",
    dial: "+7",
    digits: 10,
    placeholder: "(701) 000-00-00",
    format: (d) => {
      const p1 = d.slice(0, 3);
      const p2 = d.slice(3, 6);
      const p3 = d.slice(6, 8);
      const p4 = d.slice(8, 10);
      if (!p1) return "";
      if (d.length <= 3) return `(${p1}`;
      if (d.length <= 6) return `(${p1}) ${p2}`;
      if (d.length <= 8) return `(${p1}) ${p2}-${p3}`;
      return `(${p1}) ${p2}-${p3}-${p4}`;
    },
    // КЗ: мобильные 70x/747/75x/76x/77x/78x и городские 71x/72x/6xx
    validatePrefix: (d) => /^[67]\d{9}$/.test(d),
    prefixHint: "Для Казахстана номер начинается с 7 или 6 (10 цифр после +7).",
  },
};

export function validatePhoneValue(fullPhone: string, country?: PhoneCountryCode): string | null {
  const trimmed = fullPhone.trim();
  // Reject any letters or unexpected characters
  if (/[^0-9+\-()\s]/.test(trimmed)) {
    return "Номер телефона может содержать только цифры.";
  }

  const digitsOnly = trimmed.replace(/\D/g, "");

  if (country) {
    const cfg = PHONE_COUNTRIES[country];
    const dialDigits = cfg.dial.replace(/\D/g, "");
    const localDigits = digitsOnly.startsWith(dialDigits)
      ? digitsOnly.slice(dialDigits.length)
      : digitsOnly;

    if (localDigits.length !== cfg.digits) {
      return `Введите полный номер (${cfg.digits} цифр после ${cfg.dial}).`;
    }
    if (!cfg.validatePrefix(localDigits)) {
      return cfg.prefixHint;
    }
    return null;
  }

  // Server-side validation when country is inferred from prefix
  if (digitsOnly.startsWith("375")) {
    const local = digitsOnly.slice(3);
    if (local.length !== 9 || !PHONE_COUNTRIES.BY.validatePrefix(local)) {
      return PHONE_COUNTRIES.BY.prefixHint;
    }
    return null;
  }

  if (digitsOnly.startsWith("7") || digitsOnly.startsWith("8")) {
    const local = digitsOnly.slice(1);
    if (local.length !== 10) {
      return "Введите полный номер (10 цифр после +7).";
    }
    if (!PHONE_COUNTRIES.RU.validatePrefix(local) && !PHONE_COUNTRIES.KZ.validatePrefix(local)) {
      return "Проверьте код оператора / региона в номере телефона.";
    }
    return null;
  }

  return "Поддерживаются номера Российской Федерации (+7), Республики Беларусь (+375) и Казахстана (+7).";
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
  if (!value) return null; // Optional field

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
  // SQLite datetime('now') -> "YYYY-MM-DD HH:MM:SS" in UTC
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
