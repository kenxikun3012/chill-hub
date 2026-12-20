import { config } from "dotenv";
import { z } from "zod";

config({ quiet: true });

const LOCAL_AUTH_SECRET = "local-development-only-secret-do-not-deploy";

const envSchema = z
  .object({
    /** Required, with no default: a server that forgets it must not start with development shortcuts on. */
    NODE_ENV: z.enum(["development", "test", "production"], { error: 'NODE_ENV is required: "development", "test" or "production"' }),
    PORT: z.coerce.number().int().min(1).max(65535).default(3000),
    DATABASE_URL: z.string().min(1, "DATABASE_URL is required (see apps/api/.env.example)"),
    /** Dev-only identification via the x-dev-user-id header, alongside real sessions. */
    DEV_AUTH: z.stringbool().default(false),
    /** Signs sessions. Required in production; the fallback is for local development only. */
    BETTER_AUTH_SECRET: z.string().min(32).default(LOCAL_AUTH_SECRET),
    /** Public URL of the API. Required in production. */
    BETTER_AUTH_URL: z.url().optional(),
    AUTH_RATE_LIMIT: z.stringbool().default(true),
    CBT_SIGNUP_MODE: z.enum(["email", "manual_approval"]).default("email"),
    /** Without these, emails are printed to the console (development only). */
    RESEND_API_KEY: z.string().min(1).optional(),
    MAIL_FROM: z.string().min(3).optional(),
    /** Lobby expiry, reminders and chat clean-up. Off in tests, which run them directly. */
    JOBS_ENABLED: z.stringbool().default(true),
    /** Optional: only needed if "enhanced push security" is turned on in the Expo account. */
    EXPO_ACCESS_TOKEN: z.string().min(1).optional(),
    /** Comma-separated list of allowed browser origins. */
    CORS_ORIGINS: z.string().default("http://localhost:8081,http://localhost:19006"),
  })
  .refine((e) => !(e.NODE_ENV === "production" && e.DEV_AUTH), {
    message: "DEV_AUTH must never be enabled in production",
    path: ["DEV_AUTH"],
  })
  .superRefine((e, ctx) => {
    if (e.NODE_ENV !== "production") return;
    if (e.BETTER_AUTH_SECRET === LOCAL_AUTH_SECRET) {
      ctx.addIssue({ code: "custom", path: ["BETTER_AUTH_SECRET"], message: "Set a real secret in production" });
    }
    const required = e.CBT_SIGNUP_MODE === "manual_approval"
      ? ["BETTER_AUTH_URL"] as const
      : ["BETTER_AUTH_URL", "RESEND_API_KEY", "MAIL_FROM"] as const;
    for (const key of required) {
      if (!e[key]) ctx.addIssue({ code: "custom", path: [key], message: "Required in production" });
    }
  });

export type Env = z.infer<typeof envSchema>;
export const ENV = Symbol("ENV");

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ");
    throw new Error(`Invalid environment: ${details}`);
  }
  return parsed.data;
}
