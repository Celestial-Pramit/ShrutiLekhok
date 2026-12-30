"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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

const STARTER_QUESTIONS: Record<"en" | "bn", readonly string[]> = {
  en: [
    "Who can be a scribe for SSC?",
    "How much extra time can I get?",
    "Where is the official Schedule 2 form?",
    "What is left on my exam plan?",
  ],
  bn: [
    "আমার এইচএসসি পরীক্ষার জন্য কোন শ্রেণির শ্রুতিলেখক নিতে পারব?",
    "অতিরিক্ত সময় কতটুকু পাওয়া যায়?",
    "মূল আবেদন ফরম কোথায় পাব?",
    "আমার পরীক্ষার প্ল্যানে কী বাকি আছে?",
  ],
};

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
  const [input, setInput] = React.useState("");
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const listEndRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading]);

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
          // Only send eligibility levels for an explicit eligibility check (no state leakage).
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
              ? "উত্তর পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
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
    void sendQuestion(label, { candidateLevel, scribeEducationLevel });
  }

  function clearConversation() {
    setMessages([]);
    setError(null);
    setCandidateLevel("");
    setScribeEducationLevel("");
  }

  const starters = STARTER_QUESTIONS[locale];

  return (
    <section
      aria-label="ShrutiLekhok domain-restricted assistant"
      className="mx-auto flex w-full max-w-3xl flex-col gap-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {locale === "bn" ? "শ্রুতিলেখক সহায়ক" : "ShrutiLekhok Assistant"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {locale === "bn"
              ? "শুধু বাংলাদেশের পরীক্ষার শ্রুতিলেখক নীতিমালা, আবেদন নির্দেশনা ও আপনার প্ল্যান।"
              : "Strictly scoped to Bangladesh exam scribe policy, application guidance, and your exam plan."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex rounded-md border border-border bg-card p-0.5"
          >
            <button
              type="button"
              onClick={() => setLocale("en")}
              aria-pressed={locale === "en"}
              className={`rounded px-3 py-1 text-xs font-medium ${
                locale === "en"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLocale("bn")}
              aria-pressed={locale === "bn"}
              className={`rounded px-3 py-1 text-xs font-medium ${
                locale === "bn"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              বাংলা
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={clearConversation}
            disabled={messages.length === 0 && !error}
          >
            {locale === "bn" ? "পরিষ্কার করুন" : "Clear"}
          </Button>
        </div>
      </div>

      {/* Compact guided controls: optional plan selector + deterministic eligibility checker */}
      <div className="grid gap-3 rounded-lg border border-border bg-card p-3 sm:grid-cols-3">
        {role === "STUDENT" && plans.length > 0 && (
          <div className="flex flex-col gap-1 sm:col-span-3">
            <label
              htmlFor="assistant-plan-select"
              className="text-xs font-medium text-foreground"
            >
              {locale === "bn"
                ? "পরীক্ষার প্ল্যান (ঐচ্ছিক)"
                : "Exam plan (optional)"}
            </label>
            <select
              id="assistant-plan-select"
              value={selectedPlanId}
              onChange={(e) => {
                const nextId = e.target.value;
                setSelectedPlanId(nextId);
                // Reset conversation context when switching plans so prior plan answers cannot bleed across.
                if (nextId !== selectedPlanId && messages.length > 0) {
                  setMessages([]);
                  setError(null);
                }
              }}
              className="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
            >
              <option value="">
                {locale === "bn" ? "কোনোটি নির্বাচন করা হয়নি" : "None selected"}
              </option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.examName} ({formatCandidateLevel(p.candidateLevel, locale)})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="flex flex-col gap-1">
          <label
            htmlFor="assistant-candidate-level"
            className="text-xs font-medium text-foreground"
          >
            {locale === "bn" ? "পরীক্ষার্থীর স্তর" : "Candidate level"}
          </label>
          <select
            id="assistant-candidate-level"
            value={candidateLevel}
            onChange={(e) => setCandidateLevel(e.target.value)}
            className="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
          >
            <option value="">{locale === "bn" ? "নির্বাচন করুন" : "Select"}</option>
            {CANDIDATE_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {formatCandidateLevel(lvl, locale)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="assistant-scribe-level"
            className="text-xs font-medium text-foreground"
          >
            {locale === "bn" ? "শ্রুতিলেখকের যোগ্যতা" : "Scribe education"}
          </label>
          <select
            id="assistant-scribe-level"
            value={scribeEducationLevel}
            onChange={(e) => setScribeEducationLevel(e.target.value)}
            className="h-9 rounded-md border border-border bg-background px-2.5 text-xs text-foreground"
          >
            <option value="">{locale === "bn" ? "নির্বাচন করুন" : "Select"}</option>
            {EDUCATION_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {formatEducationLevel(lvl, locale)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <Button
            variant="secondary"
            size="sm"
            className="h-9 w-full"
            disabled={loading || !candidateLevel || !scribeEducationLevel}
            onClick={handleEligibilityCheck}
          >
            {locale === "bn" ? "যোগ্যতা যাচাই করুন" : "Check eligibility"}
          </Button>
        </div>
      </div>

      <Card className="flex min-h-[340px] flex-col gap-4 p-4">
        <div
          aria-live="polite"
          className="flex flex-1 flex-col gap-3 overflow-y-auto"
        >
          {messages.length === 0 ? (
            <div className="space-y-3 py-4">
              <p className="text-sm text-muted-foreground">
                {locale === "bn"
                  ? "শুরু করতে নিচের একটি প্রশ্ন বেছে নিন:"
                  : "Choose a starter question to begin:"}
              </p>
              <div className="flex flex-wrap gap-2">
                {starters.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendQuestion(q)}
                    className="rounded-md border border-border bg-muted/60 px-3 py-2 text-left text-xs font-medium text-foreground hover:bg-muted"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <article
                key={msg.id}
                className={`max-w-[92%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[85%] ${
                  msg.role === "user"
                    ? "self-end bg-primary text-primary-foreground"
                    : "self-start border border-border bg-muted/50 text-foreground"
                }`}
              >
                {msg.role === "assistant" && msg.meta && (
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant={
                        msg.meta.mode === "AI_WITH_TOOLS"
                          ? "default"
                          : "outline"
                      }
                      className="text-[10px]"
                    >
                      {msg.meta.mode === "AI_WITH_TOOLS"
                        ? msg.meta.provider === "gemini"
                          ? "Agentic AI · Gemini"
                          : "Agentic AI · DeepSeek"
                        : msg.meta.mode === "SCOPE_REFUSAL"
                          ? "Scope Guard"
                          : "Deterministic Fallback"}
                    </Badge>
                    {msg.meta.draftPolicyUsed && (
                      <Badge variant="outline" className="text-[10px]">
                        {locale === "bn"
                          ? "খসড়া নীতিমালা · পর্যালোচনা বাকি"
                          : "Draft Reference · Review pending"}
                      </Badge>
                    )}
                    {msg.meta.toolsUsed.map((t) => (
                      <span
                        key={t}
                        className="rounded border border-border bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                <p className="whitespace-pre-wrap">{msg.text}</p>

                {msg.meta?.notice && (
                  <p className="mt-2 rounded bg-background/80 px-2 py-1 text-xs text-muted-foreground">
                    {msg.meta.notice}
                  </p>
                )}

                {msg.meta?.nextSteps && msg.meta.nextSteps.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-muted-foreground">
                    {msg.meta.nextSteps.slice(0, 6).map((step, i) => (
                      <li key={`${step.phase}-${step.item}-${i}`}>
                        <span className="font-medium text-foreground">
                          {step.phase}:
                        </span>{" "}
                        {step.item}
                        {step.review ? " (needs review)" : ""}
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
                        onClick={() => void sendQuestion(f)}
                        className="rounded border border-border bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted"
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                )}

                {msg.meta?.citations && msg.meta.citations.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2 border-t border-border/60 pt-2">
                    {msg.meta.citations.map((c) => (
                      <a
                        key={`${c.url}-${c.section}`}
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-medium text-primary underline underline-offset-2 hover:opacity-80"
                      >
                        {c.title} ({c.section})
                      </a>
                    ))}
                  </div>
                )}

                {msg.meta?.faqSuggestions &&
                  msg.meta.faqSuggestions.length > 0 && (
                    <div className="mt-3 space-y-2 border-t border-border/60 pt-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {locale === "bn"
                            ? "ডেমো সারসংক্ষেপ (অপর্যালোচিত)"
                            : "Demo FAQ summary (unreviewed)"}
                        </Badge>
                      </div>
                      {msg.meta.faqSuggestions.map((faq) => (
                        <div
                          key={faq.citation_id}
                          className="rounded-md border border-border bg-card p-2.5 text-xs"
                        >
                          <p className="font-semibold text-foreground">
                            {faq.question}
                          </p>
                          <p className="mt-1 text-muted-foreground">
                            {faq.answer}
                          </p>
                          <a
                            href={faq.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-block font-medium text-primary underline underline-offset-2"
                          >
                            {faq.section} · PDF page {faq.page}
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
              </article>
            ))
          )}

          {loading && (
            <p className="self-start rounded-lg border border-border bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
              {locale === "bn"
                ? "অনুমোদিত সূত্র যাচাই হচ্ছে..."
                : "Checking approved sources..."}
            </p>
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

        <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="assistant-input" className="sr-only">
            {locale === "bn" ? "আপনার প্রশ্ন লিখুন" : "Ask a question"}
          </label>
          <input
            id="assistant-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={600}
            disabled={loading}
            placeholder={
              locale === "bn"
                ? "শ্রুতিলেখক বা নীতিমালা সম্পর্কে প্রশ্ন লিখুন..."
                : "Ask about scribe eligibility, policy, or your exam plan..."
            }
            className="h-10 flex-1 rounded-md border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground disabled:opacity-50"
          />
          <Button type="submit" disabled={loading || input.trim().length === 0}>
            {locale === "bn" ? "পাঠান" : "Send"}
          </Button>
        </form>
      </Card>
    </section>
  );
}
