import { afterEach, describe, expect, it } from "vitest";
import {
  getConfiguredDemoAccounts,
  getDemoCredentialForRole,
  getDemoQuickRoles,
  isDemoAccessEnabled,
} from "@/lib/auth/demo-access";

const KEYS = [
  "DEMO_ACCESS_ENABLED",
  "DEMO_STUDENT_EMAIL",
  "DEMO_STUDENT_PASSWORD",
  "DEMO_SCRIBE_EMAIL",
  "DEMO_SCRIBE_PASSWORD",
  "DEMO_ADMIN_EMAIL",
  "DEMO_ADMIN_PASSWORD",
];

const ORIGINAL: Record<string, string | undefined> = Object.fromEntries(
  KEYS.map((k) => [k, process.env[k]]),
);

afterEach(() => {
  for (const k of KEYS) {
    if (ORIGINAL[k] === undefined) delete process.env[k];
    else process.env[k] = ORIGINAL[k];
  }
});

describe("judge demo access helpers", () => {
  it("stays disabled by default when DEMO_ACCESS_ENABLED is unset or false", () => {
    delete process.env.DEMO_ACCESS_ENABLED;
    process.env.DEMO_STUDENT_EMAIL = "sl-student@example.com";
    process.env.DEMO_STUDENT_PASSWORD = "placeholder-password";

    expect(isDemoAccessEnabled()).toBe(false);
    expect(getConfiguredDemoAccounts()).toEqual([]);
    expect(getDemoQuickRoles()).toEqual([]);
    expect(getDemoCredentialForRole("student")).toBeNull();
  });

  it("returns only roles with both non-empty email and password when enabled", () => {
    process.env.DEMO_ACCESS_ENABLED = "true";
    process.env.DEMO_STUDENT_EMAIL = "sl-student@example.com";
    process.env.DEMO_STUDENT_PASSWORD = "placeholder-student-pwd";
    process.env.DEMO_SCRIBE_EMAIL = "sl-scribe@example.com";
    delete process.env.DEMO_SCRIBE_PASSWORD;
    process.env.DEMO_ADMIN_EMAIL = "  ";
    process.env.DEMO_ADMIN_PASSWORD = "placeholder-admin-pwd";

    const accounts = getConfiguredDemoAccounts();
    expect(accounts.map((a) => a.key)).toEqual(["student"]);
    expect(getDemoCredentialForRole("student")).toEqual({
      email: "sl-student@example.com",
      password: "placeholder-student-pwd",
    });
    expect(getDemoCredentialForRole("scribe")).toBeNull();
    expect(getDemoCredentialForRole("admin")).toBeNull();

    // Password-free quick role metadata omits passwords.
    const quick = getDemoQuickRoles();
    expect(quick).toEqual([
      {
        key: "student",
        label: "Student (Primary Demo)",
        email: "sl-student@example.com",
      },
    ]);
    expect("password" in quick[0]!).toBe(false);
  });
});
