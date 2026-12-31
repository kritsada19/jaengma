import { useLocale, useTranslations } from "next-intl";
import { setLocaleAction } from "@/i18n/actions";
import { localeLabels, locales } from "@/i18n/locale";

export function LocaleSwitcher() {
  const t = useTranslations("LocaleSwitcher");
  const current = useLocale();

  return (
    <form action={setLocaleAction} aria-label={t("label")} className="flex gap-2">
      {locales.map((locale) => (
        <button
          key={locale}
          type="submit"
          name="locale"
          value={locale}
          lang={locale}
          aria-pressed={locale === current}
          className="aria-pressed:bg-foreground aria-pressed:text-background rounded-md border px-3 py-1 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
        >
          {localeLabels[locale]}
        </button>
      ))}
    </form>
  );
}
