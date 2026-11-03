import { useMemo, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Clock3,
  Search,
} from "lucide-react";
import type { Curriculum, LessonSummary, Level } from "../../shared/types";
import { api } from "../api";

const levels: ("All levels" | Level)[] = [
  "All levels",
  "Beginner",
  "Intermediate",
  "Advanced",
];
export function PathView({
  curriculum,
  onOpenLesson,
  onRefresh,
}: {
  curriculum: Curriculum;
  onOpenLesson: (lesson: LessonSummary) => void;
  onRefresh: () => void;
}) {
  const [level, setLevel] = useState<(typeof levels)[number]>("All levels");
  const [search, setSearch] = useState("");
  const [bookmarksOnly, setBookmarksOnly] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const filtered = useMemo(
    () =>
      curriculum.modules
        .filter((m) => level === "All levels" || m.level === level)
        .map((module) => ({
          module,
          lessons: curriculum.lessons
            .filter((l) => l.moduleId === module.id)
            .filter(
              (l) =>
                (!bookmarksOnly || l.bookmarked) &&
                `${l.title} ${l.description}`
                  .toLowerCase()
                  .includes(search.toLowerCase()),
            ),
        }))
        .filter((group) => group.lessons.length),
    [curriculum, level, search, bookmarksOnly],
  );
  const toggle = async (lesson: LessonSummary) => {
    setBusy(lesson.id);
    setError("");
    try {
      await api.bookmark(lesson.id, !lesson.bookmarked);
      onRefresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update bookmark.");
    } finally {
      setBusy(null);
    }
  };
  return (
    <>
      <div className="page-intro">
        <div className="eyebrow">
          <span className="eyebrow-line" /> THE LEARNING PATH
        </div>
        <h1>Learn at your own pace.</h1>
        <p>
          A clear path through Rust, from your first variable to the ideas that
          make the language special.
        </p>
      </div>
      <div className="path-toolbar">
        <label className="path-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find a lesson or topic"
            aria-label="Search learning path"
          />
        </label>
        <div className="filter-pills" aria-label="Filter by level">
          {levels.map((item) => (
            <button
              key={item}
              className={level === item ? "selected" : ""}
              aria-pressed={level === item}
              onClick={() => setLevel(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <button
          className={`bookmark-filter ${bookmarksOnly ? "selected" : ""}`}
          aria-pressed={bookmarksOnly}
          onClick={() => setBookmarksOnly(!bookmarksOnly)}
        >
          <Bookmark size={15} /> Saved
        </button>
      </div>
      {error && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <BookOpen size={28} />
          <h2>{bookmarksOnly ? "No saved lessons yet" : "No lessons found"}</h2>
          <p>
            {bookmarksOnly
              ? "Save a lesson with the bookmark icon and it will appear here."
              : "Try a different search or level filter."}
          </p>
        </div>
      ) : (
        <div className="path-groups">
          {filtered.map(({ module, lessons }, index) => (
            <section key={module.id} className="path-module">
              <div className="path-module-heading">
                <span className={`path-index tone-${index % 6}`}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <div className="eyebrow">{module.level.toUpperCase()}</div>
                  <h2>{module.title}</h2>
                  <p>{module.description}</p>
                </div>
                <span className="path-count">{lessons.length} lessons</span>
              </div>
              <div className="lesson-list">
                {lessons.map((lesson) => (
                  <article className="lesson-row" key={lesson.id}>
                    <button
                      className="lesson-open"
                      onClick={() => onOpenLesson(lesson)}
                    >
                      <span
                        className={`lesson-status ${lesson.completed ? "done" : ""}`}
                      >
                        {lesson.completed ? (
                          <CheckCircle2 size={17} />
                        ) : (
                          <span />
                        )}
                      </span>
                      <span className="lesson-title">
                        <strong>{lesson.title}</strong>
                        <small>{lesson.description}</small>
                      </span>
                      <span className="lesson-duration">
                        <Clock3 size={14} /> {lesson.minutes} min
                      </span>
                      <span className="lesson-xp">{lesson.xp} XP</span>
                    </button>
                    <button
                      className="bookmark-button"
                      aria-label={`${lesson.bookmarked ? "Remove saved lesson" : "Save lesson"}: ${lesson.title}`}
                      disabled={busy === lesson.id}
                      onClick={() => void toggle(lesson)}
                    >
                      {lesson.bookmarked ? (
                        <BookmarkCheck size={17} />
                      ) : (
                        <Bookmark size={17} />
                      )}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
