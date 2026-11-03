import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, FileText, Plus, Search, Trash2, X } from "lucide-react";
import type { LessonSummary, Note } from "../../shared/types";
import { api } from "../api";

type Draft = { title: string; body: string; lessonId: string | null };
const blank = (): Draft => ({ title: "", body: "", lessonId: null });
export function NotebookView({
  notes,
  lessons,
  onRefresh,
}: {
  notes: Note[];
  lessons: LessonSummary[];
  onRefresh: () => void;
}) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<number | "new" | null>(null);
  const [draft, setDraft] = useState<Draft>(blank());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const keepNoteRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (confirmDelete !== null && dialog && !dialog.open) {
      dialog.showModal();
      keepNoteRef.current?.focus();
    } else if (confirmDelete === null && dialog?.open) dialog.close();
  }, [confirmDelete]);
  useEffect(() => {
    const lessonId = sessionStorage.getItem("learnrusty-note-lesson");
    const title = sessionStorage.getItem("learnrusty-note-title");
    if (lessonId) {
      setDraft({ title: title ? `Notes on ${title}` : "", body: "", lessonId });
      setEditing("new");
      sessionStorage.removeItem("learnrusty-note-lesson");
      sessionStorage.removeItem("learnrusty-note-title");
    }
  }, []);
  const filtered = useMemo(
    () =>
      notes.filter((n) =>
        `${n.title} ${n.body}`.toLowerCase().includes(search.toLowerCase()),
      ),
    [notes, search],
  );
  const beginNew = () => {
    setError("");
    setSavedMessage("");
    setDraft(blank());
    setEditing("new");
  };
  const beginEdit = (note: Note) => {
    setError("");
    setSavedMessage("");
    setDraft({ title: note.title, body: note.body, lessonId: note.lessonId });
    setEditing(note.id);
  };
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!draft.title.trim() || !draft.body.trim()) {
      setError("Add a title and a note before saving.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      if (editing === "new") await api.createNote(draft);
      else if (typeof editing === "number")
        await api.updateNote(editing, draft);
      setEditing(null);
      setSavedMessage("Note saved.");
      onRefresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save this note.",
      );
    } finally {
      setBusy(false);
    }
  };
  const remove = async (id: number) => {
    setBusy(true);
    setError("");
    try {
      await api.deleteNote(id);
      setConfirmDelete(null);
      setEditing(null);
      setSavedMessage("Note deleted.");
      onRefresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete note.");
    } finally {
      setBusy(false);
    }
  };
  const lessonTitle = (id: string | null) =>
    id
      ? (lessons.find((lesson) => lesson.id === id)?.title ?? "Linked lesson")
      : null;
  return (
    <>
      <div className="page-intro intro-with-action">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" /> YOUR PERSONAL NOTEBOOK
          </div>
          <h1>Keep what matters.</h1>
          <p>Save the little things you want to remember as you learn.</p>
        </div>
        <button
          className="button button-rust"
          disabled={busy}
          onClick={beginNew}
        >
          <Plus size={16} /> New note
        </button>
      </div>
      <div className="notes-toolbar">
        <label className="path-search">
          <Search size={16} />
          <input
            aria-label="Search notes"
            placeholder="Search your notes"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <span>
          {notes.length} {notes.length === 1 ? "note" : "notes"}
        </span>
      </div>
      {savedMessage && (
        <p className="note-saved" role="status">
          {savedMessage}
        </p>
      )}
      {error && (
        <p className="inline-error" role="alert">
          {error}
        </p>
      )}
      {editing !== null && (
        <form className="note-editor" onSubmit={(e) => void save(e)}>
          <div className="editor-heading">
            <div>
              <div className="eyebrow">
                {editing === "new" ? "A FRESH THOUGHT" : "EDIT NOTE"}
              </div>
              <h2>{editing === "new" ? "Write a note" : "Update your note"}</h2>
            </div>
            <button
              type="button"
              className="icon-button"
              aria-label="Close editor"
              disabled={busy}
              onClick={() => setEditing(null)}
            >
              <X size={18} />
            </button>
          </div>
          <label className="form-field">
            Title
            <input
              required
              disabled={busy}
              maxLength={120}
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="A useful idea to remember"
            />
          </label>
          <label className="form-field">
            Your note
            <textarea
              required
              disabled={busy}
              maxLength={10000}
              rows={6}
              value={draft.body}
              onChange={(e) => setDraft({ ...draft, body: e.target.value })}
              placeholder="Write in your own words…"
            />
          </label>
          <label className="form-field">
            Related lesson{" "}
            <select
              value={draft.lessonId ?? ""}
              disabled={busy}
              onChange={(e) =>
                setDraft({ ...draft, lessonId: e.target.value || null })
              }
            >
              <option value="">None</option>
              {lessons.map((lesson) => (
                <option key={lesson.id} value={lesson.id}>
                  {lesson.title}
                </option>
              ))}
            </select>
          </label>
          <div className="editor-actions">
            <button
              type="button"
              className="button button-outline"
              disabled={busy}
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>
            <button className="button button-rust" disabled={busy}>
              {busy ? "Saving…" : "Save note"}
            </button>
          </div>
        </form>
      )}
      {filtered.length ? (
        <div className="notes-grid">
          {filtered.map((note) => (
            <article className="note-card" key={note.id}>
              <button
                className="note-card-open"
                disabled={busy}
                onClick={() => beginEdit(note)}
              >
                <span className="note-icon">
                  <FileText size={17} />
                </span>
                <h2>{note.title}</h2>
                <p>{note.body}</p>
              </button>
              <div className="note-card-foot">
                {lessonTitle(note.lessonId) && note.lessonId ? (
                  <a
                    href={`#/lesson/${encodeURIComponent(note.lessonId)}`}
                    aria-label={`Open lesson: ${lessonTitle(note.lessonId)}`}
                    aria-disabled={busy}
                    onClick={(event) => {
                      if (busy) event.preventDefault();
                    }}
                  >
                    {lessonTitle(note.lessonId)} <ArrowUpRight size={12} />
                  </a>
                ) : (
                  <span>Personal note</span>
                )}
                <time dateTime={note.updatedAt}>
                  {new Date(note.updatedAt).toLocaleDateString()}
                </time>
              </div>
              <button
                className="note-delete"
                aria-label={`Delete ${note.title}`}
                disabled={busy}
                onClick={() => {
                  setError("");
                  setConfirmDelete(note.id);
                }}
              >
                <Trash2 size={15} />
              </button>
            </article>
          ))}
        </div>
      ) : (
        editing === null && (
          <div className="empty-state">
            <FileText size={27} />
            <h2>
              {search
                ? "No notes match your search"
                : "Your notebook is waiting"}
            </h2>
            <p>
              {search
                ? "Try another search term."
                : "Capture a useful example, a new idea, or a question to come back to."}
            </p>
            {!search && (
              <button
                className="button button-outline"
                disabled={busy}
                onClick={beginNew}
              >
                <Plus size={15} /> Write your first note
              </button>
            )}
          </div>
        )
      )}
      {confirmDelete !== null && (
        <dialog
          className="confirm-modal"
          ref={dialogRef}
          aria-labelledby="delete-title"
          onClose={() => setConfirmDelete(null)}
        >
          <div className="eyebrow">REMOVE NOTE</div>
          <h2 id="delete-title">Delete this note?</h2>
          <p>This note will be permanently removed from your notebook.</p>
          {error && (
            <p className="inline-error" role="alert">
              {error}
            </p>
          )}
          <div className="editor-actions">
            <button
              ref={keepNoteRef}
              className="button button-outline"
              disabled={busy}
              onClick={() => setConfirmDelete(null)}
            >
              Keep note
            </button>
            <button
              className="button button-danger"
              disabled={busy}
              onClick={() => void remove(confirmDelete)}
            >
              {busy ? "Deleting…" : "Delete note"}
            </button>
          </div>
        </dialog>
      )}
    </>
  );
}
