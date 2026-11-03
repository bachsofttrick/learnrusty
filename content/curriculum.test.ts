import { describe, expect, it } from 'vitest';
import { challenges, lessons, modules } from './curriculum';

const completedChallengeCode: Record<string, string> = {
  'challenge-cargo-print': 'fn main() {\n    println!("Hello, Rust!");\n}',
  'challenge-mutable-count': 'fn main() {\n    let mut count = 0;\n    count += 1;\n}',
  'challenge-function-return': 'fn product(a: i32, b: i32) -> i32 { a * b }\nfn main() { println!("{}", product(3, 4)); }',
  'challenge-option-default': 'let maybe_score: Option<u32> = None;\nlet score = maybe_score.unwrap_or(0);',
  'challenge-borrow-string': 'fn print_title(title: &String) { println!("{title}"); }\nfn main() {\n    let title = String::from("Rust");\n    print_title(&title);\n}',
  'challenge-match-option': 'fn main() {\n    let result = Some(42);\n    match result {\n        Some(value) => println!("{value}"),\n        None => println!("missing"),\n    }\n}',
  'challenge-result-propagate': 'fn read_text(path: &str) -> Result<String, std::io::Error> {\n    let contents = std::fs::read_to_string(path)?;\n    Ok(contents)\n}',
  'challenge-iterator-map': 'fn main() {\n    let values = vec![1, 2, 3];\n    let doubled: Vec<i32> = values.iter().copied().map(|number| number * 2).collect();\n    assert_eq!(doubled, vec![2, 4, 6]);\n}',
  'challenge-generic-bound': 'use std::fmt::Display;\nfn announce<T: Display>(item: T) { println!("{item}"); }',
  'challenge-arc-clone': 'fn main() {\n    let shared_data = std::sync::Arc::new(7);\n    let worker_data = std::sync::Arc::clone(&shared_data);\n    assert_eq!(*worker_data, 7);\n}',
  'challenge-async-await': 'async fn request() -> String { String::from("ready") }\nasync fn read_response() -> String {\n    let response = request().await;\n    response\n}',
  'challenge-unsafe-block': 'fn main() {\n    let number = 5;\n    let pointer = &raw const number;\n    let value = unsafe { *pointer };\n    assert_eq!(value, 5);\n}',
};

describe('curriculum integrity', () => {
  it('contains six modules and exactly four sequential lessons per module', () => {
    expect(modules).toHaveLength(6);
    expect(lessons).toHaveLength(24);
    expect(new Set(modules.map((module) => module.id)).size).toBe(modules.length);
    expect(new Set(lessons.map((lesson) => lesson.id)).size).toBe(lessons.length);
    expect(lessons.map((lesson) => lesson.order)).toEqual(Array.from({ length: 24 }, (_, index) => index));

    for (const module of modules) {
      const memberLessons = lessons.filter((lesson) => lesson.moduleId === module.id);
      expect(memberLessons, module.id).toHaveLength(4);
    }
    expect(lessons.every((lesson) => modules.some((module) => module.id === lesson.moduleId))).toBe(true);
  });

  it('gives every lesson substantive sections, valid knowledge checks, and official references', () => {
    for (const lesson of lessons) {
      expect(lesson.sections.length, lesson.id).toBeGreaterThanOrEqual(3);
      for (const section of lesson.sections) {
        expect(section.title.trim().length, `${lesson.id}: section title`).toBeGreaterThan(4);
        expect(section.body.trim().length, `${lesson.id}: section body`).toBeGreaterThan(80);
        expect(section.code?.trim().length ?? 0, `${lesson.id}: section example`).toBeGreaterThan(10);
      }
      expect(lesson.takeaway.trim().length, lesson.id).toBeGreaterThan(30);
      expect(lesson.quizzes, lesson.id).toHaveLength(2);
      for (const quiz of lesson.quizzes) {
        expect(quiz.options.length).toBeGreaterThanOrEqual(3);
        expect(Number.isInteger(quiz.correctIndex)).toBe(true);
        expect(quiz.correctIndex).toBeGreaterThanOrEqual(0);
        expect(quiz.correctIndex).toBeLessThan(quiz.options.length);
        expect(quiz.explanation.trim().length).toBeGreaterThan(25);
      }
      expect(lesson.resourceUrl).toMatch(/^https:\/\/doc\.rust-lang\.org\/book\//);
      expect(lesson.minutes).toBeGreaterThanOrEqual(8);
      expect(lesson.minutes).toBeLessThanOrEqual(20);
      expect(lesson.xp).toBeGreaterThanOrEqual(30);
      expect(lesson.xp).toBeLessThanOrEqual(70);
    }
  });

  it('distributes correct quiz answers across all three option positions', () => {
    const positionCounts = [0, 0, 0];
    for (const lesson of lessons) {
      for (const quiz of lesson.quizzes) positionCounts[quiz.correctIndex] += 1;
    }

    expect(positionCounts.every((count) => count > 0)).toBe(true);
    expect(Math.max(...positionCounts) / lessons.reduce((total, lesson) => total + lesson.quizzes.length, 0)).toBeLessThanOrEqual(0.6);
  });

  it('contains twelve deterministic fill-in challenges with explicit canonical answers', () => {
    expect(challenges).toHaveLength(12);
    expect(new Set(challenges.map((challenge) => challenge.id)).size).toBe(challenges.length);
    for (const challenge of challenges) {
      expect(challenge.code.match(/___/g) ?? [], challenge.id).toHaveLength(1);
      expect(challenge.prompt.toLowerCase(), challenge.id).toMatch(/enter/);
      expect(challenge.hint.trim().length, challenge.id).toBeGreaterThan(10);
      expect(challenge.acceptedAnswers.length, challenge.id).toBeGreaterThanOrEqual(1);
      expect(challenge.acceptedAnswers.every((answer) => answer.length > 0 && answer === answer.trim()), challenge.id).toBe(true);
      expect(challenge.explanation.trim().length, challenge.id).toBeGreaterThan(20);
      expect(completedChallengeCode[challenge.id], `${challenge.id}: expected reconstructed example`).toBeDefined();
      for (const answer of challenge.acceptedAnswers) {
        expect(challenge.code.replace('___', answer), `${challenge.id}: answer ${answer}`).toBe(completedChallengeCode[challenge.id]);
      }
    }
    expect(Object.keys(completedChallengeCode)).toHaveLength(challenges.length);
    expect(new Set(challenges.map((challenge) => challenge.level))).toEqual(new Set(['Beginner', 'Intermediate', 'Advanced']));
  });

  it('aligns tricky prompts and hints with the exact blank boundary', () => {
    const byId = Object.fromEntries(challenges.map((challenge) => [challenge.id, challenge]));
    expect(byId['challenge-cargo-print'].prompt).toContain('including its trailing !');
    expect(byId['challenge-cargo-print'].prompt).toContain('without adding parentheses');
    expect(byId['challenge-match-option'].prompt).toContain('only the Option variant name');
    expect(byId['challenge-match-option'].prompt).toContain('template already supplies parentheses');
    expect(byId['challenge-async-await'].prompt).toContain('without a leading dot');
    expect(byId['challenge-async-await'].code).toContain('request().___');
    expect(byId['challenge-generic-bound'].code).toContain('use std::fmt::Display;');
    expect(byId['challenge-generic-bound'].acceptedAnswers).toEqual(['Display']);
    expect(byId['challenge-result-propagate'].hint).toContain('single question-mark token');
  });
});
