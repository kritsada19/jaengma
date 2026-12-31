import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { LOCALE_COOKIE, resolveLocale } from "./locale";

export default getRequestConfig(async () => {
  const [cookieStore, headerStore] = await Promise.all([cookies(), headers()]);

  const locale = resolveLocale({
    // TODO(Day 8+): userLocale จาก session เมื่อมีระบบ login
    cookieLocale: cookieStore.get(LOCALE_COOKIE)?.value,
    acceptLanguage: headerStore.get("accept-language"),
  });

  return {
    locale,
    timeZone: "Asia/Bangkok",
    // ปลอดภัย: locale ผ่าน allowlist แล้ว จึงไม่มีทางเป็น path อื่น
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
