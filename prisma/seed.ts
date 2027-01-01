import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { parseEnv } from "../src/lib/env.schema";

const env = parseEnv(process.env);

if (env.NODE_ENV === "production") {
  throw new Error("Refusing to seed: NODE_ENV=production");
}

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: env.DATABASE_URL }),
});

// .test เป็น TLD ที่สงวนไว้ (RFC 2606) — ไม่มีวันเป็นอีเมลของคนจริง
const users = [
  { email: "owner@acme.test", name: "Acme Owner" },
  { email: "agent@acme.test", name: "Acme Agent" },
  { email: "customer@acme.test", name: "Acme Customer" },
  { email: "owner@globex.test", name: "Globex Owner" },
] as const;

const organizations = [
  { slug: "acme", name: "Acme Co., Ltd." },
  { slug: "globex", name: "Globex Corporation" },
] as const;

const memberships = [
  { email: "owner@acme.test", slug: "acme", role: "OWNER" },
  { email: "agent@acme.test", slug: "acme", role: "AGENT" },
  { email: "customer@acme.test", slug: "acme", role: "CUSTOMER" },
  { email: "owner@globex.test", slug: "globex", role: "OWNER" },
  // คนเดียวอยู่ 2 องค์กรคนละ role → ใช้ทดสอบ tenant isolation ใน Day 14
  { email: "agent@acme.test", slug: "globex", role: "CUSTOMER" },
] as const;

async function main() {
  await db.$transaction(async (tx) => {
    for (const u of users) {
      await tx.user.upsert({
        where: { email: u.email },
        update: { name: u.name },
        create: { ...u, emailVerified: true },
      });
    }

    for (const o of organizations) {
      await tx.organization.upsert({
        where: { slug: o.slug },
        update: { name: o.name },
        create: o,
      });
    }

    for (const m of memberships) {
      const user = await tx.user.findUniqueOrThrow({ where: { email: m.email } });
      const org = await tx.organization.findUniqueOrThrow({ where: { slug: m.slug } });
      await tx.membership.upsert({
        where: { userId_organizationId: { userId: user.id, organizationId: org.id } },
        update: { role: m.role },
        create: { userId: user.id, organizationId: org.id, role: m.role, source: "INVITE" },
      });
    }
  });

  console.log("✅ seed complete");
}

main()
  .catch((err: unknown) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
