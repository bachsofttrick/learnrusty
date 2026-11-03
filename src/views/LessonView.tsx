import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileText,
  LoaderCircle,
  Sparkles,
} from "lucide-react";
import type { Lesson, LessonSummary, QuizResult } from "../../shared/types";
import { api } from "../api";

export function LessonView({
  lessonId,
  summary,
  nextLesson,
  onNext,
  onBack,
  onProgress,
  onTakeNote,
}: {
  lessonId: string;
  summary?: LessonSummary;
  nextLesson?: LessonSummary;
  onNext: (lesson: LessonSummary) => void;
  onBack: () => void;
  onProgress: () => void;
  onTakeNote: (id: string, title: string) => void;
}) {
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [bookmarking, setBookmarking] = useState(false);
  const mounted = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    mounted.current = true;
    setLoading(true);
    setError("");
    setLesson(null);
    setResult(null);
    setAnswers([]);
    api
      .lesson(lessonId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setLesson(data);
          setAnswers(data.quizzes.map(() => -1));
        }
      })
      .catch((e: unknown) => {
        if (!controller.signal.aborted)
          setError(
            e instanceof Error ? e.message : "Could not load this lesson.",
          );
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => {
      controller.abort();
      mounted.current = false;
    };
  }, [lessonId]);
  const check = async () => {
    if (
      checking ||
      !lesson ||
      answers.length !== lesson.quizzes.length ||
      !answers.every((answer) => Number.isInteger(answer) && answer >= 0)
    )
      return;
    setChecking(true);
    setError("");
    try {
      const data = await api.completeLesson(lesson.id, answers);
      if (!mounted.current) return;
      setResult(data);
      if (data.passed) onProgress();
    } catch (e) {
      if (mounted.current)
        setError(
          e instanceof Error ? e.message : "Could not check your answers.",
        );
    } finally {
      if (mounted.current) setChecking(false);
    }
  };
  const bookmark = async () => {
    if (!lesson) return;
    setBookmarking(true);
    setError("");
    try {
      const data = await api.bookmark(lesson.id, !lesson.bookmarked);
      if (!mounted.current) return;
      setLesson({ ...lesson, bookmarked: data.bookmarked });
      onProgress();
    } catch (e) {
      if (mounted.current)
        setError(e instanceof Error ? e.message : "Could not update bookmark.");
    } finally {
      if (mounted.current) setBookmarking(false);
    }
  };
  if (loading)
    return (
      <div className="page-loading">
        <LoaderCircle className="spinner" />
        Opening your lesson…
      </div>
    );
  if (!lesson)
    return (
      <div className="empty-state">
        <BookOpen size={28} />
        <h2>Lesson unavailable</h2>
        <p>{error || "This lesson could not be found."}</p>
        <button className="button button-outline" onClick={onBack}>
          <ArrowLeft size={15} /> Back to learning path
        </button>
      </div>
    );
  return (
    <article className="lesson-reader">
      <button className="back-link" onClick={onBack}>
        <ArrowLeft size={15} /> Learning path
      </button>
      <div className="lesson-topline">
        <span className="level-badge level-beginner">
          {summary?.minutes ?? lesson.minutes} MIN READ
        </span>
        <span>{lesson.xp} XP</span>
        <button
          className="bookmark-button"
          onClick={() => void bookmark()}
          disabled={bookmarking}
          aria-label={lesson.bookmarked ? "Remove bookmark" : "Bookmark lesson"}
        >
          {lesson.bookmarked ? (
            <BookmarkCheck size={18} />
          ) : (
            <Bookmark size={18} />
          )}
        </button>
        <button
          className="take-note"
          onClick={() => onTakeNote(lesson.id, lesson.title)}
        >
          <FileText size={15} /> Take a note
        </button>
      </div>
      <h1>{lesson.title}</h1>
      <p className="lesson-lede">{lesson.description}</p>
      <div className="lesson-prose">
        {lesson.sections.map((section, i) => (
          <section key={`${section.title}-${i}`}>
            <h2>{section.title}</h2>
            <p>{section.body}</p>
            {section.code && (
              <pre className="lesson-code">
                <code>{section.code}</code>
              </pre>
            )}
          </section>
        ))}
        <aside className="takeaway">
          <Sparkles size={18} />
          <div>
            <strong>Keep in mind</strong>
            <p>{lesson.takeaway}</p>
          </div>
        </aside>
      </div>
      <section className="quiz-panel">
        <div className="eyebrow">QUICK KNOWLEDGE CHECK</div>
        <h2>Make it stick.</h2>
        <p className="quiz-subtitle">
          Choose an answer for each question, then check your understanding.
        </p>
        {lesson.quizzes.map((quiz, qi) => (
          <fieldset className="quiz-question" key={qi} disabled={checking}>
            <legend>
              <span>{String(qi + 1).padStart(2, "0")}</span>
              {quiz.question}
            </legend>
            <div className="quiz-options">
              {quiz.options.map((option, oi) => {
                const feedback = result?.results[qi];
                const isCorrect = feedback?.correct && answers[qi] === oi;
                const isWrong =
                  feedback && !feedback.correct && answers[qi] === oi;
                return (
                  <label
                    key={oi}
                    className={`quiz-option ${answers[qi] === oi ? "chosen" : ""} ${isCorrect ? "answer-correct" : ""} ${isWrong ? "answer-wrong" : ""}`}
                  >
                    <input
                      type="radio"
                      name={`quiz-${qi}`}
                      value={oi}
                      checked={answers[qi] === oi}
                      onChange={() => {
                        setAnswers((prev) => {
                          const next = [...prev];
                          next[qi] = oi;
                          return next;
                        });
                        setResult(null);
                      }}
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
            {result?.results[qi] && (
              <p
                className={`answer-feedback ${result.results[qi].correct ? "correct" : "incorrect"}`}
                role="status"
              >
                {result.results[qi].explanation}
              </p>
            )}
          </fieldset>
        ))}
        {error && (
          <p className="inline-error" role="alert">
            {error}
          </p>
        )}
        {result?.passed && (
          <div className="quiz-success" role="status">
            <CheckCircle2 size={19} />
            <div>
              <strong>Nicely done!</strong>
              <span>
                {result.xpEarned
                  ? `You earned ${result.xpEarned} XP.`
                  : "Lesson complete. Your progress is saved."}
              </span>
            </div>
          </div>
        )}
        {result && !result.passed && (
          <p className="retry-note">
            Take another look at the answers above, then try again.
          </p>
        )}
        <div className="quiz-actions">
          <button
            className="button button-rust"
            disabled={
              checking ||
              answers.length !== lesson.quizzes.length ||
              !answers.every(
                (answer) => Number.isInteger(answer) && answer >= 0,
              ) ||
              result?.passed
            }
            onClick={() => void check()}
          >
            {checking ? (
              <LoaderCircle className="spinner" size={16} />
            ) : result?.passed ? (
              <CheckCircle2 size={16} />
            ) : null}
            {result?.passed
              ? "Lesson complete"
              : result
                ? "Try again"
                : "Check understanding"}
          </button>
          {result?.passed && nextLesson && (
            <button
              className="button button-outline"
              onClick={() => onNext(nextLesson)}
            >
              Next lesson <ArrowRight size={14} />
            </button>
          )}
          {result?.passed && !nextLesson && (
            <button className="button button-outline" onClick={onBack}>
              Back to learning path <ArrowRight size={14} />
            </button>
          )}
        </div>
      </section>
      <a
        className="lesson-resource"
        href={lesson.resourceUrl}
        target="_blank"
        rel="noreferrer"
      >
        <span className="resource-icon">
          <BookOpen size={19} />
        </span>
        <span>
          <small>GO A LITTLE FURTHER</small>
          <strong>Explore the Rust Book</strong>
        </span>
        <ExternalLink size={16} />
      </a>
    </article>
  );
}
