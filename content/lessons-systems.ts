import type { LessonSeed } from '../shared/types';

export const systemsLessons: LessonSeed[] = [
  {
    id: 'smart-pointers', moduleId: 'systems-rust', title: 'Box, Rc, and RefCell', description: 'Choose heap ownership and shared ownership tools, and understand the trade-offs of runtime borrowing.', minutes: 16, order: 16, xp: 65,
    sections: [
      { title: 'Box owns heap data', body: 'Box<T> stores a value on the heap while the Box itself is owned on the stack. It is useful for recursive types with unknown size at compile time and for explicitly placing data on the heap. Box provides single ownership, not shared ownership.', code: 'enum List {\n    Cons(i32, Box<List>),\n    Nil,\n}\nlet list = List::Cons(1, Box::new(List::Nil));' },
      { title: 'Rc shares ownership in one thread', body: 'Rc<T> keeps a reference count so multiple owners can share immutable data. Cloning an Rc creates another owner, not a deep clone of the inner value. Rc is not thread-safe and belongs in single-threaded scenarios.', code: 'use std::rc::Rc;\nlet book = Rc::new(String::from("Rust"));\nlet reader_a = Rc::clone(&book);\nlet reader_b = Rc::clone(&book);' },
      { title: 'RefCell checks borrowing at runtime', body: 'RefCell<T> enforces borrowing rules dynamically: many immutable borrows or one mutable borrow at a time. A violation panics at runtime rather than being rejected at compile time. Rc<RefCell<T>> combines shared ownership and interior mutability for appropriate single-threaded graphs.', code: 'use std::cell::RefCell;\nlet value = RefCell::new(4);\n*value.borrow_mut() += 1;\nassert_eq!(*value.borrow(), 5);' },
    ], takeaway: 'Box gives single heap ownership, Rc shares ownership on one thread, and RefCell moves borrow checking to runtime.', resourceUrl: 'https://doc.rust-lang.org/book/ch15-00-smart-pointers.html',
    quizzes: [
      { question: 'Which pointer shares ownership in a single-threaded program?', options: ['Rc<T>', 'Box<T>', 'Arc<T> only'], correctIndex: 0, explanation: 'Rc provides reference-counted shared ownership without thread safety.' },
      { question: 'When does RefCell detect conflicting borrows?', options: ['At runtime', 'At link time', 'Only during formatting'], correctIndex: 0, explanation: 'RefCell checks borrow rules dynamically and panics on violation.' },
    ],
  },
  {
    id: 'threads-and-shared-state', moduleId: 'systems-rust', title: 'Threads, Arc, and Mutex', description: 'Spawn operating-system threads and coordinate shared mutable state with synchronization primitives.', minutes: 17, order: 17, xp: 65,
    sections: [
      { title: 'Spawn and join a thread', body: 'thread::spawn starts a new operating-system thread and returns a JoinHandle. join waits for the spawned thread to finish and returns its result. A move closure can take ownership of values needed by the new thread.', code: 'use std::thread;\nlet worker = thread::spawn(|| 2 + 2);\nlet answer = worker.join().expect("worker panicked");\nassert_eq!(answer, 4);' },
      { title: 'Protect shared mutation', body: 'Mutex<T> provides mutually exclusive access to its protected value. lock returns a guard that unlocks when dropped. Arc<T> is an atomically reference-counted owner that allows ownership to be shared across threads when the contained type supports safe sharing.', code: 'use std::sync::{Arc, Mutex};\nlet count = Arc::new(Mutex::new(0));\nlet worker_count = Arc::clone(&count);\nlet worker = std::thread::spawn(move || *worker_count.lock().unwrap() += 1);\nworker.join().unwrap();' },
      { title: 'Handle lock and thread failures', body: 'Mutex::lock can fail if another thread panicked while holding the lock; its result carries a poison error and the guard. Thread join also returns a Result because a child thread may panic. Production code should choose an explicit recovery or reporting policy.', code: 'let worker = std::thread::spawn(|| "done");\nmatch worker.join() {\n    Ok(message) => println!("{message}"),\n    Err(_) => eprintln!("worker failed"),\n}' },
    ], takeaway: 'Join handles completion; Arc shares ownership between threads, and Mutex serializes access to mutable shared data.', resourceUrl: 'https://doc.rust-lang.org/book/ch16-00-concurrency.html',
    quizzes: [
      { question: 'What does Mutex::lock provide?', options: ['Exclusive access through a guard', 'A new operating-system process', 'An immutable snapshot'], correctIndex: 0, explanation: 'The lock guard holds exclusive access until it is dropped.' },
      { question: 'Why use Arc instead of Rc across threads?', options: ['Arc uses atomic reference counting', 'Arc always clones inner data', 'Rc is automatically synchronized'], correctIndex: 0, explanation: 'Arc is thread-safe reference counting; Rc is not Send or Sync.' },
    ],
  },
  {
    id: 'channels-and-send-sync', moduleId: 'systems-rust', title: 'Channels, Send, and Sync', description: 'Communicate by transferring messages and understand marker traits that govern safe cross-thread sharing.', minutes: 16, order: 18, xp: 65,
    sections: [
      { title: 'Send a value through a channel', body: 'A channel provides a sender and receiver for message passing. Sending transfers a value to the receiver, and Rust’s ownership rules prevent the sender from using a moved value afterward. The standard mpsc channel supports multiple producers and one receiver.', code: 'use std::sync::mpsc;\nlet (sender, receiver) = mpsc::channel();\nsender.send(String::from("ready")).unwrap();\nlet message = receiver.recv().unwrap();' },
      { title: 'Send means ownership can move', body: 'Send is a marker trait for types that can safely transfer ownership between threads. Most types composed of Send types are also Send. The compiler checks this bound when values move into spawned threads.', code: 'fn assert_send<T: Send>() {}\nassert_send::<String>();\nassert_send::<u32>();' },
      { title: 'Sync means shared references are safe', body: 'Sync marks types whose shared references can be safely used across threads. A type T is Sync when &T is Send. Arc<T> can be shared across threads only when T is thread-safe to share; wrapping data in Arc alone does not make unsynchronized mutation safe.', code: 'use std::sync::Arc;\nlet shared = Arc::new(vec![1, 2, 3]);\nlet reader = Arc::clone(&shared);\nlet worker = std::thread::spawn(move || reader.len());\nassert_eq!(worker.join().unwrap(), 3);' },
    ], takeaway: 'Channels transfer owned messages; Send permits cross-thread moves, while Sync permits safe cross-thread shared references.', resourceUrl: 'https://doc.rust-lang.org/book/ch16-04-extensible-concurrency-sync-and-send.html',
    quizzes: [
      { question: 'What does Send guarantee about a type?', options: ['Ownership can safely move between threads', 'Any number of mutable references are safe', 'The type is heap allocated'], correctIndex: 0, explanation: 'Send is the marker trait for safe ownership transfer across threads.' },
      { question: 'Does Arc by itself make unsynchronized mutation safe?', options: ['No, the inner type still needs safe synchronization', 'Yes, every Arc is mutable', 'Yes, but only for integers'], correctIndex: 0, explanation: 'Arc synchronizes its reference count, not arbitrary mutation of its contents.' },
    ],
  },
  {
    id: 'async-fundamentals', moduleId: 'systems-rust', title: 'Async fundamentals and runtimes', description: 'Understand futures as values describing pending work, and why asynchronous Rust needs an executor.', minutes: 18, order: 19, xp: 70,
    sections: [
      { title: 'Async functions create futures', body: 'An async fn does not immediately run its body when called. It returns a Future, a value representing work that can make progress when polled. Calling .await inside an async context waits for that future to make progress while allowing the executor to schedule other tasks.', code: 'async fn greeting() -> String {\n    String::from("hello")\n}\nasync fn show() {\n    let message = greeting().await;\n    println!("{message}");\n}' },
      { title: 'An executor drives futures', body: 'The standard library defines Future but does not include a general-purpose async runtime. A runtime supplies an executor and commonly integrates timers, networking, and I/O. Select a runtime crate appropriate to the application; an async main entry point is provided by that runtime.', code: '#[tokio::main]\nasync fn main() {\n    let value = greeting().await;\n    println!("{value}");\n}' },
      { title: 'Async helps with waiting, not CPU speed', body: 'Async is especially useful for many tasks that spend time waiting on I/O. Await points let the executor suspend one task and poll another. CPU-heavy work still consumes CPU, and a blocking operation inside an async task can stall the executor thread. Async and threads solve related but distinct scheduling problems.', code: 'async fn fetch_then_count() -> usize {\n    let body = fetch_text().await;\n    body.len()\n}' },
    ], takeaway: 'Async functions return futures; an executor runtime polls them, making async useful for concurrent waiting rather than automatic CPU parallelism.', resourceUrl: 'https://doc.rust-lang.org/book/ch17-00-async-await.html',
    quizzes: [
      { question: 'What does calling an async function produce?', options: ['A Future value', 'A new operating-system thread', 'A completed String in every case'], correctIndex: 0, explanation: 'An async function call constructs a future; an executor must drive it.' },
      { question: 'What does an async runtime commonly provide?', options: ['An executor that polls futures', 'The Rust compiler', 'Ownership checking at runtime'], correctIndex: 0, explanation: 'The executor schedules futures and the runtime often adds I/O integrations.' },
    ],
  },
];
