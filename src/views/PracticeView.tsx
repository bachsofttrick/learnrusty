import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  ExternalLink,
  Lightbulb,
  LoaderCircle,
  RotateCcw,
  Sparkles,
  Terminal,
} from "lucide-react";
import type { Challenge, Level } from "../../shared/types";
import { api } from "../api";

const filters: ("All levels" | Level)[] = [
  "All levels",
  "Beginner",
  "Intermediate",
  "Advanced",
];
export function PracticeView({
  challenges,
  onRefresh,
}: {
  challenges: Challenge[];
  onRefresh: () => void;
}) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All levels");
  const [selectedId, setSelectedId] = useState(challenges[0]?.id ?? "");
  const [answer, setAnswer] = useState("");
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<{
    correct: boolean;
    explanation: string;
    xpEarned: number;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const requestVersion = useRef(0);
  useEffect(
    () => () => {
      requestVersion.current += 1;
    },
    [],
  );
  const shown = useMemo(
    () =>
      challenges.filter((c) => filter === "All levels" || c.level === filter),
    [challenges, filter],
  );
  const selected = shown.find((c) => c.id === selectedId) ?? shown[0];
  const resetAttempt = () => {
    requestVersion.current += 1;
    setAnswer("");
    setHint(false);
    setResult(null);
    setError("");
    setBusy(false);
  };
  const choose = (id: string) => {
    resetAttempt();
    setSelectedId(id);
  };
  const changeFilter = (nextFilter: (typeof filters)[number]) => {
    resetAttempt();
    setFilter(nextFilter);
    setSelectedId(
      challenges.find(
        (challenge) =>
          nextFilter === "All levels" || challenge.level === nextFilter,
      )?.id ?? "",
    );
  };
  const submit = async () => {
    if (busy || !selected || !answer.trim()) return;
    const version = requestVersion.current;
    setBusy(true);
    setError("");
    try {
      const data = await api.checkChallenge(selected.id, answer);
      if (requestVersion.current !== version) return;
      setResult(data);
      if (data.correct) onRefresh();
    } catch (e) {
      if (requestVersion.current === version)
        setError(
          e instanceof Error ? e.message : "Could not check this answer.",
        );
    } finally {
      if (requestVersion.current === version) setBusy(false);
    }
  };
  return (
    <>
      <div className="page-intro">
        <div className="eyebrow">
          <span className="eyebrow-line" /> PRACTICE BY DOING
        </div>
        <h1>Give the ideas a try.</h1>
        <p>
          Short, focused fill-in-the-blank exercises help you remember what
          you’ve learned.
        </p>
      </div>
      <div className="practice-notice">
        <Terminal size={17} />
        <span>
          <strong>A focused practice space.</strong> These exercises check a
          missing token or expression. They don’t compile or run Rust code.
        </span>
        <a href="https://play.rust-lang.org/" target="_blank" rel="noreferrer">
          Open Rust Playground <ExternalLink size={13} />
        </a>
      </div>
      <div className="practice-toolbar">
        <div className="filter-pills">
          {filters.map((f) => (
            <button
              key={f}
              disabled={busy}
              className={filter === f ? "selected" : ""}
              aria-pressed={filter === f}
              onClick={() => changeFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <span className="challenge-count">
          {shown.length} {shown.length === 1 ? "challenge" : "challenges"}
        </span>
      </div>
      {shown.length === 0 ? (
        <div className="empty-state">
          <Code2 size={27} />
          <h2>No challenges at this level yet</h2>
          <p>Choose another filter and keep exploring.</p>
        </div>
      ) : (
        <div className="practice-layout">
          <aside className="challenge-list" aria-label="Challenges">
            {shown.map((challenge, i) => (
              <button
                disabled={busy}
                className={`challenge-list-item ${challenge.id === selected?.id ? "active" : ""}`}
                key={challenge.id}
                onClick={() => choose(challenge.id)}
              >
                <span className="challenge-number">
                  {challenge.completed ? (
                    <CheckCircle2 size={17} />
                  ) : (
                    String(i + 1).padStart(2, "0")
                  )}
                </span>
                <span>
                  <strong>{challenge.title}</strong>
                  <small>
                    {challenge.topic} · {challenge.level}
                  </small>
                </span>
                {challenge.completed && <span className="done-tag">Done</span>}
              </button>
            ))}
          </aside>
          {selected && (
            <section className="challenge-work">
              <div className="challenge-header">
                <div>
                  <div className="eyebrow">
                    {selected.topic.toUpperCase()} <span>·</span>{" "}
                    {selected.level.toUpperCase()}
                  </div>
                  <h2>{selected.title}</h2>
                </div>
                <span className="xp-chip">
                  <Sparkles size={14} /> {selected.xp} XP
                </span>
              </div>
              <p>{selected.description}</p>
              <p className="challenge-prompt">
                <strong>Fill in the blank with:</strong> {selected.prompt}
              </p>
              <div className="code-exercise">
                <div className="code-exercise-title">
                  <Code2 size={15} /> TRY IT YOURSELF{" "}
                  <span>FILL IN THE BLANK</span>
                </div>
                <pre>
                  <code>{selected.code.replace(/_{3,}/g, "▰ ▰ ▰")}</code>
                </pre>
              </div>
              <label className="answer-label" htmlFor="practice-answer">
                Your missing expression
              </label>
              <div className="answer-input-row">
                <input
                  id="practice-answer"
                  value={answer}
                  disabled={busy}
                  onChange={(e) => {
                    setAnswer(e.target.value);
                    setResult(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void submit();
                  }}
                  placeholder="Type the missing code…"
                  autoComplete="off"
                />
                <button
                  className="button button-rust"
                  disabled={busy || !answer.trim()}
                  onClick={() => void submit()}
                >
                  {busy ? (
                    <LoaderCircle size={16} className="spinner" />
                  ) : (
                    "Check answer"
                  )}
                  <ArrowRight size={15} />
                </button>
              </div>
              {error && (
                <p className="inline-error" role="alert">
                  {error}
                </p>
              )}
              {result && (
                <div
                  className={`challenge-result ${result.correct ? "correct" : "incorrect"}`}
                  role="status"
                >
                  <span>
                    {result.correct ? (
                      <CheckCircle2 size={19} />
                    ) : (
                      <RotateCcw size={18} />
                    )}
                  </span>
                  <div>
                    <strong>
                      {result.correct ? "That’s right!" : "Not quite yet"}
                    </strong>
                    <p>{result.explanation}</p>
                    {result.correct && (
                      <small>
                        {result.xpEarned
                          ? `+${result.xpEarned} XP earned`
                          : "You already earned XP for this one."}
                      </small>
                    )}
                  </div>
                </div>
              )}
              <div className="hint-row">
                <button
                  className="hint-button"
                  aria-expanded={hint}
                  onClick={() => setHint(!hint)}
                >
                  <Lightbulb size={16} /> {hint ? "Hide hint" : "Need a hint?"}
                </button>
                {hint && <p>{selected.hint}</p>}
              </div>
              <div className="challenge-bottom">
                <span>One blank, one idea. Take your time.</span>
                <span>Practice is deterministic, not a compiler.</span>
              </div>
            </section>
          )}
        </div>
      )}
    </>
  );
}
