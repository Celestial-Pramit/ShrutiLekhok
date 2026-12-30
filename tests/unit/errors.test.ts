import { describe, expect, it } from "vitest";
import { mapDatabaseError } from "@/lib/supabase/errors";

describe("mapDatabaseError", () => {
  it("maps standard PostgreSQL codes to safe ActionError codes", () => {
    expect(mapDatabaseError({ code: "42501" }).code).toBe("FORBIDDEN");
    expect(mapDatabaseError({ code: "PT429" }).code).toBe("RATE_LIMITED");
    expect(mapDatabaseError({ code: "23P01" }).code).toBe("SCHEDULE_CONFLICT");
    expect(mapDatabaseError({ code: "PT409" }).code).toBe("CONFLICT");
    expect(mapDatabaseError({ code: "55P03" }).code).toBe("CONFLICT");
    expect(mapDatabaseError({ code: "40P01" }).code).toBe("CONFLICT");
    expect(mapDatabaseError({ code: "23505" }).code).toBe("CONFLICT");
    expect(mapDatabaseError({ code: "22023" }).code).toBe("VALIDATION_ERROR");
    expect(mapDatabaseError({ code: "23514" }).code).toBe("VALIDATION_ERROR");
    expect(mapDatabaseError({ code: "22P02" }).code).toBe("VALIDATION_ERROR");
    expect(mapDatabaseError({ code: "P0002" }).code).toBe("NOT_FOUND");
    expect(mapDatabaseError({ code: "PGRST116" }).code).toBe("NOT_FOUND");
  });

  it("never leaks raw SQL or unknown internal error messages", () => {
    const mapped = mapDatabaseError({
      code: "XX000",
      message: "syntax error at or near private.private_contacts",
    });
    expect(mapped.code).toBe("INTERNAL_ERROR");
    expect(mapped.message).not.toContain("private_contacts");
    expect(mapped.message).not.toContain("syntax error");
  });

  it("maps known RPC exception messages cleanly", () => {
    expect(mapDatabaseError({ message: "Contact unavailable" }).code).toBe(
      "FORBIDDEN",
    );
    expect(mapDatabaseError({ message: "Rate limit exceeded" }).code).toBe(
      "RATE_LIMITED",
    );
    expect(mapDatabaseError({ message: "Plan unavailable" }).code).toBe(
      "NOT_FOUND",
    );
  });
});
