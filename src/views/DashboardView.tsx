import { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  Code2,
  Flame,
  GraduationCap,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import type {
  CourseModule,
  Curriculum,
  Dashboard,
  LessonSummary,
} from "../../shared/types";
import { api } from "../api";

const moduleIcons = [BookOpen, Code2, Sparkles, GraduationCap, Target, Trophy];
const formatDate = (date: string) =>
  new Date(`${date}T12:00:00`)
    .toLocaleDateString("en", { weekday: "short" })
    .slice(0, 2);

export function DashboardView({
  dashboard,
  curriculum,
  onOpenLesson,
  onNavigate,
  onGoalUpdated,
}: {
  dashboard: Dashboard;
  curriculum: Curriculum;
  onOpenLesson: (lesson: LessonSummary) => void;
  onNavigate: (route: {
    page: "path" | "practice" | "notes" | "resources" | "dashboard";
  }) => void;
  onGoalUpdated: () => void;
}) {
  const [goal, setGoal] = useState(dashboard.weeklyGoal);
  const [saving, setSaving] = useState(false);
  const [goalError, setGoalError] = useState("");
  const moduleCount = curriculum.modules.length;
  const modules = curriculum.modules.slice(0, 6);
  const lessonsFor = (mod: CourseModule) =>
    curriculum.lessons.filter((l) => l.moduleId === mod.id);
  const handleGoal = async (value: number) => {
    const bounded = Math.max(1, Math.min(21, value));
    setGoal(bounded);
    setSaving(true);
    setGoalError("");
    try {
      await api.weeklyGoal(bounded);
      onGoalUpdated();
    } catch (error) {
      setGoal(dashboard.weeklyGoal);
      setGoalError(
        error instanceof Error
          ? error.message
          : "Could not update your weekly goal.",
      );
    } finally {
      setSaving(false);
    }
  };
  const nextLesson = dashboard.nextLesson;
  const finishedPath =
    dashboard.totalLessons > 0 &&
    dashboard.completedLessons >= dashboard.totalLessons;
  const lastSevenDays = dashboard.activity.slice(-7);
  return (
    <>
      <div className="welcome-row">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> YOUR LEARNING JOURNEY
          </div>
          <h1>
            A little progress.
            <br />
            <em>A lot of possibility.</em>
          </h1>
          <p className="welcome-copy">
            Rust is a language worth getting to know. We’ll take it one clear,
            manageable step at a time.
          </p>
        </div>
        <div className="welcome-stamp">
          <span>LEARN</span>
          <strong>
            at your
            <br />
            own pace
          </strong>
          <div className="stamp-dots">✳</div>
        </div>
      </div>
      <section className="hero-card" aria-label="Continue learning">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="status-pip" />{" "}
            {finishedPath ? "A MOMENT TO CELEBRATE" : "YOUR NEXT STEP"}
          </div>
          <h2>
            {finishedPath
              ? "You made it all the way through."
              : nextLesson
                ? "Great things start with fn main()."
                : "Your Rust story starts here."}
          </h2>
          <p>
            {finishedPath
              ? "You completed every lesson in the learning path. Keep your momentum with a practice challenge or revisit a favorite idea."
              : nextLesson
                ? `Up next: ${nextLesson.title}. Small steps make strong foundations.`
                : "Pick a lesson and begin building a new skill, one idea at a time."}
          </p>
          <button
            className="button button-rust"
            onClick={() =>
              finishedPath
                ? onNavigate({ page: "practice" })
                : nextLesson
                  ? onOpenLesson(nextLesson)
                  : onNavigate({ page: "path" })
            }
          >
            {finishedPath
              ? "Try a practice challenge"
              : nextLesson
                ? dashboard.completedLessons
                  ? "Continue learning"
                  : "Start learning"
                : "Explore learning path"}
            <ArrowRight size={16} />
          </button>
        </div>
        <div className="terminal" aria-label="Example Rust code">
          <div className="terminal-head">
            <div className="terminal-lights">
              <i />
              <i />
              <i />
            </div>
            <span>hello_world.rs</span>
            <span className="terminal-lang">RUST</span>
          </div>
          <pre>
            <span className="code-muted">1</span>{" "}
            <span className="code-purple">fn</span>{" "}
            <span className="code-blue">main</span>() {"{"}
            {"\n"}
            <span className="code-muted">2</span>{" "}
            <span className="code-orange">println!</span>(
            <span className="code-green">"Hello, Rust!"</span>);{"\n"}
            <span className="code-muted">3</span> {"}"}
          </pre>
          <div className="terminal-output">
            <span>›</span> Hello, Rust! <Check size={13} />
          </div>
        </div>
        <div className="hero-orbit orbit-one" />
        <div className="hero-orbit orbit-two" />
      </section>
      <section className="stat-grid" aria-label="Your learning stats">
        <Stat
          icon={<GraduationCap />}
          label="LESSONS COMPLETED"
          value={`${dashboard.completedLessons} / ${dashboard.totalLessons}`}
          detail="Every step counts"
        />
        <Stat
          icon={<Sparkles />}
          label="TOTAL EXPERIENCE"
          value={`${dashboard.xp} XP`}
          detail="Earned as you learn"
        />
        <Stat
          icon={<Flame />}
          label="DAY STREAK"
          value={`${dashboard.streak} ${dashboard.streak === 1 ? "day" : "days"}`}
          detail="Keep your rhythm"
        />
        <Stat
          icon={<Code2 />}
          label="CHALLENGES SOLVED"
          value={`${dashboard.completedChallenges} / ${dashboard.totalChallenges}`}
          detail="Practice makes progress"
        />
      </section>
      <div className="section-heading">
        <div>
          <div className="eyebrow">YOUR LEARNING PATH</div>
          <h2>Choose your next chapter</h2>
          <p>
            {moduleCount} modules · {curriculum.lessons.length} lessons · all
            levels welcome
          </p>
        </div>
        <button
          className="text-link"
          onClick={() => onNavigate({ page: "path" })}
        >
          View full path <ArrowRight size={15} />
        </button>
      </div>
      <div className="module-grid">
        {modules.map((mod, index) => {
          const lessons = lessonsFor(mod);
          const complete = lessons.filter((lesson) => lesson.completed).length;
          const Icon = moduleIcons[index % moduleIcons.length];
          const firstToTake =
            lessons.find((lesson) => !lesson.completed) ?? lessons[0];
          return (
            <article className="module-card" key={mod.id}>
              <div className="module-card-top">
                <div className={`module-icon tone-${index % 6}`}>
                  <Icon size={19} strokeWidth={1.8} />
                </div>
                <span
                  className={`level-badge level-${mod.level.toLowerCase()}`}
                >
                  {mod.level}
                </span>
              </div>
              <h3>{mod.title}</h3>
              <p>{mod.description}</p>
              <div className="module-meta">
                <span>
                  <BookOpen size={14} /> {lessons.length} lessons
                </span>
                <span>
                  <Clock3 size={14} />{" "}
                  {lessons.reduce((sum, l) => sum + l.minutes, 0)} min
                </span>
              </div>
              <div className="progress-line">
                <span
                  style={{
                    width: `${lessons.length ? (complete / lessons.length) * 100 : 0}%`,
                  }}
                />
              </div>
              <div className="module-foot">
                <span>
                  {complete
                    ? `${complete} of ${lessons.length} complete`
                    : "Ready when you are"}
                </span>
                <button
                  aria-label={`Open ${mod.title}`}
                  onClick={() =>
                    firstToTake
                      ? onOpenLesson(firstToTake)
                      : onNavigate({ page: "path" })
                  }
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
      <div className="dashboard-lower">
        <section className="panel weekly-panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">A STEADY RHYTHM</div>
              <h3>Your weekly goal</h3>
            </div>
            <div className="goal-icon">
              <Target size={18} />
            </div>
          </div>
          <div className="goal-count">
            <strong>{dashboard.weeklyCompleted}</strong>
            <span> / {goal} lessons</span>
          </div>
          <div className="goal-track">
            <span
              style={{
                width: `${Math.min(100, (dashboard.weeklyCompleted / goal) * 100)}%`,
              }}
            />
          </div>
          <div className="goal-bottom">
            <span>
              {dashboard.weeklyCompleted >= goal
                ? "Goal reached. Well done!"
                : `${Math.max(0, goal - dashboard.weeklyCompleted)} to go this week`}
            </span>
            <label>
              Weekly target{" "}
              <select
                value={goal}
                disabled={saving}
                onChange={(e) => void handleGoal(Number(e.target.value))}
              >
                {Array.from({ length: 21 }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} lessons
                  </option>
                ))}
              </select>
            </label>
          </div>
          {goalError && (
            <p className="inline-error" role="alert">
              {goalError}
            </p>
          )}
          <div className="activity-label">LEARNING ACTIVITY · LAST 7 DAYS</div>
          <div
            className="activity-week"
            aria-label="Learning activity over the last seven days"
          >
            {lastSevenDays.map((day) => (
              <div
                className="activity-day"
                key={day.date}
                title={`${day.count} ${day.count === 1 ? "activity" : "activities"} on ${day.date}`}
              >
                <span
                  className={day.count ? "activity-active" : ""}
                  style={
                    {
                      "--activity": Math.min(1, day.count / 3),
                    } as React.CSSProperties
                  }
                >
                  {day.count ? <Check size={13} /> : ""}
                </span>
                <small>{formatDate(day.date)}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="panel next-panel">
          <div className="eyebrow">A GOOD PLACE TO BEGIN</div>
          <h3>{nextLesson?.title ?? "Start with the foundations"}</h3>
          <p>
            {nextLesson?.description ??
              "Get comfortable with Rust’s core ideas at your own pace. Your progress will be saved as you go."}
          </p>
          <button
            className="text-link"
            onClick={() =>
              nextLesson
                ? onOpenLesson(nextLesson)
                : onNavigate({ page: "path" })
            }
          >
            {nextLesson
              ? "Pick up where you left off"
              : "Browse the learning path"}{" "}
            <ArrowRight size={15} />
          </button>
          <div className="next-decoration">
            <span>fn</span>
            <span>{"{ }"}</span>
            <span>→</span>
          </div>
        </section>
      </div>
      <footer className="page-footer">
        Made for curious minds <span>·</span> One concept at a time
      </footer>
    </>
  );
}

function Stat({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        {icon}
        <span>{label}</span>
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}
