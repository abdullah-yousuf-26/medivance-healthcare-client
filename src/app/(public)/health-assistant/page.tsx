"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { authenticatedRequest } from "../../../lib/authenticated-api";
import { authClient } from "../../../lib/auth-client";

type Specialist = {
  id: string;
  name: string;
  city: string;
  fee: number;
  modes: string[];
};

type ConsultationMode = "Online" | "In person";
type ChatRequest =
  | { step: "start" | "duration"; messages: string[] }
  | { step: "mode"; department: string; mode: ConsultationMode };

type AssistantReply =
  | { kind: "emergency" }
  | { kind: "no-match" }
  | { kind: "follow-up"; text: string }
  | { kind: "information"; text: string; source: string }
  | { kind: "match"; department: string; specialists: Specialist[]; mode?: ConsultationMode };

type Turn = { question: string; answer?: AssistantReply };

const maxMessageLength = 400;
const buttonClass = "min-h-11 rounded-lg bg-brand-primary px-4 text-sm font-semibold text-white hover:bg-brand-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60";
const choiceClass = "min-h-11 rounded-lg border border-brand-border bg-white px-3 text-sm font-semibold text-brand-primary hover:border-brand-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary aria-pressed:border-brand-primary disabled:opacity-60";
const linkClass = "font-semibold text-brand-primary underline underline-offset-4";
const taka = new Intl.NumberFormat("en-BD");
const durationChoices = ["A few days", "Two weeks", "Not sure"];
const modeChoices: { mode: ConsultationMode; label: string }[] = [
  { mode: "Online", label: "Online consultation" },
  { mode: "In person", label: "In-clinic consultation" },
];

function readMode(message: string): ConsultationMode | undefined {
  const text = message.replace(/[.!?]$/, "").toLowerCase();
  if (text === "online" || text === "online consultation" || text === "video call") return "Online";
  if (text === "clinic" || text === "in clinic" || text === "in person"
    || text === "in-clinic consultation" || text === "in-person consultation") return "In person";
}

function Reply({ answer, showChoices, disabled, onDuration, onMode }: {
  answer: AssistantReply;
  showChoices: boolean;
  disabled: boolean;
  onDuration: (duration: string) => void;
  onMode: (mode: ConsultationMode) => void;
}) {
  if (answer.kind === "emergency") {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-red-950">
        <p className="font-bold">Possible emergency</p>
        <p className="mt-2 text-sm">
          If this is happening now, call <a className="font-semibold underline" href="tel:999">999 in Bangladesh</a> or your local emergency number.
        </p>
      </div>
    );
  }

  if (answer.kind === "no-match") {
    return (
      <p className="rounded-xl bg-brand-accent p-4 text-sm">
        I couldn’t match that example to a department. Try a more specific fictional example or <Link href="/specialists" className={linkClass}>browse specialists</Link>.
      </p>
    );
  }

  if (answer.kind === "follow-up") {
    return (
      <div className="rounded-xl bg-brand-accent p-4">
        <p className="text-sm">{answer.text}</p>
        {showChoices && (
          <div className="mt-3 flex flex-wrap gap-2" aria-label="Example durations">
            {durationChoices.map((duration) => (
              <button
                key={duration}
                type="button"
                disabled={disabled}
                onClick={() => onDuration(duration)}
                className={choiceClass}
              >
                {duration}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (answer.kind === "information") {
    return (
      <div className="rounded-xl bg-brand-accent p-4 text-sm">
        <p>{answer.text}</p>
        <a href={answer.source} className={"mt-2 inline-block " + linkClass}>Read more at AAOS</a>
      </div>
    );
  }

  return (
    <div className="min-w-0 rounded-xl bg-brand-accent p-4">
      <p className="text-sm text-brand-muted">Suggested department</p>
      <p className="mt-1 break-words text-lg font-bold">{answer.department}</p>
      {answer.mode && (
        <p className="mt-1 text-sm text-brand-muted">
          {answer.mode === "Online" ? "Online consultations" : "In-clinic consultations"}
        </p>
      )}

      {answer.specialists.length > 0 ? (
        <ul className="mt-3 space-y-2" aria-label="Verified specialists">
          {answer.specialists.map((specialist) => (
            <li key={specialist.id} className="rounded-lg border border-brand-border bg-white p-3">
              <Link
                href={"/specialists/" + encodeURIComponent(specialist.id)}
                className={linkClass}
              >
                {specialist.name}
              </Link>
              <p className="mt-1 text-sm text-brand-muted">
                {specialist.city} · ৳{taka.format(specialist.fee)} · {specialist.modes.join(" / ")}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-brand-muted">
          {answer.mode
            ? "There are no verified specialists offering this consultation mode in this department."
            : "There are no verified specialists listed for this department."}
        </p>
      )}

      {showChoices && (answer.specialists.length > 0 || answer.mode) && (
        <div className="mt-4">
          <p className="text-sm font-semibold">Would you prefer an online or in-clinic consultation?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {modeChoices.map(({ mode, label }) => (
              <button
                key={mode}
                type="button"
                disabled={disabled}
                aria-pressed={answer.mode === mode}
                onClick={() => onMode(mode)}
                className={choiceClass}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      <Link
        href={"/specialists?" + new URLSearchParams({ department: answer.department }).toString()}
        className={"mt-3 inline-block text-sm " + linkClass}
      >
        Browse this department
      </Link>
    </div>
  );
}

function HealthAssistantChat() {
  const conversation = useRef<HTMLDivElement>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [question, setQuestion] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const latestTurn = turns.at(-1);
  const waitingForDuration = latestTurn?.answer?.kind === "follow-up";

  useEffect(() => {
    const log = conversation.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [turns, sending]);

  async function submit(message: string, payload: ChatRequest, fromComposer = false) {
    if (!confirmed || sending) return;
    setError("");
    setSending(true);
    if (fromComposer) setQuestion("");
    setTurns([...turns, { question: message }]);

    try {
      const answer = await authenticatedRequest<AssistantReply>("/api/health-assistant", {
        method: "POST",
        body: JSON.stringify({ ...payload, demoConfirmed: confirmed }),
      });
      setTurns([...turns, { question: message, answer }]);
    } catch (failure) {
      setTurns(turns);
      if (fromComposer) setQuestion(message);
      setError(failure instanceof Error ? failure.message : "Could not send your message.");
    } finally {
      setSending(false);
    }
  }

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = question.trim();
    if (message.length < 3) return;

    if (latestTurn?.answer?.kind === "follow-up") {
      void submit(message, { step: "duration", messages: [latestTurn.question, message] }, true);
      return;
    }

    const mode = readMode(message);
    if (mode && latestTurn?.answer?.kind === "match") {
      void submit(message, { step: "mode", department: latestTurn.answer.department, mode }, true);
      return;
    }
    void submit(message, { step: "start", messages: [message] }, true);
  }

  return (
    <>
      <div ref={conversation} role="log" aria-label="Assistant conversation" className="mt-6 max-h-[32rem] space-y-4 overflow-y-auto p-1">
        {turns.map((turn, index) => (
          <article key={index} className="space-y-2">
            <div className="ml-auto w-fit max-w-full whitespace-pre-wrap break-words rounded-xl border border-brand-border bg-white p-4 text-sm sm:max-w-[85%]">
              <span className="mb-1 block font-semibold">You</span>
              {turn.question}
            </div>
            {turn.answer && (
              <Reply
                answer={turn.answer}
                showChoices={index === turns.length - 1}
                disabled={sending || !confirmed}
                onDuration={(duration) => {
                  void submit(duration, { step: "duration", messages: [turn.question, duration] });
                }}
                onMode={(mode) => {
                  if (turn.answer?.kind !== "match") return;
                  const label = mode === "Online" ? "Online consultation" : "In-clinic consultation";
                  void submit(label, { step: "mode", department: turn.answer.department, mode });
                }}
              />
            )}
          </article>
        ))}
        {sending && <p role="status" className="text-sm text-brand-muted">Preparing a reply…</p>}
      </div>

      <form onSubmit={send} className="mt-4 space-y-4">
        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            required
            checked={confirmed}
            onChange={(event) => setConfirmed(event.target.checked)}
            disabled={sending}
            className="mt-0.5 size-4 accent-brand-primary"
          />
          I am 18 or older and will use fictional examples only.
        </label>

        <div>
          <label htmlFor="assistant-message" className="text-sm font-semibold">
            {waitingForDuration ? "How long has it been?" : "Your message"}
          </label>
          <textarea
            id="assistant-message"
            rows={3}
            minLength={3}
            maxLength={maxMessageLength}
            required
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            disabled={sending}
            placeholder={waitingForDuration ? "Example: About two weeks" : "Try “I have knee pain” or “What is a sprain?”"}
            className="mt-1.5 w-full resize-y rounded-xl border border-brand-border bg-white px-3 py-2.5 text-sm focus:outline-2 focus:outline-brand-primary"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={sending || !confirmed || question.trim().length < 3} className={buttonClass}>
            {sending ? "Sending…" : "Send message"}
          </button>
          {turns.length > 0 && (
            <button
              type="button"
              disabled={sending}
              onClick={() => { setTurns([]); setQuestion(""); setError(""); }}
              className="min-h-11 rounded-lg border border-brand-border px-4 text-sm font-semibold text-brand-primary hover:bg-brand-accent disabled:opacity-60"
            >
              Clear chat
            </button>
          )}
        </div>
        {error && <p role="alert" className="rounded-lg bg-brand-accent p-3 text-sm">{error}</p>}
      </form>
    </>
  );
}

export default function HealthAssistantPage() {
  const { data, isPending, error } = authClient.useSession();

  return (
    <section aria-labelledby="assistant-heading" className="mx-auto max-w-3xl rounded-3xl border border-brand-border bg-white p-6 sm:p-8">
      <h1 id="assistant-heading" className="text-3xl font-extrabold sm:text-4xl">AI Health Assistant</h1>
      <p className="mt-2 text-brand-muted">
        Ask a basic health question or use a fictional example to find verified specialists.
      </p>
      <p className="mt-3 text-sm text-brand-muted">
        This demo provides general education and directory guidance. Sample messages used for department matching are sent to Google Gemini. Use fictional details and leave out real names, contact information, and medical records.
      </p>
      <p className="mt-4 rounded-xl border border-brand-border bg-brand-background p-3 text-sm">
        For a real emergency, call <a className={linkClass} href="tel:999">999 in Bangladesh</a> or your local emergency number.
      </p>
      {isPending ? (
        <p role="status" className="mt-5 text-brand-muted">Checking your account…</p>
      ) : error ? (
        <p role="alert" className="mt-5">Could not check your account. Refresh the page to try again.</p>
      ) : data?.user ? (
        <HealthAssistantChat key={data.user.id} />
      ) : (
        <p className="mt-5"><Link href="/login" className={linkClass}>Log in</Link> with a Patient account to try the assistant.</p>
      )}
    </section>
  );
}
