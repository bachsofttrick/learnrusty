import type { CourseModule, LessonSeed } from '../shared/types';
import { advancedLessons } from './lessons-advanced';
import { abstractionLessons } from './lessons-abstractions';
import { basicsLessons } from './lessons-basics';
import { ownershipLessons } from './lessons-ownership';
import { practiceLessons } from './lessons-practice';
import { systemsLessons } from './lessons-systems';
import { challenges } from './challenges';

export const modules: CourseModule[] = [
  { id: 'getting-started', title: 'Getting started', description: 'Build a foundation in Cargo, Rust syntax, types, and basic collections.', level: 'Beginner', icon: 'Rocket', color: '#c75a32' },
  { id: 'ownership-borrowing', title: 'Ownership and borrowing', description: 'Learn how Rust tracks values, references, text, and structured data.', level: 'Beginner', icon: 'KeyRound', color: '#357a72' },
  { id: 'rust-in-practice', title: 'Rust in practice', description: 'Use enums, error types, collections, modules, and tests in real programs.', level: 'Intermediate', icon: 'Wrench', color: '#526c9b' },
  { id: 'abstractions', title: 'Abstractions', description: 'Build reusable APIs with generics, traits, lifetimes, closures, and errors.', level: 'Intermediate', icon: 'Layers', color: '#8a5f93' },
  { id: 'systems-rust', title: 'Systems Rust', description: 'Apply smart pointers, threads, message passing, and asynchronous fundamentals.', level: 'Advanced', icon: 'Cpu', color: '#9a6e32' },
  { id: 'advanced-rust', title: 'Advanced Rust', description: 'Explore trait objects, declarative macros, unsafe contracts, and a tested CLI.', level: 'Advanced', icon: 'Waypoints', color: '#4c6575' },
];

export const lessons: LessonSeed[] = [
  ...basicsLessons,
  ...ownershipLessons,
  ...practiceLessons,
  ...abstractionLessons,
  ...systemsLessons,
  ...advancedLessons,
];

export { challenges };
