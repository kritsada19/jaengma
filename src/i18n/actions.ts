"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { env } from "@/lib/env";
import { LOCALE_COOKIE, locales } from "./locale";

const inputSchema = z.enum(locales);
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export async function setLocaleAction(formData: FormData): Promise<void> {
  // Server Action = public endpoint → validate ทุกครั้ง
  const parsed = inputSchema.safeParse(formData.get("locale"));
  if (!parsed.success) return; // input ผิด: ไม่ทำอะไร (ไม่ใช่ error ของระบบ)

  const cookieStore = await cookies();
  cookieStore.set(LOCALE_COOKIE, parsed.data, {
    path: "/",
    maxAge: ONE_YEAR_SECONDS,
    sameSite: "lax",
    httpOnly: true, // JS ฝั่ง client ไม่ต้องอ่าน — server เป็นคนเลือกภาษา
    secure: env.NODE_ENV === "production",
  });

  // TODO(Day 8+): ถ้า login อยู่ ให้อัปเดต User.locale ด้วย
}
