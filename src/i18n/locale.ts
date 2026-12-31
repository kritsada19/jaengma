export const locales = ["th", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "th";
export const LOCALE_COOKIE = "locale";

/** ชื่อภาษาเขียนเป็นภาษานั้นเอง — ไม่ต้องแปล */
export const localeLabels: Record<Locale, string> = {
  th: "ไทย",
  en: "English",
};

// func สำหรับเช็คว่าค่าที่รับมาเป็น "th" | "en" จริงไหม
export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

/**
 * แปลง Accept-Language เช่น "en-US,en;q=0.9,th;q=0.8"
 * → locale ที่รองรับซึ่งผู้ใช้ให้ความสำคัญสูงสุด
 */
export function matchAcceptLanguage(header: string | null | undefined): Locale | undefined {
  if (!header) return undefined;

  // อ่าน header "Accept-Language" ที่ browser ส่งมา แล้วเลือกภาษาที่รองรับซึ่งผู้ใช้อยากได้มากที่สุด
  return (
    header
      // แยกเป็ฯทีละภาษา
      .split(",")
      // แปลงแต่ละตัวเป็น { base, q, index }
      // base คือรหัสภาษาหลัก en-US
      // q คือน้ำหนักความต้องการ ถ้าไม่ระบุถือเป็น 1 ถ้าไม่ใช่ตัวเลขให้เป็น 0
      .map((part, index) => {
        const [tag = "", ...params] = part.trim().split(";");
        const qParam = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
        const q = qParam === undefined ? 1 : Number(qParam.slice(2));
        const base = tag.trim().toLowerCase().split("-")[0] ?? "";
        return { base, q: Number.isFinite(q) ? q : 0, index };
      })
      // filter ตัดตัวที่ q=0 ออก ซึ่งแปลว่า "ไม่เอาภาษานี้"
      .filter((entry) => entry.q > 0)
      // sort เรียง q จากมากไปน้อย ถ้าเท่ากันให้ตัวที่มาก่อนใน header ชนะ
      .sort((a, b) => b.q - a.q || a.index - b.index)
      // หยิบภาษาแรกที่เว็ปรองรับ
      // ja มาอันดับแรกแต่ไม่รองรับ จึงได้ "en"
      .map((entry) => entry.base)
      .find(isLocale)
  );
}

// ฟังก์ชันหลัก
// userLocale: ค่าที่ผู้ใช้ตั้งไว้ในบัญชี (เช่น จาก database)
// cookieLocale: ค่าที่เคยเลือกไว้ใน browser นี้
// acceptLanguage: ภาษาตาม setting ของ browser
// defaultLocale: ถ้าไม่เจออะไรเลยใช้ "th"
export function resolveLocale(input: {
  userLocale?: string | null;
  cookieLocale?: string | null;
  acceptLanguage?: string | null;
}): Locale {
  if (isLocale(input.userLocale)) return input.userLocale;
  if (isLocale(input.cookieLocale)) return input.cookieLocale;
  return matchAcceptLanguage(input.acceptLanguage) ?? defaultLocale;
}
