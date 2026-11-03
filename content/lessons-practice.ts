import type { LessonSeed } from '../shared/types';

export const practiceLessons: LessonSeed[] = [
  {
    id: 'enums-and-match', moduleId: 'rust-in-practice', title: 'Enums and exhaustive matching', description: 'Represent alternatives with enums and let match require a deliberate branch for every case.', minutes: 13, order: 8, xp: 50,
    sections: [
      { title: 'An enum models alternatives', body: 'An enum declares a type whose value is one of several named variants. Variants can carry different data, so a single value can represent a structured alternative without unrelated flags.', code: 'enum Message {\n    Quit,\n    Move { x: i32, y: i32 },\n    Write(String),\n}' },
      { title: 'Match handles every variant', body: 'match compares a value against patterns and executes the matching arm. Rust checks that the arms cover all possible variants. A wildcard can handle remaining cases, but naming important variants makes behavior easier to audit.', code: 'fn describe(message: Message) -> String {\n    match message {\n        Message::Quit => String::from("quit"),\n        Message::Move { x, y } => format!("move to {x},{y}"),\n        Message::Write(text) => text,\n    }\n}' },
      { title: 'if let handles one case', body: 'When only one pattern matters, if let provides a concise alternative to a full match. Use an else branch when other cases need behavior; otherwise the intentionally ignored alternatives remain clear.', code: 'let config = Some(3);\nif let Some(level) = config {\n    println!("level {level}");\n}' },
    ], takeaway: 'Enums represent a closed set of alternatives, and exhaustive match makes each alternative explicit.', resourceUrl: 'https://doc.rust-lang.org/book/ch06-00-enums.html',
    quizzes: [
      { question: 'Why does match require coverage of every enum variant?', options: ['To make handling exhaustive', 'To infer mutability', 'To allocate variants'], correctIndex: 0, explanation: 'Exhaustiveness ensures each possible value has defined behavior.' },
      { question: 'Which construct is concise when handling one pattern?', options: ['if let', 'while let only', 'loop let'], correctIndex: 0, explanation: 'if let matches one pattern and can optionally include an else branch.' },
    ],
  },
  {
    id: 'option-and-result', moduleId: 'rust-in-practice', title: 'Option and Result', description: 'Represent absence and recoverable failure in types, then compose operations with match and the question-mark operator.', minutes: 15, order: 9, xp: 55,
    sections: [
      { title: 'Option makes absence explicit', body: 'Option<T> is either Some(T) or None. APIs use it when a value may be absent, such as looking up a map key. Callers must handle absence or transform it deliberately rather than receiving a hidden null.', code: 'fn find_score(name: &str) -> Option<u32> {\n    if name == "Ada" { Some(98) } else { None }\n}\nlet score = find_score("Ada").unwrap_or(0);' },
      { title: 'Result carries success or error', body: 'Result<T, E> is Ok(T) on success or Err(E) on failure. It preserves useful error information and allows callers to decide whether to recover, report, or propagate. Prefer returning Result over panicking for expected external failures.', code: 'use std::fs;\nfn read_notes() -> Result<String, std::io::Error> {\n    fs::read_to_string("notes.txt")\n}' },
      { title: 'Propagate with question mark', body: 'The ? operator returns an Err early from a function whose error type can represent the propagated error. On success it extracts the inner value and continues. It is shorthand for propagation, not a replacement for deciding how errors should reach a user.', code: 'fn word_count(path: &str) -> Result<usize, std::io::Error> {\n    let text = std::fs::read_to_string(path)?;\n    Ok(text.split_whitespace().count())\n}' },
    ], takeaway: 'Use Option for possible absence and Result for recoverable failure; ? propagates errors from compatible return types.', resourceUrl: 'https://doc.rust-lang.org/book/ch09-02-recoverable-errors-with-result.html',
    quizzes: [
      { question: 'Which type represents success or a recoverable error?', options: ['Result<T, E>', 'Option<T>', 'Vec<T>'], correctIndex: 0, explanation: 'Result contains either Ok(T) or Err(E).' },
      { question: 'What does ? do to an Err in a Result-returning function?', options: ['Returns the error early', 'Silently converts it to None', 'Retries the operation'], correctIndex: 0, explanation: '? propagates the error to the caller when compatible.' },
    ],
  },
  {
    id: 'collections-and-iterators', moduleId: 'rust-in-practice', title: 'Maps, sets, and iterators', description: 'Choose standard collections and transform sequences through lazy iterator adapters.', minutes: 15, order: 10, xp: 55,
    sections: [
      { title: 'Choose a collection by purpose', body: 'HashMap<K, V> associates keys with values, while HashSet<T> tracks unique members. A vector preserves order and allows duplicates. Standard collections own their stored values unless their element types are references.', code: 'use std::collections::HashMap;\nlet mut counts = HashMap::new();\ncounts.insert("pear", 2);\ncounts.entry("pear").and_modify(|n| *n += 1).or_insert(1);' },
      { title: 'Adapters describe transformations', body: 'Iterator adapters such as map and filter return new iterators and are lazy: they do not process values until a consuming operation runs. Closures express the transformation. collect materializes the resulting iterator into a target collection.', code: 'let doubled: Vec<i32> = [1, 2, 3]\n    .iter()\n    .map(|number| number * 2)\n    .collect();' },
      { title: 'Borrow or consume deliberately', body: 'iter borrows each item, iter_mut lends mutable access, and into_iter consumes the collection into owned items. Choose based on whether the collection must remain usable and whether items need to be changed or transferred.', code: 'let values = vec![2, 4, 6];\nlet sum: i32 = values.iter().sum();\nprintln!("sum={sum}, still {} items", values.len());' },
    ], takeaway: 'Choose collections for their data shape and choose iter, iter_mut, or into_iter according to ownership needs.', resourceUrl: 'https://doc.rust-lang.org/book/ch08-03-hash-maps.html',
    quizzes: [
      { question: 'When does a map adapter such as map usually execute its closure?', options: ['When a consuming iterator operation runs', 'Immediately on creation', 'Only during compilation'], correctIndex: 0, explanation: 'Iterator adapters are lazy until a consumer such as collect or sum runs.' },
      { question: 'Which method consumes a collection into owned iterator items?', options: ['into_iter()', 'iter()', 'as_ref()'], correctIndex: 0, explanation: 'into_iter takes ownership and yields owned items when the collection supports it.' },
    ],
  },
  {
    id: 'modules-and-tests', moduleId: 'rust-in-practice', title: 'Modules and tests', description: 'Organize a crate with visibility boundaries and write focused unit tests that protect behavior.', minutes: 15, order: 11, xp: 55,
    sections: [
      { title: 'Organize names into modules', body: 'Modules group related items and define privacy boundaries. Items are private by default; pub exposes selected items. A crate root can declare modules and use paths to refer to their contents.', code: 'mod geometry {\n    pub fn area(width: u32, height: u32) -> u32 { width * height }\n}\nfn main() { println!("{}", geometry::area(3, 4)); }' },
      { title: 'Keep unit tests close', body: 'A unit test is commonly placed in a cfg(test) module in the same source file. A child test module can access private items in its parent. The test attribute marks a function for cargo test.', code: '#[cfg(test)]\nmod tests {\n    use super::*;\n    #[test]\n    fn rectangle_area_multiplies_sides() {\n        assert_eq!(geometry::area(3, 4), 12);\n    }\n}' },
      { title: 'Assert behavior, not implementation', body: 'Tests should state observable expectations with assertions. assert_eq! reports both values when they differ. Run the suite with cargo test, and use descriptive test names so failures explain which behavior regressed.', code: '#[test]\nfn empty_input_has_zero_words() {\n    let count = "".split_whitespace().count();\n    assert_eq!(count, 0);\n}' },
    ], takeaway: 'Modules organize visibility, while focused unit tests encode expected behavior and run with cargo test.', resourceUrl: 'https://doc.rust-lang.org/book/ch07-00-managing-growing-projects-with-packages-crates-and-modules.html',
    quizzes: [
      { question: 'What is the default visibility of a module item?', options: ['Private', 'Public', 'Visible only to binaries'], correctIndex: 0, explanation: 'Rust items are private by default; pub makes selected items accessible.' },
      { question: 'Which command runs Rust tests in a Cargo package?', options: ['cargo test', 'cargo check-test', 'rustc --test-all'], correctIndex: 0, explanation: 'cargo test builds and runs the package test suite.' },
    ],
  },
];
