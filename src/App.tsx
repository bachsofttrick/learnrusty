import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  ChevronRight,
  Code2,
  Compass,
  GraduationCap,
  Menu,
  NotebookPen,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import type {
  Challenge,
  Curriculum,
  Dashboard,
  LessonSummary,
  Note,
} from "../shared/types";
import { api } from "./api";
import { DashboardView } from "./views/DashboardView";
import { PathView } from "./views/PathView";
import { LessonView } from "./views/LessonView";
import { PracticeView } from "./views/PracticeView";
import { NotebookView } from "./views/NotebookView";
import { ResourcesView } from "./views/ResourcesView";

type Route =
  | { page: "dashboard" | "path" | "practice" | "notes" | "resources" }
  | { page: "lesson"; id: string };
const readRoute = (): Route => {
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if (parts[0] === "lesson" && parts[1])
    return { page: "lesson", id: decodeURIComponent(parts[1]) };
  if (["path", "practice", "notes", "resources"].includes(parts[0]))
    return { page: parts[0] as "path" | "practice" | "notes" | "resources" };
  return { page: "dashboard" };
};
const go = (route: Route) => {
  location.hash =
    route.page === "lesson"
      ? `/lesson/${encodeURIComponent(route.id)}`
      : `/${route.page}`;
};

const navigation = [
  { id: "dashboard", label: "Dashboard", icon: Compass },
  { id: "path", label: "Learning path", icon: GraduationCap },
  { id: "practice", label: "Practice", icon: Code2 },
  { id: "notes", label: "My notebook", icon: NotebookPen },
  { id: "resources", label: "Resources", icon: BookOpen },
] as const;

export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [curriculum, setCurriculum] = useState<Curriculum | null>(null);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const refresh = useCallback(async (signal?: AbortSignal) => {
    try {
      setError("");
      const [d, c, ch, n] = await Promise.all([
        api.dashboard(signal),
        api.curriculum(signal),
        api.challenges(signal),
        api.notes(signal),
      ]);
      if (signal?.aborted) return;
      setDashboard(d);
      setCurriculum(c);
      setChallenges(ch);
      setNotes(n);
    } catch (e) {
      if (!signal?.aborted)
        setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    return () => controller.abort();
  }, [refresh]);
  useEffect(() => {
    const handle = () => {
      setRoute(readRoute());
      setMobileOpen(false);
    };
    addEventListener("hashchange", handle);
    return () => removeEventListener("hashchange", handle);
  }, []);
  useEffect(() => {
    if (route.page === "lesson") window.scrollTo({ top: 0 });
  }, [route]);
  const searchResults = useMemo(() => {
    if (!query.trim() || !curriculum) return [];
    const q = query.toLowerCase();
    return curriculum.lessons
      .filter((lesson) =>
        `${lesson.title} ${lesson.description}`.toLowerCase().includes(q),
      )
      .slice(0, 6);
  }, [query, curriculum]);
  const openLesson = (lesson: LessonSummary) => {
    setQuery("");
    go({ page: "lesson", id: lesson.id });
  };
  const currentLesson =
    route.page === "lesson"
      ? curriculum?.lessons.find((lesson) => lesson.id === route.id)
      : undefined;
  const sync = () => refresh();

  return (
    <div className="app-shell">
      <button
        className="mobile-menu"
        aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={mobileOpen}
        aria-controls="primary-navigation"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X /> : <Menu />}
      </button>
      {mobileOpen && (
        <button
          className="scrim"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <a className="brand" href="#/dashboard" aria-label="learnrusty dashboard">
          <span className="brand-mark">
            <span />
          </span>
          <span>LearnRusty</span>
        </a>
        <div className="side-caption">YOUR SPACE</div>
        <nav
          id="primary-navigation"
          className="side-nav"
          aria-label="Main navigation"
        >
          {navigation.map(({ id, label, icon: Icon }) => (
            <a
              key={id}
              href={`#/${id}`}
              className={`nav-link ${route.page === id ? "active" : ""}`}
              aria-current={route.page === id ? "page" : undefined}
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {id === "practice" && <span className="nav-dot" />}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="workspace-card">
            <div className="workspace-icon">
              <Sparkles size={15} />
            </div>
            <div>
              <strong>Your workspace</strong>
              <span>Local learner</span>
            </div>
            <span className="online-dot" />
          </div>
          <div className="profile">
            <div className="avatar avatar-small">LL</div>
            <div>
              <strong>Local learner</strong>
              <span>Learning at your pace</span>
            </div>
          </div>
          <div className="side-footer">
            LearnRusty <span>·</span> v1.0
          </div>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="crumb">
            <span>Workspace</span>
            <ChevronRight size={14} />
            <strong>
              {route.page === "lesson"
                ? "Lesson"
                : (navigation.find((x) => x.id === route.page)?.label ??
                  "Dashboard")}
            </strong>
          </div>
          <div className="top-actions">
            <div className="search-wrap">
              <Search size={16} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchResults[0])
                    openLesson(searchResults[0]);
                  if (e.key === "Escape") setQuery("");
                }}
                placeholder="Search lessons..."
                aria-label="Search curriculum"
                aria-expanded={Boolean(query)}
                aria-controls={query ? "curriculum-search-results" : undefined}
                aria-autocomplete="list"
              />
              {query && (
                <button aria-label="Clear search" onClick={() => setQuery("")}>
                  <X size={14} />
                </button>
              )}
              {query && (
                <div
                  className="search-results"
                  id="curriculum-search-results"
                  role="region"
                  aria-label="Curriculum search results"
                >
                  {searchResults.length ? (
                    searchResults.map((lesson) => (
                      <button
                        key={lesson.id}
                        onClick={() => openLesson(lesson)}
                      >
                        <BookOpen size={15} />
                        <span>
                          <strong>{lesson.title}</strong>
                          <small>{lesson.description}</small>
                        </span>
                        <ChevronRight size={15} />
                      </button>
                    ))
                  ) : (
                    <p role="status">
                      {curriculum
                        ? "No lessons match that search."
                        : "Loading lessons…"}
                    </p>
                  )}
                </div>
              )}
            </div>
            <div className="avatar" aria-label="Local learner">
              LL
            </div>
          </div>
        </header>
        {error && (
          <div className="global-error" role="alert">
            <span>{error}</span>
            <button
              onClick={() => {
                setLoading(true);
                void refresh();
              }}
            >
              Retry
            </button>
          </div>
        )}
        {loading && !dashboard ? (
          <div className="page-loading" role="status">
            <span className="spinner" />
            Getting your learning space ready…
          </div>
        ) : (
          <div className="page-content">
            {route.page === "dashboard" && dashboard && curriculum && (
              <DashboardView
                dashboard={dashboard}
                curriculum={curriculum}
                onOpenLesson={openLesson}
                onNavigate={go}
                onGoalUpdated={sync}
              />
            )}
            {route.page === "path" && curriculum && (
              <PathView
                curriculum={curriculum}
                onOpenLesson={openLesson}
                onRefresh={sync}
              />
            )}
            {route.page === "lesson" && (
              <LessonView
                key={route.id}
                lessonId={route.id}
                summary={currentLesson}
                nextLesson={
                  curriculum?.lessons[
                    curriculum.lessons.findIndex(
                      (lesson) => lesson.id === route.id,
                    ) + 1
                  ]
                }
                onNext={(lesson) => go({ page: "lesson", id: lesson.id })}
                onBack={() => go({ page: "path" })}
                onProgress={sync}
                onTakeNote={(lessonId, title) => {
                  sessionStorage.setItem("learnrusty-note-lesson", lessonId);
                  sessionStorage.setItem("learnrusty-note-title", title);
                  go({ page: "notes" });
                }}
              />
            )}
            {route.page === "practice" && (
              <PracticeView challenges={challenges} onRefresh={sync} />
            )}
            {route.page === "notes" && (
              <NotebookView
                notes={notes}
                lessons={curriculum?.lessons ?? []}
                onRefresh={sync}
              />
            )}
            {route.page === "resources" && <ResourcesView />}
          </div>
        )}
      </main>
    </div>
  );
}
