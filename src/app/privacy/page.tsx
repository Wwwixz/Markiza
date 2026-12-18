import React from "react";
import type { Metadata } from "next";
import { getSettings } from "@/lib/db";
import { PublicShell } from "@/components/PublicShell";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Политика конфиденциальности",
};

export default function PrivacyPage() {
  const settings = getSettings();
  return (
    <PublicShell>
      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#E6E1D9] bg-white p-6 sm:p-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#181A1B]">
            Политика конфиденциальности и обработки персональных данных
          </h1>
          <div className="mt-6 space-y-4 text-sm leading-relaxed text-[#181A1B]/80">
            <p>
              Настоящая Политика определяет порядок обработки и защиты персональных данных пользователей сайта компании «{settings.company_name}» ({settings.legal_name}, ИНН {settings.inn}, ОГРНИП {settings.ogrnip}) в соответствии с Федеральным законом РФ от 27.07.2006 № 152-ФЗ «О персональных данных».
            </p>
            <h2 className="pt-2 text-lg font-bold text-[#181A1B]">1. Какие данные мы собираем</h2>
            <p>
              При заполнении форм обратной связи и расчёта стоимости пользователь добровольно предоставляет имя, номер телефона, адрес электронной почты (при указании) и комментарий по проекту.
            </p>
            <h2 className="pt-2 text-lg font-bold text-[#181A1B]">2. Цели обработки данных</h2>
            <p>
              Персональные данные используются исключительно для обратной связи, расчёта стоимости конструкций, согласования выезда замерщика и исполнения договорных обязательств. Данные не передаются третьим лицам, за исключением случаев, предусмотренных законодательством РФ.
            </p>
            <h2 className="pt-2 text-lg font-bold text-[#181A1B]">3. Контакты по вопросам ПДн</h2>
            <p>
              Для уточнения или отзыва согласия на обработку персональных данных направьте обращение на электронную почту{" "}
              <a href={`mailto:${settings.email_2 || settings.email_1}`} className="font-semibold text-[#B86B43] underline">
                {settings.email_2 || settings.email_1}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
