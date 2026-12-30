import { z } from "zod";

const postgresUrl = z
  .url()
  .refine(
    (v) => /^postgres(ql)?:\/\//.test(v),
    "ต้องขึ้นต้นด้วย postgres:// หรือ postgresql://",
  );

const redisUrl = z
  .url()
  .refine((v) => /^rediss?:\/\//.test(v), "ต้องขึ้นต้นด้วย redis:// หรือ rediss://");

export const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),
    APP_URL: z.url(),
    LOG_LEVEL: z
      .enum(["fatal", "error", "warn", "info", "debug", "trace"])
      .default("info"),

    DATABASE_URL: postgresUrl,
    REDIS_URL: redisUrl,

    SMTP_HOST: z.string().min(1),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535),
    EMAIL_FROM: z.string().min(1),
  })
  .refine(
    (env) => env.NODE_ENV !== "production" || /^https:\/\//i.test(env.APP_URL),
    {
      path: ["APP_URL"],
      message: "APP_URL ต้องขึ้นต้นด้วย https:// เมื่อ NODE_ENV=production",
    },
  );;

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    // ห้าม log ค่า env ออกมา — อาจมี secret; log แค่ "ตัวไหนผิด เพราะอะไร"
    throw new Error(
      `Invalid environment variables:\n${z.prettifyError(result.error)}`,
    );
  }
  return result.data;
}
