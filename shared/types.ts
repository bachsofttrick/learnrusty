export type Level = 'Beginner' | 'Intermediate' | 'Advanced';

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  level: Level;
  icon: string;
  color: string;
}

export interface LessonSummary {
  id: string;
  moduleId: string;
  title: string;
  description: string;
  minutes: number;
  order: number;
  xp: number;
  completed: boolean;
  bookmarked: boolean;
}

export interface LessonSection {
  title: string;
  body: string;
  code?: string;
}

export interface Quiz {
  question: string;
  options: string[];
}

export interface Lesson extends LessonSummary {
  sections: LessonSection[];
  takeaway: string;
  quizzes: Quiz[];
  resourceUrl: string;
}

export interface LessonSeed extends Omit<Lesson, 'completed' | 'bookmarked' | 'quizzes'> {
  quizzes: (Quiz & { correctIndex: number; explanation: string })[];
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  level: Level;
  topic: string;
  code: string;
  prompt: string;
  hint: string;
  xp: number;
  completed: boolean;
}

export interface ChallengeSeed extends Omit<Challenge, 'completed'> {
  acceptedAnswers: string[];
  explanation: string;
}

export interface Note {
  id: number;
  lessonId: string | null;
  title: string;
  body: string;
  updatedAt: string;
}

export interface Dashboard {
  completedLessons: number;
  totalLessons: number;
  completedChallenges: number;
  totalChallenges: number;
  xp: number;
  streak: number;
  weeklyGoal: number;
  weeklyCompleted: number;
  activity: { date: string; count: number }[];
  nextLesson: LessonSummary | null;
  recentLessons: LessonSummary[];
}

export interface Curriculum {
  modules: CourseModule[];
  lessons: LessonSummary[];
}

export interface QuizResult {
  passed: boolean;
  results: { correct: boolean; explanation: string }[];
  xpEarned: number;
}

export interface ChallengeResult {
  correct: boolean;
  explanation: string;
  xpEarned: number;
}
