import type {
  Challenge,
  ChallengeResult,
  Curriculum,
  Dashboard,
  Lesson,
  Note,
  QuizResult,
} from "../shared/types";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      message =
        ((await response.json()) as { error?: string }).error || message;
    } catch {
      /* Keep status fallback. */
    }
    throw new Error(message);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export const api = {
  dashboard: (signal?: AbortSignal) =>
    request<Dashboard>("/api/dashboard", { signal }),
  curriculum: (signal?: AbortSignal) =>
    request<Curriculum>("/api/curriculum", { signal }),
  lesson: (id: string, signal?: AbortSignal) =>
    request<Lesson>(`/api/lessons/${encodeURIComponent(id)}`, { signal }),
  completeLesson: (id: string, answers: number[]) =>
    request<QuizResult>(`/api/lessons/${encodeURIComponent(id)}/complete`, {
      method: "POST",
      body: JSON.stringify({ answers }),
    }),
  bookmark: (id: string, bookmarked: boolean) =>
    request<{ bookmarked: boolean }>(
      `/api/lessons/${encodeURIComponent(id)}/bookmark`,
      { method: "PUT", body: JSON.stringify({ bookmarked }) },
    ),
  challenges: (signal?: AbortSignal) =>
    request<Challenge[]>("/api/challenges", { signal }),
  checkChallenge: (id: string, answer: string) =>
    request<ChallengeResult>(
      `/api/challenges/${encodeURIComponent(id)}/check`,
      { method: "POST", body: JSON.stringify({ answer }) },
    ),
  notes: (signal?: AbortSignal) => request<Note[]>("/api/notes", { signal }),
  createNote: (note: {
    title: string;
    body: string;
    lessonId?: string | null;
  }) =>
    request<Note>("/api/notes", { method: "POST", body: JSON.stringify(note) }),
  updateNote: (
    id: number,
    note: { title: string; body: string; lessonId?: string | null },
  ) =>
    request<Note>(`/api/notes/${id}`, {
      method: "PUT",
      body: JSON.stringify(note),
    }),
  deleteNote: (id: number) =>
    request<void>(`/api/notes/${id}`, { method: "DELETE" }),
  weeklyGoal: (weeklyGoal: number) =>
    request<{ weeklyGoal: number }>("/api/settings", {
      method: "PUT",
      body: JSON.stringify({ weeklyGoal }),
    }),
};
