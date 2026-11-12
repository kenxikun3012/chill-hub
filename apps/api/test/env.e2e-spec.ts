import { loadEnv } from "../src/config/env";

const base = { DATABASE_URL: "postgresql://x" };
const prod = {
  ...base,
  NODE_ENV: "production",
  BETTER_AUTH_SECRET: "a".repeat(40),
  BETTER_AUTH_URL: "https://api.example.com",
  RESEND_API_KEY: "re_x",
  MAIL_FROM: "Chill Hub <no-reply@example.com>",
};

describe("environment safety", () => {
  it("refuses to start when NODE_ENV is missing", () => {
    expect(() => loadEnv(base)).toThrow(/NODE_ENV is required/);
  });
  it("accepts a complete production setup", () => {
    expect(loadEnv(prod).NODE_ENV).toBe("production");
  });
  it("refuses production with DEV_AUTH on", () => {
    expect(() => loadEnv({ ...prod, DEV_AUTH: "true" })).toThrow(/DEV_AUTH/);
  });
  it("refuses production with the built-in secret or without email", () => {
    expect(() => loadEnv({ ...prod, BETTER_AUTH_SECRET: undefined })).toThrow(/BETTER_AUTH_SECRET/);
    expect(() => loadEnv({ ...prod, RESEND_API_KEY: undefined })).toThrow(/RESEND_API_KEY/);
  });
});
