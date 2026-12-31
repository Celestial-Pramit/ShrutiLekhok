"use client";

import * as React from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  RotateCcw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { CANDIDATE_LEVELS, EDUCATION_LEVELS } from "@/config/policy-2025";
import type { AssistantResponsePayload } from "@/lib/assistant/deterministic";
import {
  formatCandidateLevel,
  formatEducationLevel,
} from "@/lib/assistant/labels";
import type { UserRole } from "@/lib/supabase/types-contract";

interface PlanOption {
  id: string;
  examName: string;
  candidateLevel: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  meta?: AssistantResponsePayload;
}

const ROLE_SUGGESTIONS: Record<
  UserRole,
  Record<"en" | "bn", readonly string[]>
> = {
  STUDENT: {
    en: [
      "Who can be a scribe for SSC?",
      "How much extra time for a 50-minute exam?",
      "My wrist is injured before the exam — what should I do?",
      "Do I need both a primary and backup scribe?",
      "Is my phone number shown before confirmation?",
      "Are scribes available in Chattogram?",
      "What documents are needed for Schedule 2?",
      "What is left on my exam plan?",
    ],
    bn: [
      "এসএসসি পরীক্ষায় শ্রুতিলেখকের যোগ্যতা কী?",
      "৫০ মিনিটের পরীক্ষায় কত অতিরিক্ত সময় পাওয়া যায়?",
      "হঠাৎ হাত ভেঙে গেলে শ্রুতিলেখক পাব কীভাবে?",
      "প্রাথমিক ও বিকল্প দুইজন শ্রুতিলেখক কি লাগবে?",
      "কনফার্ম করার আগে কি আমার নম্বর দেখা যায়?",
      "চট্টগ্রাম জেলায় শ্রুতিলেখক পাওয়া যায় কি?",
      "আবেদনের সাথে কী কী কাগজ লাগে?",
      "আমার পরীক্ষার প্ল্যানে কী বাকি আছে?",
    ],
  },
  SCRIBE: {
    en: [
      "Who can be a scribe for HSC?",
      "Is my phone number shown before confirmation?",
      "Do I need both a primary and backup scribe?",
      "How much extra time for a 50-minute exam?",
      "Are scribes available in Dhaka?",
      "What documents are needed for Schedule 2?",
    ],
    bn: [
      "এইচএসসি পরীক্ষায় শ্রুতিলেখকের যোগ্যতা কী?",
      "কনফার্ম করার আগে কি আমার নম্বর দেখা যায়?",
      "প্রাথমিক ও বিকল্প দুইজন শ্রুতিলেখক কি লাগবে?",
      "৫০ মিনিটের পরীক্ষায় কত অতিরিক্ত সময় পাওয়া যায়?",
      "ঢাকা জেলায় শ্রুতিলেখক পাওয়া যায় কি?",
      "আবেদনের সাথে কী কী কাগজ লাগে?",
    ],
  },
  ADMIN: {
    en: [
      "Who can be a scribe for SSC?",
      "What documents are needed for Schedule 2?",
      "Is my phone number shown before confirmation?",
      "How much extra time for a 50-minute exam?",
    ],
    bn: [
      "এসএসসি পরীক্ষায় শ্রুতিলেখকের যোগ্যতা কী?",
      "আবেদনের সাথে কী কী কাগজ লাগে?",
      "কনফার্ম করার আগে কি আমার নম্বর দেখা যায়?",
      "৫০ মিনিটের পরীক্ষায় কত অতিরিক্ত সময় পাওয়া যায়?",
    ],
  },
};

/** Safely renders **bold** segments without dangerouslySetInnerHTML. */
function renderFormattedText(
  text: string,
  strongClassName = "font-semibold text-white",
): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={idx} className={strongClassName}>
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    ),
  );
}

function getVerificationLine(
  meta: AssistantResponsePayload,
  locale: "en" | "bn",
): { text: string; tone: "emerald" | "indigo" } {
  if (meta.mode === "SCOPE_REFUSAL") {
    return {
      text:
        locale === "bn"
          ? "সুরক্ষা গার্ড সক্রিয় · কোনো বাহ্যিক মডেল কল হয়নি"
          : "Scope & privacy guard active · no external model call",
      tone: "indigo",
    };
  }
  if (meta.mode === "DETERMINISTIC_FALLBACK") {
    return {
      text:
        locale === "bn"
          ? "নিরাপদ ডিটারমিনিস্টিক মোড · অনিশ্চিত তথ্য এড়ানো হয়েছে"
          : "Safe deterministic fallback · unverified claims withheld",
      tone: "emerald",
    };
  }
  return {
    text:
      locale === "bn"
        ? "সঠিক ধারা, তফসিল ও সংখ্যা যাচাইকরণ সক্রিয়"
        : "Exact section, schedule & numeral validation active",
    tone: "emerald",
  };
}

export function AssistantChat({
  role,
  plans,
}: {
  role: UserRole;
  plans: PlanOption[];
}) {
  const [locale, setLocale] = React.useState<"en" | "bn">("en");
  const [selectedPlanId, setSelectedPlanId] = React.useState<string>("");
  const [candidateLevel, setCandidateLevel] = React.useState<string>("");
  const [scribeEducationLevel, setScribeEducationLevel] =
    React.useState<string>("");
  const [showChecker, setShowChecker] = React.useState(false);
  const [showPrompts, setShowPrompts] = React.useState(false);
  const [openSources, setOpenSources] = React.useState<Record<string, boolean>>(
    {},
  );
  const [input, setInput] = React.useState("");
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const listEndRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (messages.length > 0 || loading) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [messages, loading]);

  /**
   * Tapping a common question fills the input box and focuses it so the user
   * can review, edit, or press Send right away.
   */
  function fillPrompt(text: string) {
    setInput(text);
    setShowPrompts(false);
    inputRef.current?.focus();
  }

  async function sendQuestion(
    question: string,
    eligibility?: { candidateLevel: string; scribeEducationLevel: string },
  ) {
    const trimmed = question.trim();
    if (!trimmed || loading) return;

    setError(null);
    setInput("");
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", text: trimmed },
    ]);
    setLoading(true);

    const history = messages
      .filter((m) =>
        m.role === "user"
          ? true
          : m.meta?.mode === "AI_WITH_TOOLS" ||
            (m.meta?.mode === "DETERMINISTIC_FALLBACK" &&
              m.meta.status === "ANSWER"),
      )
      .slice(-6)
      .map((m) => ({
        role: m.role,
        content: m.text.slice(0, 400),
      }));

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          locale,
          ...(history.length > 0 ? { history } : {}),
          ...(role === "STUDENT" && selectedPlanId
            ? { planId: selectedPlanId }
            : {}),
          ...(eligibility
            ? {
                candidateLevel: eligibility.candidateLevel,
                scribeEducationLevel: eligibility.scribeEducationLevel,
              }
            : {}),
        }),
      });

      const json = (await response.json()) as {
        ok: boolean;
        data?: AssistantResponsePayload;
        error?: { message?: string };
      };

      if (!response.ok || !json.ok || !json.data) {
        setError(
          json.error?.message ??
            (locale === "bn"
              ? "উত্তর পাওয়া যায়নি। আবার চেষ্টা করুন।"
              : "Could not get a response. Please try again."),
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          text: json.data!.reply,
          meta: json.data,
        },
      ]);
    } catch {
      setError(
        locale === "bn"
          ? "সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।"
          : "Network error. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendQuestion(input);
  }

  function handleEligibilityCheck() {
    if (!candidateLevel || !scribeEducationLevel) return;
    const label =
      locale === "bn"
        ? `${formatCandidateLevel(candidateLevel, "bn")} পরীক্ষার জন্য ${formatEducationLevel(scribeEducationLevel, "bn")} শ্রুতিলেখকের যোগ্যতা যাচাই`
        : `Check scribe eligibility for ${formatCandidateLevel(candidateLevel, "en")} with ${formatEducationLevel(scribeEducationLevel, "en")}`;
    setShowChecker(false);
    void sendQuestion(label, { candidateLevel, scribeEducationLevel });
  }

  function clearConversation() {
    setMessages([]);
    setError(null);
    setOpenSources({});
    setShowPrompts(false);
    setCandidateLevel("");
    setScribeEducationLevel("");
  }

  const prompts = ROLE_SUGGESTIONS[role][locale];

  return (
    <section
      aria-label="ShrutiLekhok AI assistant"
      className="grid w-full gap-6 lg:grid-cols-[minmax(280px,0.78fr)_minmax(0,1.22fr)] lg:items-start lg:gap-10"
    >
      {/* Left rail — mirrors the Hero Showcase DeepSeek intro styling */}
      <div className="space-y-4 lg:sticky lg:top-24 lg:space-y-5 lg:pt-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f3effc] px-3 py-1 text-xs font-semibold text-[#2c1d52]">
          <Sparkles className="h-3.5 w-3.5 text-[#7e5bdc]" aria-hidden="true" />
          DeepSeek · Grounded &amp; Scoped
        </span>

        <div className="space-y-2.5">
          <h1 className="font-display text-[clamp(26px,3.1vw,36px)] font-bold leading-[1.08] tracking-[-0.03em] text-[#1c2024]">
            {locale === "bn"
              ? "দ্বিভাষিক নীতিমালা ও প্ল্যাটফর্ম সহায়তা"
              : "Bilingual policy & platform guidance"}
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[#60646c]">
            {locale === "bn"
              ? "যেকোনো মডেল কলের আগেই ইমেইল, ফোন নম্বর ও NID ব্লক করে। ইংরেজি ও বাংলায় ধারা, তফসিল এবং সংখ্যা যাচাই করে।"
              : "Blocks emails, phone numbers, and NID-length IDs before any model call. Rejects unapproved section references and invented numbers in both English and Bangla."}
          </p>
        </div>

        {/* Language & compact action controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex rounded-md border border-[#ededf0] bg-[#fcfcfd] p-0.5"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                locale === "en"
                  ? "bg-[#2c1d52] text-white"
                  : "text-[#60646c] hover:text-[#1c2024]"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("bn")}
              aria-pressed={locale === "bn"}
              className={`rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                locale === "bn"
                  ? "bg-[#2c1d52] text-white"
                  : "text-[#60646c] hover:text-[#1c2024]"
              }`}
            >
              বাংলা
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowChecker((v) => !v)}
            aria-expanded={showChecker}
            className="cw-btn-secondary inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#7e5bdc]" aria-hidden="true" />
            <span>{locale === "bn" ? "যোগ্যতা যাচাই" : "Eligibility"}</span>
          </button>

          {messages.length > 0 && (
            <button
              type="button"
              onClick={clearConversation}
              aria-label={locale === "bn" ? "নতুন চ্যাট" : "New chat"}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#ededf0] bg-white px-2.5 text-xs font-medium text-[#60646c] transition-colors hover:bg-[#f9f9fb] hover:text-[#1c2024]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{locale === "bn" ? "নতুন" : "New"}</span>
            </button>
          )}
        </div>

        {/* Desktop primary cobalt CTA — focuses composer */}
        <div className="hidden lg:block">
          <button
            type="button"
            onClick={() => inputRef.current?.focus()}
            className="cw-btn-primary inline-flex h-10 items-center justify-center rounded-md px-4 text-sm"
          >
            {locale === "bn" ? "প্রশ্ন লিখুন" : "Ask the Assistant"}
          </button>
        </div>

        {/* Optional compact plan selector (STUDENT only) */}
        {role === "STUDENT" && plans.length > 0 && (
          <div className="space-y-1.5 rounded-lg border border-[#ededf0] bg-[#fcfcfd] p-3">
            <label
              htmlFor="assistant-plan-select"
              className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6e7279]"
            >
              {locale === "bn" ? "সংযুক্ত পরীক্ষার প্ল্যান" : "Active Exam Plan"}
            </label>
            <select
              id="assistant-plan-select"
              value={selectedPlanId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedPlanId(nextId);
                if (nextId !== selectedPlanId && messages.length > 0) {
                  setMessages([]);
                  setOpenSources({});
                  setError(null);
                }
              }}
              className="h-9 w-full rounded-md border border-[#d9dbe0] bg-white px-2.5 text-xs text-[#1c2024]"
            >
              <option value="">
                {locale === "bn"
                  ? "নির্বাচন নেই (সাধারণ নীতিমালা)"
                  : "None (general policy)"}
              </option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.examName} ({formatCandidateLevel(p.candidateLevel, locale)})
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Collapsible eligibility quick-checker */}
        {showChecker && (
          <div className="grid gap-2.5 rounded-lg border border-[#ededf0] bg-white p-3.5 shadow-[0_1px_2px_rgba(28,32,36,0.04)]">
            <p className="text-xs font-semibold text-[#1c2024]">
              {locale === "bn"
                ? "দ্রুত যোগ্যতা যাচাই (তফসিল ১)"
                : "Quick Eligibility Check (Schedule 1)"}
            </p>
            <select
              aria-label={locale === "bn" ? "পরীক্ষার্থীর স্তর" : "Candidate level"}
              value={candidateLevel}
              onChange={(e) => setCandidateLevel(e.target.value)}
              className="h-9 rounded-md border border-[#d9dbe0] bg-white px-2.5 text-xs text-[#1c2024]"
            >
              <option value="">
                {locale === "bn" ? "পরীক্ষার্থীর স্তর" : "Exam level"}
              </option>
              {CANDIDATE_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {formatCandidateLevel(lvl, locale)}
                </option>
              ))}
            </select>
            <select
              aria-label={
                locale === "bn" ? "শ্রুতিলেখকের যোগ্যতা" : "Scribe education"
              }
              value={scribeEducationLevel}
              onChange={(e) => setScribeEducationLevel(e.target.value)}
              className="h-9 rounded-md border border-[#d9dbe0] bg-white px-2.5 text-xs text-[#1c2024]"
            >
              <option value="">
                {locale === "bn" ? "শ্রুতিলেখকের যোগ্যতা" : "Scribe level"}
              </option>
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {formatEducationLevel(lvl, locale)}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={loading || !candidateLevel || !scribeEducationLevel}
              onClick={handleEligibilityCheck}
              className="cw-btn-primary inline-flex h-9 items-center justify-center rounded-md px-3 text-xs disabled:opacity-50"
            >
              {locale === "bn" ? "যাচাই করুন" : "Check Eligibility"}
            </button>
          </div>
        )}

        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#60646c]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-[#12946a]" aria-hidden="true" />
            {locale === "bn"
              ? "কেবল তথ্য · ব্যক্তিগত নম্বর দেবেন না"
              : "Read-only · avoid phone numbers or NIDs"}
          </span>
          <Link
            href="/policy#sources"
            className="font-medium text-[#1875ee] underline underline-offset-2 hover:text-[#2781f6]"
          >
            {locale === "bn" ? "সকল তথ্যসূত্র" : "Official Sources"}
          </Link>
        </p>
      </div>

      {/* Right panel — architectural #fcfcfd frame with white user & #2c1d52 assistant cards */}
      <div className="flex min-h-[480px] flex-col overflow-hidden rounded-xl border border-[#ededf0] bg-[#fcfcfd] shadow-[0_1px_2px_rgba(28,32,36,0.04),0_12px_32px_-16px_rgba(44,29,82,0.14)]">
        {/* Compact status bar */}
        <div className="flex items-center justify-between gap-2 border-b border-[#ededf0] bg-white px-4 py-2.5 text-xs">
          <span className="inline-flex items-center gap-2 font-medium text-[#1c2024]">
            <span
              className="h-2 w-2 rounded-full bg-[#12946a]"
              aria-hidden="true"
            />
            {locale === "bn" ? "শ্রুতিলেখক AI সহায়ক" : "Scribe AI Workspace"}
          </span>
          <span className="rounded-full border border-[#ededf0] bg-[#fcfcfd] px-2 py-0.5 text-[11px] font-medium text-[#60646c]">
            {locale === "bn" ? "খসড়া যাচাই ০/৪০" : "Policy Draft · 0/40 human review"}
          </span>
        </div>

        {/* Message stream */}
        <div
          aria-live="polite"
          className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 sm:max-h-[560px] sm:p-5"
        >
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col justify-between gap-5">
              {/* Signature preview-matching pair on initial load */}
              <div className="space-y-3">
                <div className="rounded-md border border-[#ededf0] bg-white p-3.5 text-sm leading-relaxed text-[#1c2024]">
                  {locale === "bn"
                    ? "আমি শ্রুতিলেখক নীতিমালা, অতিরিক্ত সময়, প্ল্যান ও গোপনীয়তা নিয়ে কীভাবে সাহায্য করতে পারি?"
                    : "How can I help with scribe eligibility, extra exam time, your plan, or privacy?"}
                </div>
                <div className="rounded-md bg-[#2c1d52] p-4 text-sm leading-relaxed text-white">
                  {locale === "bn"
                    ? "নিচের যেকোনো প্রশ্নে ট্যাপ করুন — সেটি লেখার ঘরে যুক্ত হবে। আপনি চাইলে প্রশ্নটি সম্পাদনা করে পাঠাতে পারবেন। প্রতিটি উত্তর উপলব্ধ তথ্যসূত্র ও টুল দিয়ে যাচাই করা হয়।"
                    : "Tap any question below to place it in the message box—edit it or press Send whenever you are ready. Replies are grounded with read-only tools and validated against exact policy citations."}
                </div>
                <p className="flex items-center gap-1.5 text-xs text-[#60646c]">
                  <CheckCircle2
                    className="h-4 w-4 shrink-0 text-[#12946a]"
                    aria-hidden="true"
                  />
                  <span>
                    {locale === "bn"
                      ? "সঠিক ধারা, তফসিল ও সংখ্যা যাচাইকরণ সক্রিয়"
                      : "Exact section, schedule & numeral validation active"}
                  </span>
                </p>
              </div>

              {/* Tap-to-fill common questions */}
              <div className="space-y-2 border-t border-[#ededf0] pt-4">
                <p className="cw-eyebrow">
                  {locale === "bn"
                    ? "সাধারণ প্রশ্ন · ট্যাপ করে লিখুন"
                    : "Common Questions · Tap to Fill"}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {prompts.map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => fillPrompt(q)}
                      className="rounded-md border border-[#ededf0] bg-white px-3.5 py-2.5 text-left text-[13px] leading-snug text-[#1c2024] transition-colors hover:border-[#7e5bdc]/50 hover:bg-[#f3effc]/40"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const hasCitations = Boolean(msg.meta?.citations?.length);
              const srcOpen = Boolean(openSources[msg.id]);

              if (msg.role === "user") {
                return (
                  <div key={msg.id} className="flex flex-col items-end">
                    <div className="w-full max-w-[92%] rounded-md border border-[#ededf0] bg-white p-3.5 text-sm leading-relaxed text-[#1c2024] shadow-[0_1px_2px_rgba(28,32,36,0.03)] sm:max-w-[85%]">
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  </div>
                );
              }

              const verification = msg.meta
                ? getVerificationLine(msg.meta, locale)
                : null;

              return (
                <div
                  key={msg.id}
                  className="flex flex-col items-start gap-2"
                >
                  <div className="w-full max-w-[96%] rounded-md bg-[#2c1d52] p-4 text-sm leading-relaxed text-white shadow-[0_8px_24px_-14px_rgba(44,29,82,0.55)] sm:max-w-[92%]">
                    {msg.meta && (
                      <div className="mb-2 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex h-5 items-center rounded-full border border-white/20 bg-white/12 px-2 text-[10px] font-semibold text-white">
                          {msg.meta.mode === "AI_WITH_TOOLS"
                            ? msg.meta.provider === "gemini"
                              ? "Agentic AI · Gemini"
                              : "Agentic AI · DeepSeek"
                            : msg.meta.mode === "SCOPE_REFUSAL"
                              ? "Scope Guard"
                              : "Fallback"}
                        </span>
                        {msg.meta.draftPolicyUsed && (
                          <span className="inline-flex h-5 items-center rounded-full border border-[#ffcb47]/40 bg-[#ffcb47]/15 px-2 text-[10px] font-semibold text-[#ffe394]">
                            {locale === "bn" ? "খসড়া তথ্য" : "Draft"}
                          </span>
                        )}
                        {msg.meta.toolsUsed.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#e4dcf7]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="whitespace-pre-wrap text-white">
                      {renderFormattedText(msg.text)}
                    </p>

                    {msg.meta?.nextSteps && msg.meta.nextSteps.length > 0 && (
                      <ul className="mt-3 list-disc space-y-1 border-t border-white/15 pt-2.5 pl-4 text-xs text-white/85">
                        {msg.meta.nextSteps.slice(0, 6).map((step, i) => (
                          <li key={`${step.phase}-${step.item}-${i}`}>
                            <span className="font-semibold text-white">
                              {step.phase}:
                            </span>{" "}
                            {step.item}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Verification line + collapsible Sources directly outside dark card */}
                  <div className="flex w-full max-w-[96%] flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-0.5 sm:max-w-[92%]">
                    {verification && (
                      <p className="flex items-center gap-1.5 text-xs text-[#60646c]">
                        <CheckCircle2
                          className={`h-3.5 w-3.5 shrink-0 ${
                            verification.tone === "indigo"
                              ? "text-[#7e5bdc]"
                              : "text-[#12946a]"
                          }`}
                          aria-hidden="true"
                        />
                        <span>{verification.text}</span>
                      </p>
                    )}

                    {hasCitations && (
                      <button
                        type="button"
                        onClick={() =>
                          setOpenSources((prev) => ({
                            ...prev,
                            [msg.id]: !prev[msg.id],
                          }))
                        }
                        aria-expanded={srcOpen}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2c1d52] transition-colors hover:text-[#7e5bdc]"
                      >
                        <span>
                          {locale === "bn"
                            ? `তথ্যসূত্র (${msg.meta!.citations.length})`
                            : `Sources (${msg.meta!.citations.length})`}
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform ${
                            srcOpen ? "rotate-180" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </div>

                  {hasCitations && srcOpen && (
                    <div className="w-full max-w-[96%] rounded-md border border-[#ededf0] bg-white px-3.5 py-2.5 sm:max-w-[92%]">
                      <div className="flex flex-col gap-1.5">
                        {msg.meta!.citations.map((c) => (
                          <a
                            key={`${c.url}-${c.section}`}
                            href={c.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs text-[#60646c] hover:text-[#1875ee] hover:underline"
                          >
                            <span>{c.section}</span>
                            <ExternalLink
                              className="h-3 w-3 shrink-0"
                              aria-hidden="true"
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.meta?.followUps && msg.meta.followUps.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {msg.meta.followUps.map((f) => (
                        <button
                          key={f}
                          type="button"
                          onClick={() => fillPrompt(f)}
                          className="rounded-md border border-[#ededf0] bg-white px-2.5 py-1 text-xs text-[#1c2024] transition-colors hover:border-[#7e5bdc]/50 hover:bg-[#f3effc]/40"
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex items-center gap-2 self-start rounded-md bg-[#2c1d52] px-4 py-3 text-xs text-white/90">
              <span className="inline-flex gap-1" aria-hidden="true">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e4dcf7]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e4dcf7] [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e4dcf7] [animation-delay:300ms]" />
              </span>
              <span>
                {locale === "bn"
                  ? "তথ্যসূত্র ও টুল যাচাই হচ্ছে..."
                  : "Checking sources & tools..."}
              </span>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
            >
              {error}
            </p>
          )}

          <div ref={listEndRef} />
        </div>

        {/* Collapsible common questions tray once chat has started */}
        {messages.length > 0 && showPrompts && (
          <div className="border-t border-[#ededf0] bg-[#f9f9fb] p-3">
            <div className="flex flex-wrap gap-1.5">
              {prompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => fillPrompt(q)}
                  className="rounded-md border border-[#ededf0] bg-white px-2.5 py-1.5 text-xs text-[#1c2024] transition-colors hover:border-[#7e5bdc]/50 hover:bg-[#f3effc]/40"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Composer */}
        <div className="border-t border-[#ededf0] bg-white p-3.5">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setShowPrompts((v) => !v)}
                aria-expanded={showPrompts}
                className="cw-btn-secondary inline-flex h-10 shrink-0 items-center rounded-md px-3 text-xs"
                title={locale === "bn" ? "সাধারণ প্রশ্ন" : "Common questions"}
              >
                {locale === "bn" ? "প্রশ্ন" : "Prompts"}
              </button>
            )}
            <label htmlFor="assistant-input" className="sr-only">
              {locale === "bn" ? "আপনার প্রশ্ন লিখুন" : "Ask a question"}
            </label>
            <input
              ref={inputRef}
              id="assistant-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={600}
              disabled={loading}
              placeholder={
                locale === "bn"
                  ? "শ্রুতিলেখক, নীতিমালা বা আপনার প্ল্যান নিয়ে লিখুন..."
                  : "Message Scribe AI..."
              }
              className="h-10 min-w-0 flex-1 rounded-md border border-[#d9dbe0] bg-white px-3.5 text-sm text-[#1c2024] placeholder:text-[#80838d] focus:border-[#1875ee] disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || input.trim().length === 0}
              className="cw-btn-primary inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md disabled:opacity-50"
              aria-label={locale === "bn" ? "পাঠান" : "Send"}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
