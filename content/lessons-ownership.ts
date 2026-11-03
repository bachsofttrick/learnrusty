import type { LessonSeed } from '../shared/types';

export const ownershipLessons: LessonSeed[] = [
  {
    id: 'moves-and-copy', moduleId: 'ownership-borrowing', title: 'Moves, clones, and Copy', description: 'Follow ownership as values move, learn why small scalar values copy, and clone only when you need duplication.', minutes: 12, order: 4, xp: 45,
    sections: [
      { title: 'A move transfers ownership', body: 'A String owns a heap allocation. Assigning it to another binding moves ownership, so the former binding cannot be used afterward. This prevents two owners from freeing the same allocation.', code: 'let first = String::from("ferris");\nlet second = first;\nprintln!("{second}");' },
      { title: 'Copy types duplicate cheaply', body: 'Types such as integers and bool implement Copy, so assignment copies their bits and leaves the original usable. Copy is intended for values whose duplication is simple and inexpensive. A type cannot implement both Copy and Drop.', code: 'let original = 7_u32;\nlet duplicate = original;\nprintln!("{original} and {duplicate}");' },
      { title: 'Clone makes duplication explicit', body: 'Call clone when an owned value needs an independent duplicate. Cloning a String allocates and copies its contents, so it has a cost that Copy values do not. Ownership makes cleanup predictable when each value leaves scope.', code: 'let first = String::from("learn");\nlet second = first.clone();\nprintln!("{first} / {second}");' },
    ], takeaway: 'Assignment moves most owned values; Copy duplicates simple values, while clone explicitly duplicates owned data.', resourceUrl: 'https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html',
    quizzes: [
      { question: 'After `let b = a` for a String, what usually happens to a?', options: ['Its ownership moves to b', 'It is automatically cloned', 'It becomes a reference'], correctIndex: 0, explanation: 'String is not Copy, so assigning it transfers ownership.' },
      { question: 'Which operation explicitly duplicates a String?', options: ['clone()', 'copy()', 'move()'], correctIndex: 0, explanation: 'String::clone creates an independent owned copy of its contents.' },
    ],
  },
  {
    id: 'references-and-borrowing', moduleId: 'ownership-borrowing', title: 'References and borrowing', description: 'Borrow a value without taking ownership, and apply Rust’s rules for shared and exclusive access.', minutes: 13, order: 5, xp: 50,
    sections: [
      { title: 'Borrow for read-only work', body: 'A reference lets a function use a value without owning it. The ampersand creates a borrow, and the function parameter type makes the borrowing explicit. The owner can continue using its value after the call.', code: 'fn character_count(text: &String) -> usize {\n    text.len()\n}\nlet name = String::from("Rust");\nprintln!("{}", character_count(&name));' },
      { title: 'Use a mutable borrow to update', body: 'A mutable reference permits mutation through a borrow. The owner binding must be mutable, and the borrow uses &mut. Rust permits only one active mutable reference to a value at a time, preventing overlapping writes.', code: 'fn add_suffix(text: &mut String) {\n    text.push_str("!");\n}\nlet mut message = String::from("Hello");\nadd_suffix(&mut message);' },
      { title: 'Shared or exclusive, not both', body: 'At a given time, a value can have any number of immutable references or one mutable reference. These rules apply to overlapping lifetimes of references and prevent data races in safe code. Non-lexical lifetimes often end a borrow after its last use.', code: 'let mut word = String::from("calm");\nlet view = &word;\nprintln!("{view}");\nlet edit = &mut word;\nedit.push_str(" sea");' },
    ], takeaway: 'Borrow with & to read and &mut to modify; Rust prevents simultaneous conflicting borrows.', resourceUrl: 'https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html',
    quizzes: [
      { question: 'Which reference permits mutation through the borrow?', options: ['&mut T', '&T', 'T?'], correctIndex: 0, explanation: '&mut T is the exclusive mutable reference form.' },
      { question: 'What reference rule prevents conflicting access?', options: ['Many shared references or one mutable reference', 'Exactly one reference total', 'Mutable references can always coexist'], correctIndex: 0, explanation: 'Rust allows multiple immutable borrows or a single mutable borrow at once.' },
    ],
  },
  {
    id: 'slices-and-strings', moduleId: 'ownership-borrowing', title: 'Slices and UTF-8 strings', description: 'Borrow contiguous portions of data and distinguish byte indexes from user-perceived characters.', minutes: 14, order: 6, xp: 50,
    sections: [
      { title: 'A slice borrows a range', body: 'A slice is a view into a contiguous sequence without owning it. A string slice has type &str and can refer to a whole String or a portion of it. The range start is inclusive and the end is exclusive.', code: 'let phrase = String::from("hello rust");\nlet greeting: &str = &phrase[0..5];\nprintln!("{greeting}");' },
      { title: 'Return a slice, not a dangling reference', body: 'A function can return a borrowed view into its input when the lifetimes connect the result to data that remains alive. Returning a reference to a local String would be invalid because that String is dropped at function exit. Prefer &str for read-only text parameters.', code: 'fn first_word(text: &str) -> &str {\n    let end = text.find(\' \').unwrap_or(text.len());\n    &text[..end]\n}' },
      { title: 'UTF-8 boundaries matter', body: 'String stores UTF-8 bytes, so indexes are byte offsets rather than character positions. A byte range must start and end at valid UTF-8 boundaries or slicing panics. Use chars() to iterate Unicode scalar values when character-wise processing is intended.', code: 'let greeting = "hé";\nfor character in greeting.chars() {\n    println!("{character}");\n}' },
    ], takeaway: 'Use &str for borrowed text; treat String indexes as UTF-8 byte offsets and respect character boundaries.', resourceUrl: 'https://doc.rust-lang.org/book/ch04-03-slices.html',
    quizzes: [
      { question: 'What does a string slice borrow?', options: ['A range of UTF-8 data', 'A separately owned String', 'A vector of characters'], correctIndex: 0, explanation: '&str is a borrowed view over string data.' },
      { question: 'What do String range indexes count?', options: ['Bytes', 'Grapheme clusters', 'Words'], correctIndex: 0, explanation: 'String indexes are byte offsets and must land on UTF-8 boundaries.' },
    ],
  },
  {
    id: 'structs-and-methods', moduleId: 'ownership-borrowing', title: 'Structs and methods', description: 'Group related fields into a struct and place behavior alongside data with an impl block.', minutes: 13, order: 7, xp: 50,
    sections: [
      { title: 'Model a named record', body: 'A struct groups fields that describe one concept. Each field has a declared type, and construction names each field. Deriving Debug enables readable debug formatting with {:?}.', code: '#[derive(Debug)]\nstruct Point { x: f64, y: f64 }\nlet origin = Point { x: 0.0, y: 0.0 };\nprintln!("{origin:?}");' },
      { title: 'Define methods in impl', body: 'An impl block associates functions with a type. A method takes self, &self, or &mut self to express whether it consumes, reads, or mutates an instance. The dot syntax calls methods on values.', code: 'struct Rectangle { width: u32, height: u32 }\nimpl Rectangle {\n    fn area(&self) -> u32 { self.width * self.height }\n}\nlet room = Rectangle { width: 8, height: 5 };\nassert_eq!(room.area(), 40);' },
      { title: 'Choose receivers intentionally', body: 'Use &self when a method only inspects data, &mut self when it changes fields, and self when it consumes the instance. Associated functions without a self parameter are often constructors and are called with the type name.', code: 'struct Counter { value: u32 }\nimpl Counter {\n    fn new() -> Self { Self { value: 0 } }\n    fn increment(&mut self) { self.value += 1; }\n}' },
    ], takeaway: 'Structs define related data; methods express behavior with receivers that clearly show ownership and mutation.', resourceUrl: 'https://doc.rust-lang.org/book/ch05-00-structs.html',
    quizzes: [
      { question: 'Which method receiver allows a method to mutate fields?', options: ['&mut self', '&self', 'self: &str'], correctIndex: 0, explanation: '&mut self gives the method exclusive mutable access to the instance.' },
      { question: 'How is a method commonly invoked on an instance?', options: ['instance.method()', 'Type::instance()', 'method->instance'], correctIndex: 0, explanation: 'Rust method-call syntax uses a dot after the instance.' },
    ],
  },
];
