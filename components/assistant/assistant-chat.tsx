"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronDown,
  ExternalLink,
  RotateCcw,
  Send,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

const COMMON_QUESTIONS: Record<"en" | "bn", readonly string[]> = {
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
};

/** Safely renders **bold** segments without dangerouslySetInnerHTML. */
function renderFormattedText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={idx} className="font-semibold text-foreground">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    ),
  );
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
    listEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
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
    setCandidateLevel("");
    setScribeEducationLevel("");
  }

  const prompts = COMMON_QUESTIONS[locale];

  return (
    <section
      aria-label="ShrutiLekhok AI assistant"
      className="mx-auto flex w-full max-w-3xl flex-col gap-3"
    >
      {/* Clean compact header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
              {locale === "bn" ? "শ্রুতিলেখক AI সহায়ক" : "Scribe AI Assistant"}
            </h1>
            <p className="text-xs text-muted-foreground">
              {locale === "bn"
                ? "নীতিমালা, অতিরিক্ত সময়, প্ল্যান ও গোপনীয়তা নিয়ে প্রশ্ন করুন।"
                : "Ask about policy, extra time, your plan, or privacy."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="group"
            aria-label="Language"
            className="inline-flex rounded-md border border-border bg-card p-0.5"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={`rounded px-2.5 py-1 text-xs font-medium ${
                locale === "en"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale("bn")}
              aria-pressed={locale === "bn"}
              className={`rounded px-2.5 py-1 text-xs font-medium ${
                locale === "bn"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              বাংলা
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowChecker((v) => !v)}
            className="h-8 gap-1.5 px-2.5 text-xs"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">
              {locale === "bn" ? "যোগ্যতা যাচাই" : "Eligibility"}
            </span>
          </Button>

          {messages.length > 0 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearConversation}
              aria-label={locale === "bn" ? "নতুন চ্যাট" : "Clear chat"}
              className="h-8 w-8 p-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>

      {/* Optional compact plan selector (STUDENT only) */}
      {role === "STUDENT" && plans.length > 0 && (
        <div className="flex items-center gap-2 text-xs">
          <label
            htmlFor="assistant-plan-select"
            className="shrink-0 font-medium text-muted-foreground"
          >
            {locale === "bn" ? "প্ল্যান:" : "Plan:"}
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
            className="h-8 max-w-full flex-1 rounded-md border border-border bg-card px-2.5 text-xs text-foreground sm:max-w-xs"
          >
            <option value="">
              {locale === "bn" ? "নির্বাচন নেই (সাধারণ প্রশ্ন)" : "None (general policy)"}
            </option>
            {plans.map((p) => (
              <option key={p.id} value={p.id}>
                {p.examName} ({formatCandidateLevel(p.candidateLevel, locale)})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Collapsible eligibility quick-checker (kept out of the way by default) */}
      {showChecker && (
        <div className="grid gap-2.5 rounded-lg border border-border bg-card p-3 sm:grid-cols-3">
          <select
            aria-label={locale === "bn" ? "পরীক্ষার্থীর স্তর" : "Candidate level"}
            value={candidateLevel}
            onChange={(e) => setCandidateLevel(e.target.value)}
            className="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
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
            className="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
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
          <Button
            type="button"
            size="sm"
            className="h-9"
            disabled={loading || !candidateLevel || !scribeEducationLevel}
            onClick={handleEligibilityCheck}
          >
            {locale === "bn" ? "যাচাই করুন" : "Check"}
          </Button>
        </div>
      )}

      {/* Main chat surface */}
      <div className="flex min-h-[460px] flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div
          aria-live="polite"
          className="flex flex-1 flex-col gap-4 overflow-y-auto p-4 sm:p-5"
        >
          {messages.length === 0 ? (
            <div className="my-auto flex flex-col items-center gap-5 py-6 text-center">
              <div className="space-y-1.5">
                <p className="text-base font-semibold text-foreground">
                  {locale === "bn"
                    ? "কী জানতে চান?"
                    : "How can I help with your exam?"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {locale === "bn"
                    ? "নিচের যেকোনো প্রশ্নে ট্যাপ করলে সেটি লেখার ঘরে যুক্ত হবে।"
                    : "Tap any question below to fill the message box."}
                </p>
              </div>
              <div className="grid w-full max-w-xl gap-2 sm:grid-cols-2">
                {prompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => fillPrompt(q)}
                    className="rounded-lg border border-border bg-muted/40 px-3.5 py-2.5 text-left text-xs leading-snug text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => {
              const hasCitations = Boolean(msg.meta?.citations?.length);
              const srcOpen = Boolean(openSources[msg.id]);

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed sm:max-w-[82%] ${
                      msg.role === "user"
                        ? "rounded-br-sm bg-primary text-primary-foreground"
                        : "rounded-bl-sm border border-border bg-muted/40 text-foreground"
                    }`}
                  >
                    {msg.role === "assistant" && msg.meta && (
                      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant={
                            msg.meta.mode === "AI_WITH_TOOLS"
                              ? "default"
                              : "outline"
                          }
                          className="h-5 px-2 text-[10px]"
                        >
                          {msg.meta.mode === "AI_WITH_TOOLS"
                            ? msg.meta.provider === "gemini"
                              ? "Agentic AI · Gemini"
                              : "Agentic AI · DeepSeek"
                            : msg.meta.mode === "SCOPE_REFUSAL"
                              ? "Scope Guard"
                              : "Fallback"}
                        </Badge>
                        {msg.meta.draftPolicyUsed && (
                          <Badge
                            variant="outline"
                            className="h-5 px-2 text-[10px]"
                          >
                            {locale === "bn" ? "খসড়া" : "Draft"}
                          </Badge>
                        )}
                        {msg.meta.toolsUsed.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}

                    <p className="whitespace-pre-wrap">
                      {msg.role === "assistant"
                        ? renderFormattedText(msg.text)
                        : msg.text}
                    </p>

                    {msg.meta?.nextSteps && msg.meta.nextSteps.length > 0 && (
                      <ul className="mt-2 list-disc space-y-0.5 pl-4 text-xs text-muted-foreground">
                        {msg.meta.nextSteps.slice(0, 6).map((step, i) => (
                          <li key={`${step.phase}-${step.item}-${i}`}>
                            <span className="font-medium text-foreground">
                              {step.phase}:
                            </span>{" "}
                            {step.item}
                          </li>
                        ))}
                      </ul>
                    )}

                    {msg.meta?.followUps && msg.meta.followUps.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {msg.meta.followUps.map((f) => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => fillPrompt(f)}
                            className="rounded-md border border-border bg-card px-2 py-1 text-xs text-foreground hover:border-primary/40"
                          >
                            {f}
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.role === "assistant" && hasCitations && (
                      <div className="mt-2 border-t border-border/60 pt-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenSources((prev) => ({
                              ...prev,
                              [msg.id]: !prev[msg.id],
                            }))
                          }
                          aria-expanded={srcOpen}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                        >
                          <span>
                            {locale === "bn"
                              ? `তথ্যসূত্র (${msg.meta!.citations.length})`
                              : `Sources (${msg.meta!.citations.length})`}
                          </span>
                          <ChevronDown
                            className={`h-3 w-3 transition-transform ${
                              srcOpen ? "rotate-180" : ""
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {srcOpen && (
                          <div className="mt-1.5 flex flex-col gap-1">
                            {msg.meta!.citations.map((c) => (
                              <a
                                key={`${c.url}-${c.section}`}
                                href={c.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary hover:underline"
                              >
                                <span>{c.section}</span>
                                <ExternalLink
                                  className="h-3 w-3"
                                  aria-hidden="true"
                                />
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}

          {loading && (
            <div className="self-start rounded-2xl rounded-bl-sm border border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
              {locale === "bn" ? "যাচাই হচ্ছে..." : "Thinking with tools..."}
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            >
              {error}
            </p>
          )}

          <div ref={listEndRef} />
        </div>

        {/* Collapsible common questions tray once chat has started */}
        {messages.length > 0 && showPrompts && (
          <div className="border-t border-border bg-muted/30 p-3">
            <div className="flex flex-wrap gap-1.5">
              {prompts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => fillPrompt(q)}
                  className="rounded-full border border-border bg-card px-3 py-1 text-xs text-foreground hover:border-primary/40 hover:bg-primary/5"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Composer */}
        <div className="border-t border-border bg-background p-3">
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            {messages.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPrompts((v) => !v)}
                className="h-10 shrink-0 px-2.5 text-xs"
                title={locale === "bn" ? "সাধারণ প্রশ্ন" : "Common questions"}
              >
                {locale === "bn" ? "প্রশ্ন" : "Prompts"}
              </Button>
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
              className="h-10 flex-1 rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground disabled:opacity-50"
            />
            <Button
              type="submit"
              disabled={loading || input.trim().length === 0}
              className="h-10 w-10 shrink-0 p-0"
              aria-label={locale === "bn" ? "পাঠান" : "Send"}
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>

          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            {locale === "bn"
              ? "সহায়ক কেবল তথ্য দেয় — ব্যক্তিগত নম্বর বা NID দেবেন না। "
              : "Read-only assistant — avoid sharing phone numbers or NIDs. "}
            <Link
              href="/policy#sources"
              className="font-medium text-primary underline underline-offset-2"
            >
              {locale === "bn" ? "সকল তথ্যসূত্র" : "Sources"}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
