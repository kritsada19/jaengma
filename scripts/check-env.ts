import { parseEnv } from "../src/lib/env.schema";

const base = {
  DATABASE_URL: "postgresql://user:pass@localhost:5432/app",
  REDIS_URL: "redis://localhost:6379",
  SMTP_HOST: "localhost",
  SMTP_PORT: "1025",
  EMAIL_FROM: "noreply@example.com",
};

const cases = [
  { name: "prod + http", NODE_ENV: "production", APP_URL: "http://example.com" },
  { name: "prod + https", NODE_ENV: "production", APP_URL: "https://example.com" },
  { name: "dev + http", NODE_ENV: "development", APP_URL: "http://localhost:3000" },
  { name: "test + http", NODE_ENV: "test", APP_URL: "http://localhost:3000" },
  {
    name: "prod + http + ไม่มี DATABASE_URL",
    NODE_ENV: "production",
    APP_URL: "http://example.com",
    DATABASE_URL: undefined, // เขียนทับค่าจาก base
  },
];

for (const { name, ...env } of cases) {
  try {
    parseEnv({ ...base, ...env });
    console.log(`✅ ${name}: ผ่าน`);
  } catch (err) {
    console.log(`❌ ${name}: ${err instanceof Error ? err.message : String(err)}`);
  }
}
