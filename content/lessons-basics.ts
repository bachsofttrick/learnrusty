import type { LessonSeed } from '../shared/types';

export const basicsLessons: LessonSeed[] = [
  {
    id: 'cargo-hello-world', moduleId: 'getting-started', title: 'Your first Rust program', description: 'Install the toolchain, create a Cargo project, and trace how Rust builds and runs a tiny program.', minutes: 10, order: 0, xp: 35,
    sections: [
      { title: 'Install the toolchain', body: 'Install Rust with rustup, the official toolchain installer. It provides rustc, the compiler, and Cargo, the build tool and package manager. Check the installation with rustc --version and cargo --version. Rust editions let projects opt into language conventions while using the same compiler.', code: 'rustc --version\ncargo --version' },
      { title: 'Create a Cargo package', body: 'Cargo gives a project a predictable layout and records package metadata in Cargo.toml. Create and enter a binary package, then run its starter program. Cargo compiles source under src/ and places development artifacts under target/.', code: 'cargo new hello_rust\ncd hello_rust\ncargo run' },
      { title: 'Read the entry point', body: 'A binary starts at main. The println! form is a macro, marked by !, that formats text and writes a newline. Cargo run compiles when needed and then launches the resulting executable; cargo check validates types without producing a runnable binary.', code: 'fn main() {\n    let language = "Rust";\n    println!("Hello, {language}!");\n}' },
    ],
    takeaway: 'Cargo manages a Rust package, rustc compiles it, and main is the entry point of a binary.', resourceUrl: 'https://doc.rust-lang.org/book/ch01-00-getting-started.html',
    quizzes: [
      { question: 'Which command creates a new binary package with Cargo?', options: ['cargo new hello_rust', 'rustc new hello_rust', 'cargo install hello_rust'], correctIndex: 0, explanation: 'cargo new scaffolds a package; cargo install installs an existing executable package.' },
      { question: 'What does the exclamation mark signal in println!?', options: ['A macro invocation', 'An unsafe function call', 'A crate dependency'], correctIndex: 0, explanation: 'The ! syntax identifies a macro invocation; println! formats and prints a line.' },
    ],
  },
  {
    id: 'variables-and-types', moduleId: 'getting-started', title: 'Variables, mutability, and types', description: 'Use immutable bindings by default, opt into mutation, and understand common inferred types.', minutes: 11, order: 1, xp: 40,
    sections: [
      { title: 'Bindings are immutable by default', body: 'A let binding cannot be reassigned unless it is declared mut. This default makes changes visible during code review and lets the compiler reject accidental reassignment. Mutability belongs to the binding, not to the value’s type.', code: 'let visits = 3;\nlet mut attempts = 0;\nattempts += 1;\nprintln!("{visits} visits, {attempts} attempt");' },
      { title: 'Inference and annotations', body: 'Rust infers a type from how a value is used, so an integer literal often needs no annotation. Add a type when several interpretations are possible or when the type communicates intent. Integer types such as u32 have fixed widths; usize is commonly used for collection indexes.', code: 'let count: u32 = 12;\nlet ratio = 0.75_f64;\nlet label: &str = "ready";' },
      { title: 'Shadowing transforms a value', body: 'A new let can reuse a name and create a new binding. Shadowing is useful when a value moves through stages, including a change of type. It differs from mutating one binding: each let introduces a distinct binding.', code: 'let input = " 42 ";\nlet input: i32 = input.trim().parse().expect("whole number");\nprintln!("parsed: {input}");' },
    ],
    takeaway: 'Prefer immutable let bindings, use mut when reassignment is needed, and annotate types when inference is unclear.', resourceUrl: 'https://doc.rust-lang.org/book/ch03-01-variables-and-mutability.html',
    quizzes: [
      { question: 'What is required before reassigning a let binding?', options: ['Declare it with mut', 'Wrap it in Some', 'Add pub'], correctIndex: 0, explanation: 'Bindings are immutable unless mut is included in the declaration.' },
      { question: 'What happens when let shadows an existing name?', options: ['A new binding is introduced', 'The original binding becomes mutable', 'The compiler merges their types'], correctIndex: 0, explanation: 'Shadowing creates a new binding, and its type may differ from the earlier binding.' },
    ],
  },
  {
    id: 'functions-and-control-flow', moduleId: 'getting-started', title: 'Functions and control flow', description: 'Define functions, pass typed arguments, and choose expressions or loops to control execution.', minutes: 12, order: 2, xp: 45,
    sections: [
      { title: 'Functions name reusable work', body: 'Rust function definitions begin with fn. Parameters always have declared types, which makes a function’s input contract explicit. Use snake_case for function names. A function can return a value with an arrow and a return type.', code: 'fn square(value: i32) -> i32 {\n    value * value\n}\n\nfn main() {\n    println!("{}", square(5));\n}' },
      { title: 'Expressions produce values', body: 'An expression evaluates to a value. The final expression in a block becomes that block’s value when it has no trailing semicolon. Statements perform actions and usually end in semicolons. This distinction makes if usable as a value-producing expression.', code: 'fn larger(a: i32, b: i32) -> i32 {\n    if a > b { a } else { b }\n}' },
      { title: 'Choose a loop form', body: 'Use if for a branch, loop for repetition until break, while for a condition-controlled loop, and for to iterate over an iterator. A for loop avoids manual index bounds and expresses the intent to visit each item.', code: 'let mut total = 0;\nfor value in [2, 4, 6] {\n    total += value;\n}\nprintln!("{total}");' },
    ],
    takeaway: 'Typed function parameters clarify inputs; the final expression can return a value, and for loops iterate safely over items.', resourceUrl: 'https://doc.rust-lang.org/book/ch03-03-how-functions-work.html',
    quizzes: [
      { question: 'How does a function declare that it returns i32?', options: ['-> i32 after its parameters', ': i32 before fn', '=> i32 after its name'], correctIndex: 0, explanation: 'Rust return types follow the parameter list using an arrow.' },
      { question: 'Which loop is designed to iterate over an array’s items?', options: ['for', 'match', 'if'], correctIndex: 0, explanation: 'for consumes or borrows an iterator, commonly produced by an array or collection.' },
    ],
  },
  {
    id: 'collections-first-look', moduleId: 'getting-started', title: 'A first look at collections', description: 'Store a growable sequence in Vec and understand the difference between indexing and checked lookup.', minutes: 12, order: 3, xp: 45,
    sections: [
      { title: 'Create and update a vector', body: 'Vec<T> stores a growable sequence of values with one element type. vec! is a macro that creates a vector from listed values. push appends an item when the vector binding is mutable.', code: 'let mut scores = vec![8, 13];\nscores.push(21);\nprintln!("{} scores", scores.len());' },
      { title: 'Borrow an item by index', body: 'Index syntax returns a reference to an element and panics if the index is outside the vector. The borrow prevents incompatible mutation while the reference is in use. Use indexing when the valid index is guaranteed by the surrounding logic.', code: 'let first = &scores[0];\nprintln!("first score: {first}");' },
      { title: 'Handle a missing position', body: 'get returns Option<&T>: Some(reference) when an element exists and None otherwise. Matching the result makes the out-of-range case explicit and avoids an indexing panic. Option is covered in depth later.', code: 'match scores.get(8) {\n    Some(score) => println!("score: {score}"),\n    None => println!("no score at that position"),\n}' },
    ],
    takeaway: 'Use Vec for growable ordered data; prefer get when an index may be out of bounds.', resourceUrl: 'https://doc.rust-lang.org/book/ch08-01-vectors.html',
    quizzes: [
      { question: 'What does Vec::get return when the index is out of bounds?', options: ['None', 'A reference to zero', 'An empty vector'], correctIndex: 0, explanation: 'get represents absence as None inside an Option.' },
      { question: 'What is the usual effect of vector indexing with an invalid index?', options: ['The program panics', 'It silently returns None', 'It inserts a default element'], correctIndex: 0, explanation: 'Indexing performs a bounds check and panics when the position does not exist.' },
    ],
  },
];
