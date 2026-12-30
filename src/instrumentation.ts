export async function register() {
    // register() รันทั้งใน nodejs และ edge runtime — env ของเราเป็นของ nodejs
    if (process.env.NEXT_RUNTIME === "nodejs") {
        const { parseEnv } = await import("./lib/env.schema");
        parseEnv(process.env);
    }
}
