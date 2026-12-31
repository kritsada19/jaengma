import { useFormatter, useTranslations } from "next-intl";
import { LocaleSwitcher } from "@/components/locale-switcher";

export default function HomePage() {
  const t = useTranslations("HomePage");
  const format = useFormatter();
  const now = new Date();

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 p-6">
      <LocaleSwitcher />
      <h1 className="text-3xl font-bold">{t("title")}</h1>
      <p>{t("tagline")}</p>
      <p>
        {t("today", {
          date: format.dateTime(now, { dateStyle: "full", timeStyle: "short" }),
        })}
      </p>
    </main>
  );
}
