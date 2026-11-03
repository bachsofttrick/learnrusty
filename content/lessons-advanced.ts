import type { LessonSeed } from '../shared/types';

export const advancedLessons: LessonSeed[] = [
  {
    id: 'trait-objects-and-dispatch', moduleId: 'advanced-rust', title: 'Trait objects and dispatch', description: 'Use trait objects for heterogeneous collections and understand object safety and dynamic dispatch.', minutes: 16, order: 20, xp: 65,
    sections: [
      { title: 'Store different implementors', body: 'A trait object pairs a data pointer with behavior metadata so code can call a trait method without knowing the concrete type at compile time. Box<dyn Trait> owns a value implementing the trait and enables a vector to hold different concrete types.', code: 'trait Draw { fn draw(&self) -> String; }\nstruct Dot;\nimpl Draw for Dot { fn draw(&self) -> String { String::from(".") } }\nlet shapes: Vec<Box<dyn Draw>> = vec![Box::new(Dot)];' },
      { title: 'Dynamic dispatch has trade-offs', body: 'Calls through dyn Trait use dynamic dispatch, usually through a vtable. This enables runtime choice among implementations but may add indirection and limit inlining. Generic trait bounds use static dispatch and are often a better fit when concrete types are known and performance matters.', code: 'fn render<T: Draw>(item: &T) {\n    println!("{}", item.draw());\n}\nfn render_dynamic(item: &dyn Draw) {\n    println!("{}", item.draw());\n}' },
      { title: 'Keep trait objects object-safe', body: 'A trait used as a trait object must meet dyn-compatibility rules. Methods that require a generic type parameter or return Self by value cannot generally be dispatched through a trait object. Separate such methods or constrain them with where Self: Sized when appropriate.', code: 'trait Describe {\n    fn description(&self) -> String;\n    fn duplicate(&self) -> Self where Self: Sized;\n}' },
    ], takeaway: 'Use dyn Trait for runtime-selected heterogeneous values and generic bounds for compile-time-selected implementations.', resourceUrl: 'https://doc.rust-lang.org/book/ch18-02-trait-objects.html',
    quizzes: [
      { question: 'Which type can hold different concrete implementors behind one interface?', options: ['Box<T: Draw>', 'Draw::Any', 'Box<dyn Draw>'], correctIndex: 2, explanation: 'A boxed trait object erases the concrete type while retaining the trait interface.' },
      { question: 'How does a call through dyn Trait commonly dispatch?', options: ['At runtime through a vtable', 'At macro expansion only', 'By copying the concrete type'], correctIndex: 0, explanation: 'Trait objects use dynamic dispatch to select an implementation at runtime.' },
    ],
  },
  {
    id: 'declarative-macros', moduleId: 'advanced-rust', title: 'Declarative macros', description: 'Recognize macro expansion as syntax generation and write a small pattern-based macro with repetition.', minutes: 16, order: 21, xp: 65,
    sections: [
      { title: 'Macros operate on syntax', body: 'A macro expands into Rust syntax before type checking. Unlike a function, a macro can accept a variable number of tokens and generate code at the call site. The familiar println! and vec! are macros.', code: 'macro_rules! hello {\n    () => { println!("hello") };\n}\nfn main() { hello!(); }' },
      { title: 'Match and repeat token patterns', body: 'macro_rules! matches input with patterns and expands the corresponding template. A metavariable captures syntax, while repetition markers such as $()* repeat captured items. Use separators and fragment specifiers to make accepted syntax clear.', code: 'macro_rules! sum {\n    ($($value:expr),* $(,)?) => { 0 $(+ $value)* };\n}\nlet total = sum!(2, 3, 4);' },
      { title: 'Keep macro interfaces small', body: 'Macros can make concise APIs but errors may point into generated code and expansions can be harder to follow. Prefer a function when normal function syntax and fixed arguments suffice. Test macro calls as users will write them, including boundary forms such as an empty list when supported.', code: '#[test]\nfn sum_macro_adds_values() {\n    assert_eq!(sum!(1, 2, 3), 6);\n}' },
    ], takeaway: 'Declarative macros transform token patterns into syntax; use them when functions cannot express the needed call-site flexibility.', resourceUrl: 'https://doc.rust-lang.org/book/ch20-05-macros.html',
    quizzes: [
      { question: 'When does a declarative macro expand?', options: ['Only after the program starts', 'When a thread reaches its call', 'Before the generated code is type checked'], correctIndex: 2, explanation: 'Macro expansion happens during compilation before type checking the expanded syntax.' },
      { question: 'When is a normal function usually preferable to a macro?', options: ['Whenever code has a loop', 'When a value is a String', 'When a fixed-argument call expresses the behavior'], correctIndex: 2, explanation: 'Functions are simpler to read and diagnose when macro flexibility is unnecessary.' },
    ],
  },
  {
    id: 'unsafe-contracts', moduleId: 'advanced-rust', title: 'Unsafe code and safety contracts', description: 'Know the limited powers unsafe enables, document invariants, and isolate unchecked operations behind safe APIs.', minutes: 18, order: 22, xp: 70,
    sections: [
      { title: 'Unsafe is a proof obligation', body: 'The unsafe keyword permits five operations the compiler cannot fully verify: dereferencing raw pointers, calling unsafe functions, accessing or modifying mutable statics, implementing unsafe traits, and accessing union fields. It does not disable the borrow checker or make incorrect code safe.', code: 'let value = 9;\nlet pointer = &raw const value;\n// Raw pointer creation is safe; dereferencing requires an unsafe block.\nlet observed = unsafe { *pointer };' },
      { title: 'Document caller obligations', body: 'An unsafe function has preconditions that callers must uphold. Document those requirements clearly, and use a SAFETY comment beside each unsafe operation to explain why its invariant holds. Keep unsafe blocks small so reviewers can focus on the proof.', code: '/// Returns the value at `pointer`.\n///\n/// # Safety\n/// `pointer` must be aligned, non-null, and point to a live initialized i32.\nunsafe fn read_value(pointer: *const i32) -> i32 {\n    unsafe { *pointer }\n}' },
      { title: 'Encapsulate unsafe behind safe behavior', body: 'A safe abstraction can contain unsafe implementation details when it proves invariants for every safe caller. Prefer established safe APIs such as slice::split_at_mut rather than recreating pointer logic. The official Rust Book emphasizes that unsafe blocks are explicit trust boundaries, not evidence of correctness by themselves.', code: 'fn split_at(values: &mut [i32], middle: usize) -> (&mut [i32], &mut [i32]) {\n    values.split_at_mut(middle)\n}' },
    ], takeaway: 'Unsafe grants narrow unchecked operations; document and prove invariants, minimize unsafe scope, and expose a safe abstraction.', resourceUrl: 'https://doc.rust-lang.org/book/ch20-01-unsafe-rust.html',
    quizzes: [
      { question: 'What does unsafe change?', options: ['It disables all compiler checks', 'It automatically validates raw pointers', 'It permits specific operations with unchecked safety requirements'], correctIndex: 2, explanation: 'Unsafe enables specific operations while other compiler checks remain active.' },
      { question: 'What belongs in a SAFETY comment?', options: ['A description of every Rust keyword', 'Why the unsafe operation meets its required invariants', 'The expected runtime speed'], correctIndex: 1, explanation: 'A SAFETY comment records the reasoning that upholds the operation contract.' },
    ],
  },
  {
    id: 'capstone-cli-design', moduleId: 'advanced-rust', title: 'Capstone: design a reliable CLI', description: 'Apply ownership, parsing, errors, modules, and tests to plan a small command-line application.', minutes: 18, order: 23, xp: 70,
    sections: [
      { title: 'Separate the command-line boundary', body: 'A CLI should parse arguments at the boundary, validate them, and pass typed data to ordinary application logic. Keep filesystem access explicit and return errors rather than hiding expected failures behind panic. A small configuration struct keeps related settings together.', code: '#[derive(Debug)]\nstruct Config { input: String, limit: usize }\nfn validate_limit(limit: usize) -> Result<usize, String> {\n    if limit > 0 { Ok(limit) } else { Err(String::from("limit must be positive")) }\n}' },
      { title: 'Keep core logic testable', body: 'Put transformation logic in a function that accepts data and returns a result, separate from argument parsing and printing. This makes unit tests fast and deterministic. Use integration tests to exercise the public binary behavior when the command-line contract matters.', code: `fn matching_lines<'a>(text: &'a str, query: &str) -> Vec<&'a str> {\n    text.lines().filter(|line| line.contains(query)).collect()\n}` },
      { title: 'Build confidence with Cargo', body: 'Use cargo fmt to format code, cargo clippy to identify common issues, cargo test to run checks, and cargo build --release for an optimized binary. Test success, invalid input, missing files, and empty results. A clear help message and meaningful exit status make a CLI usable.', code: 'cargo fmt\ncargo clippy --all-targets --all-features\ncargo test\ncargo build --release' },
    ], takeaway: 'Keep parsing and I/O at the CLI boundary, make core transformations testable, and use Cargo’s formatting, lint, test, and build checks.', resourceUrl: 'https://doc.rust-lang.org/book/ch12-00-an-io-project.html',
    quizzes: [
      { question: 'Where should argument parsing and terminal output generally live?', options: ['Inside every transformation helper', 'At the CLI boundary', 'In a global mutable static'], correctIndex: 1, explanation: 'Boundary code handles I/O while core functions remain independently testable.' },
      { question: 'Which command runs the package test suite?', options: ['cargo fmt', 'cargo build --release', 'cargo test'], correctIndex: 2, explanation: 'cargo test runs unit, integration, and documentation tests.' },
    ],
  },
];
