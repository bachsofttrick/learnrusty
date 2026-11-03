import type { LessonSeed } from '../shared/types';

export const abstractionLessons: LessonSeed[] = [
  {
    id: 'generics-and-traits', moduleId: 'abstractions', title: 'Generics and traits', description: 'Write reusable functions over types and define shared behavior through trait bounds.', minutes: 16, order: 12, xp: 60,
    sections: [
      { title: 'Parameterize a function', body: 'A generic type parameter allows one implementation to work with several concrete types. A function that returns one of its inputs can express this relationship with one type parameter used in both positions.', code: 'fn choose_first<T>(first: T, _second: T) -> T {\n    first\n}\nlet result = choose_first("red", "blue");' },
      { title: 'Traits describe shared behavior', body: 'A trait declares methods that implementing types provide. A trait bound such as T: Display states which behavior a generic function requires. The compiler checks that concrete types satisfy the bound at each call site.', code: 'use std::fmt::Display;\nfn announce<T: Display>(value: T) {\n    println!("Value: {value}");\n}' },
      { title: 'Choose static or dynamic dispatch', body: 'A generic bound usually uses monomorphization: the compiler generates specialized code for concrete types. An impl Trait argument is concise generic syntax. A dyn Trait reference enables dynamic dispatch when a collection needs values of different implementing types.', code: 'fn label(item: &impl std::fmt::Display) -> String {\n    format!("item={item}")\n}' },
    ], takeaway: 'Generics reuse implementations; trait bounds state required behavior, while dyn Trait supports runtime polymorphism.', resourceUrl: 'https://doc.rust-lang.org/book/ch10-00-generics.html',
    quizzes: [
      { question: 'What does a trait bound communicate?', options: ['Required behavior of a generic type', 'The memory size of a value', 'A function’s return lifetime'], correctIndex: 0, explanation: 'Trait bounds constrain generic types to implement required methods or behavior.' },
      { question: 'Which form uses runtime dynamic dispatch?', options: ['&dyn Display', 'T: Display', 'impl Display'], correctIndex: 0, explanation: 'A trait object such as &dyn Display dispatches through a runtime vtable.' },
    ],
  },
  {
    id: 'lifetime-relationships', moduleId: 'abstractions', title: 'Lifetime relationships', description: 'Read lifetime annotations as relationships between borrows and prevent returned references from outliving their data.', minutes: 16, order: 13, xp: 60,
    sections: [
      { title: 'Lifetimes describe valid borrows', body: 'Every reference has a lifetime, the region in which it is valid. The borrow checker often infers lifetimes, but annotations are needed when relationships cross function boundaries. An annotation describes a constraint; it does not extend a value’s lifetime.', code: `fn longest<'a>(left: &'a str, right: &'a str) -> &'a str {\n    if left.len() >= right.len() { left } else { right }\n}` },
      { title: 'Tie output to input', body: 'The shared a annotation states that the returned slice is valid for a lifetime no longer than the shorter input borrow. The function promises to return one of those borrowed inputs, rather than storage it owns. The caller still determines the actual borrow duration.', code: 'let first = String::from("small");\nlet second = String::from("longer");\nlet result = longest(&first, &second);\nprintln!("{result}");' },
      { title: 'Structs can store references', body: 'A struct holding a reference must declare a lifetime parameter so instances cannot outlive their referenced data. Owned data such as String avoids that borrowing relationship when ownership is the better design.', code: `struct Excerpt<'a> { text: &'a str }\nlet novel = String::from("Once upon a time.");\nlet excerpt = Excerpt { text: &novel };\nprintln!("{}", excerpt.text);` },
    ], takeaway: 'Lifetime annotations express how references relate; they constrain validity and never make borrowed data live longer.', resourceUrl: 'https://doc.rust-lang.org/book/ch10-03-lifetime-syntax.html',
    quizzes: [
      { question: 'What does a lifetime annotation express?', options: ['A relationship between reference validity regions', 'A runtime timer', 'A guarantee that data is static'], correctIndex: 0, explanation: 'Annotations describe relationships the borrow checker must verify.' },
      { question: 'Does writing a lifetime annotation extend the referenced value’s life?', options: ['No, it only states a constraint', 'Yes, it moves data to static storage', 'Yes, but only for strings'], correctIndex: 0, explanation: 'Lifetime syntax does not change storage duration or ownership.' },
    ],
  },
  {
    id: 'closures-and-iterator-adapters', moduleId: 'abstractions', title: 'Closures and iterator pipelines', description: 'Capture environment values deliberately and compose lazy transformations into readable data pipelines.', minutes: 15, order: 14, xp: 60,
    sections: [
      { title: 'Closures capture their environment', body: 'Closures use pipe-delimited parameters and can capture values from their surrounding scope. Rust infers closure parameter and return types from usage. Capture may borrow immutably, borrow mutably, or take ownership.', code: 'let threshold = 10;\nlet is_large = |value: &i32| *value > threshold;\nassert!(is_large(&12));' },
      { title: 'Capture ownership when needed', body: 'The move keyword makes a closure take ownership of captured values. This is useful when a closure must outlive the current scope, including when it is sent to another thread. Move changes capture ownership, not necessarily the closure’s ability to mutate.', code: 'let label = String::from("job");\nlet report = move || println!("running {label}");\nreport();' },
      { title: 'Build a pipeline with adapters', body: 'Iterator methods make transformations composable. filter keeps matching items, map transforms them, and sum consumes the iterator to produce a total. Since adapters are lazy, adding one does not traverse items until a consumer is called.', code: 'let total: i32 = [1, 2, 3, 4]\n    .iter()\n    .filter(|value| **value % 2 == 0)\n    .map(|value| value * 10)\n    .sum();' },
    ], takeaway: 'Closures make capture behavior explicit when needed, and iterator pipelines stay lazy until a consuming operation executes.', resourceUrl: 'https://doc.rust-lang.org/book/ch13-01-closures.html',
    quizzes: [
      { question: 'What does move specify on a closure?', options: ['Capture environment values by value', 'Execute the closure immediately', 'Make all captured types Copy'], correctIndex: 0, explanation: 'move forces captured values to be moved or copied into the closure.' },
      { question: 'When does a lazy iterator pipeline process its items?', options: ['When a consumer such as sum runs', 'When map is written', 'When the source array is declared'], correctIndex: 0, explanation: 'Adapters are lazy; a consumer drives iteration.' },
    ],
  },
  {
    id: 'error-design', moduleId: 'abstractions', title: 'Designing useful errors', description: 'Separate expected failures from bugs, preserve context, and choose error types that support callers.', minutes: 16, order: 15, xp: 60,
    sections: [
      { title: 'Model expected failure', body: 'Return Result when callers can encounter an expected failure and should decide how to respond. Use a meaningful error type rather than collapsing distinct causes into a boolean. The standard library provides error types for common operations.', code: 'fn parse_port(input: &str) -> Result<u16, std::num::ParseIntError> {\n    input.parse::<u16>()\n}' },
      { title: 'Add context at boundaries', body: 'An error often becomes useful when it explains the operation and input context. At an application boundary, map a lower-level error into a domain error or add context with an established error-handling crate. Keep the source error available when diagnosis matters.', code: 'fn load_config(path: &str) -> Result<String, String> {\n    std::fs::read_to_string(path)\n        .map_err(|error| format!("could not read {path}: {error}"))\n}' },
      { title: 'Reserve panic for broken assumptions', body: 'A panic is suitable for a violated invariant or a condition the program cannot reasonably recover from. Invalid user input, missing files, and network errors are usually expected possibilities and should normally flow through Result. Handle errors where enough context exists to choose a response.', code: 'fn main() {\n    match parse_port("8080") {\n        Ok(port) => println!("listening on {port}"),\n        Err(error) => eprintln!("invalid port: {error}"),\n    }\n}' },
    ], takeaway: 'Return structured errors for expected failures, add useful context, and reserve panic for violated invariants.', resourceUrl: 'https://doc.rust-lang.org/book/ch09-00-error-handling.html',
    quizzes: [
      { question: 'Which return type naturally communicates either a value or failure?', options: ['Result<T, E>', 'bool', 'String'], correctIndex: 0, explanation: 'Result preserves success data and an error value for the caller.' },
      { question: 'Which case is generally a better fit for Result than panic?', options: ['A user provides an invalid port', 'An internal invariant is impossible', 'A programmer asserts a proven condition'], correctIndex: 0, explanation: 'Invalid external input is expected and should be reported or handled.' },
    ],
  },
];
