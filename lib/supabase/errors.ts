import type { ActionError } from "@/lib/supabase/types-contract";

interface PgLikeError {
  code?: string | null;
  message?: string | null;
}

/**
 * Maps PostgreSQL / PostgREST errors to safe, user-facing ActionError objects.
 * Never exposes table names, SQL statements, or internal stack traces.
 */
export function mapDatabaseError(error: PgLikeError | null | undefined): ActionError {
  const code = error?.code ?? "";
  const message = error?.message ?? "";

  switch (code) {
    case "42501":
      return {
        code: "FORBIDDEN",
        message: "You do not have permission to perform this action.",
      };
    case "PT429":
      return {
        code: "RATE_LIMITED",
        message: "Too many requests. Please wait a moment and try again.",
      };
    case "23P01":
      return {
        code: "SCHEDULE_CONFLICT",
        message:
          "This scribe already has an overlapping confirmed session commitment.",
      };
    case "23505":
      return {
        code: "CONFLICT",
        message: "A conflicting record already exists for this slot or account.",
      };
    case "23514":
      return {
        code: "VALIDATION_ERROR",
        message: "The submitted values do not satisfy the required constraints.",
      };
    case "22P02":
      return {
        code: "VALIDATION_ERROR",
        message: "One or more input values are invalid.",
      };
    case "PGRST116":
      return {
        code: "NOT_FOUND",
        message: "The requested record was not found or is unavailable.",
      };
    default:
      break;
  }

  // Known safe application exceptions raised by our RPC functions.
  if (message.includes("Rate limit exceeded")) {
    return {
      code: "RATE_LIMITED",
      message: "Too many requests. Please wait a moment and try again.",
    };
  }
  if (message.includes("Access denied")) {
    return {
      code: "FORBIDDEN",
      message: "You do not have permission to perform this action.",
    };
  }
  if (message.includes("Recheck eligibility, schedule and consent")) {
    return {
      code: "CONFLICT",
      message:
        "Cannot confirm until eligibility, schedule coverage, and both parties' contact consent are valid.",
    };
  }
  if (message.includes("Contact unavailable")) {
    return {
      code: "FORBIDDEN",
      message:
        "Contact details are only available to the currently confirmed pair while both consent.",
    };
  }
  if (message.includes("Match unavailable")) {
    return {
      code: "CONFLICT",
      message: "This scribe is no longer eligible or available for this plan.",
    };
  }
  if (message.includes("Plan unavailable")) {
    return {
      code: "NOT_FOUND",
      message: "This exam plan was not found or is unavailable.",
    };
  }
  if (message.includes("Action unavailable")) {
    return {
      code: "CONFLICT",
      message: "This action is not valid for the current nomination state.",
    };
  }
  if (message.includes("No completed eligible arrangement")) {
    return {
      code: "CONFLICT",
      message:
        "An arrangement can only be credited after the last session ends, with confirmed availability and student-reported approval.",
    };
  }

  return {
    code: "INTERNAL_ERROR",
    message: "The request could not be completed. Please try again.",
  };
}
