import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1).optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().default("http://localhost:3000"),
});

const serverEnvSchema = publicEnvSchema.extend({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  AI_ENABLED: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
  AI_PROVIDER: z.enum(["deepseek", "gemini"]).default("deepseek"),
  AI_MODEL: z.string().min(1).optional(),
  TOKEN_HARBOR_BASE_URL: z
    .string()
    .url()
    .default("https://tokenharbor.ai/v1"),
  TOKEN_HARBOR_API_KEY: z.string().min(1).optional(),
  GOOGLE_GENERATIVE_AI_API_KEY: z.string().min(1).optional(),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = Omit<z.infer<typeof serverEnvSchema>, "AI_MODEL"> & {
  AI_MODEL: string;
};

function normalizeEmpty(value: string | undefined): string | undefined {
  if (!value || value.trim() === "") return undefined;
  return value.trim();
}

export function getPublicEnv(): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_SUPABASE_URL: normalizeEmpty(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
    ),
    NEXT_PUBLIC_SUPABASE_ANON_KEY:
      normalizeEmpty(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ??
      normalizeEmpty(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
    NEXT_PUBLIC_SITE_URL: normalizeEmpty(process.env.NEXT_PUBLIC_SITE_URL),
  });
}

export function isSupabaseConfigured(): boolean {
  const env = getPublicEnv();
  return Boolean(
    env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function requirePublicSupabaseEnv(): { url: string; anonKey: string } {
  const env = getPublicEnv();
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    throw new Error(
      "Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.",
    );
  }
  return {
    url: env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  };
}

export function getServerEnv(): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() must never be called from browser code.");
  }
  const parsed = serverEnvSchema.parse({
    ...getPublicEnv(),
    SUPABASE_SERVICE_ROLE_KEY: normalizeEmpty(
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    ),
    AI_ENABLED: normalizeEmpty(process.env.AI_ENABLED),
    AI_PROVIDER: normalizeEmpty(process.env.AI_PROVIDER),
    AI_MODEL: normalizeEmpty(process.env.AI_MODEL),
    TOKEN_HARBOR_BASE_URL: normalizeEmpty(process.env.TOKEN_HARBOR_BASE_URL),
    TOKEN_HARBOR_API_KEY: normalizeEmpty(process.env.TOKEN_HARBOR_API_KEY),
    GOOGLE_GENERATIVE_AI_API_KEY: normalizeEmpty(
      process.env.GOOGLE_GENERATIVE_AI_API_KEY,
    ),
  });

  // Provider-specific model defaults when AI_MODEL is unset.
  const defaultModel =
    parsed.AI_PROVIDER === "gemini"
      ? "gemini-2.5-flash"
      : "deepseek-v4.1-flash:free";

  return {
    ...parsed,
    AI_MODEL: parsed.AI_MODEL ?? defaultModel,
  };
}
