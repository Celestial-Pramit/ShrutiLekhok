import { z } from "zod";

export const DEMO_ROLE_KEYS = [
  "student",
  "student2",
  "scribe",
  "backup",
  "admin",
] as const;

export type DemoRoleKey = (typeof DEMO_ROLE_KEYS)[number];

export const demoRoleSchema = z.enum(DEMO_ROLE_KEYS);

interface DemoRoleDefinition {
  key: DemoRoleKey;
  label: string;
  defaultEmail: string;
  scope: string;
  emailEnv: string;
  passwordEnv: string;
}

export const DEMO_ROLE_DEFINITIONS: readonly DemoRoleDefinition[] = [
  {
    key: "student",
    label: "Student (Primary Demo)",
    defaultEmail: "sl-student@example.com",
    scope:
      "Exam plan creation, discovery, invitations, confirmation, timeline & messaging",
    emailEnv: "DEMO_STUDENT_EMAIL",
    passwordEnv: "DEMO_STUDENT_PASSWORD",
  },
  {
    key: "student2",
    label: "Student 2 (Isolation & Discovery)",
    defaultEmail: "sl-student2@example.com",
    scope:
      "Independent HSC discovery plan and cross-student access-denial checks",
    emailEnv: "DEMO_STUDENT2_EMAIL",
    passwordEnv: "DEMO_STUDENT2_PASSWORD",
  },
  {
    key: "scribe",
    label: "Scribe (Primary)",
    defaultEmail: "sl-scribe@example.com",
    scope:
      "Verified profile, availability, invitation response, messaging & impact card",
    emailEnv: "DEMO_SCRIBE_EMAIL",
    passwordEnv: "DEMO_SCRIBE_PASSWORD",
  },
  {
    key: "backup",
    label: "Scribe (Backup)",
    defaultEmail: "sl-backup@example.com",
    scope:
      "Independent backup invitation, non-conflicting availability & approval separation",
    emailEnv: "DEMO_BACKUP_EMAIL",
    passwordEnv: "DEMO_BACKUP_PASSWORD",
  },
  {
    key: "admin",
    label: "Administrator",
    defaultEmail: "sl-admin@example.com",
    scope:
      "Platform scribe verification queue, moderation reports & immutable audit log",
    emailEnv: "DEMO_ADMIN_EMAIL",
    passwordEnv: "DEMO_ADMIN_PASSWORD",
  },
] as const;

export interface DemoAccountDisplay {
  key: DemoRoleKey;
  label: string;
  scope: string;
  email: string;
  password: string;
}

export interface DemoQuickRole {
  key: DemoRoleKey;
  label: string;
  email: string;
}

function assertServerOnly() {
  if (typeof window !== "undefined") {
    throw new Error("Demo credential helpers must only run on the server.");
  }
}

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

/**
 * Returns true only when DEMO_ACCESS_ENABLED is explicitly set to "true".
 * Flip DEMO_ACCESS_ENABLED=false in Vercel to instantly hide demo credentials
 * and disable quick sign-in after judging concludes.
 */
export function isDemoAccessEnabled(): boolean {
  assertServerOnly();
  return clean(process.env.DEMO_ACCESS_ENABLED) === "true";
}

/**
 * Returns configured isolated synthetic demo credentials for the live /docs page.
 * Returns an empty array unless DEMO_ACCESS_ENABLED=true and both email & password
 * exist in server environment variables. Never commits passwords to Git.
 */
export function getConfiguredDemoAccounts(): DemoAccountDisplay[] {
  assertServerOnly();
  if (!isDemoAccessEnabled()) return [];

  const accounts: DemoAccountDisplay[] = [];
  for (const def of DEMO_ROLE_DEFINITIONS) {
    const email = clean(process.env[def.emailEnv]);
    const password = clean(process.env[def.passwordEnv]);
    if (!email || !password) continue;
    accounts.push({
      key: def.key,
      label: def.label,
      scope: def.scope,
      email,
      password,
    });
  }
  return accounts;
}

/**
 * Returns password-free metadata for rendering Judge Quick Sign-In buttons on /auth/sign-in.
 */
export function getDemoQuickRoles(): DemoQuickRole[] {
  return getConfiguredDemoAccounts().map(({ key, label, email }) => ({
    key,
    label,
    email,
  }));
}

/**
 * Looks up server-side credentials for the normal Supabase signInWithPassword flow.
 */
export function getDemoCredentialForRole(
  role: DemoRoleKey,
): { email: string; password: string } | null {
  assertServerOnly();
  if (!isDemoAccessEnabled()) return null;

  const def = DEMO_ROLE_DEFINITIONS.find((entry) => entry.key === role);
  if (!def) return null;

  const email = clean(process.env[def.emailEnv]);
  const password = clean(process.env[def.passwordEnv]);
  if (!email || !password) return null;
  return { email, password };
}
