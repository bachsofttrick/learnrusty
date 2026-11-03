import {
  ArrowUpRight,
  BookOpen,
  Boxes,
  Code2,
  Compass,
  ExternalLink,
  FileCode2,
  PackageCheck,
  Terminal,
} from "lucide-react";

const resources = [
  {
    name: "The Rust Programming Language",
    kind: "OFFICIAL BOOK",
    description:
      "The definitive guide to Rust, from the first steps through ownership, concurrency, and beyond.",
    url: "https://doc.rust-lang.org/book/",
    icon: BookOpen,
    tone: "tone-0",
  },
  {
    name: "Rust by Example",
    kind: "LEARN BY EXAMPLE",
    description:
      "A collection of runnable examples that show Rust concepts in context.",
    url: "https://doc.rust-lang.org/rust-by-example/",
    icon: FileCode2,
    tone: "tone-1",
  },
  {
    name: "Rustlings",
    kind: "INTERACTIVE EXERCISES",
    description:
      "Small exercises to help you get comfortable reading and writing Rust.",
    url: "https://github.com/rust-lang/rustlings",
    icon: Boxes,
    tone: "tone-2",
  },
  {
    name: "Rust Playground",
    kind: "TRY RUST ONLINE",
    description:
      "Experiment with real, compiled Rust code right in your browser.",
    url: "https://play.rust-lang.org/",
    icon: Code2,
    tone: "tone-3",
  },
  {
    name: "Rust Reference",
    kind: "LANGUAGE REFERENCE",
    description: "A detailed reference to the Rust language and its syntax.",
    url: "https://doc.rust-lang.org/reference/",
    icon: Compass,
    tone: "tone-4",
  },
  {
    name: "The Cargo Book",
    kind: "BUILD & DEPENDENCIES",
    description:
      "Learn how Cargo builds projects, manages packages, and runs tests.",
    url: "https://doc.rust-lang.org/cargo/",
    icon: PackageCheck,
    tone: "tone-5",
  },
];
export function ResourcesView() {
  return (
    <>
      <div className="page-intro">
        <div className="eyebrow">
          <span className="eyebrow-line" /> A FEW GOOD REFERENCES
        </div>
        <h1>Good tools for the journey.</h1>
        <p>
          A thoughtfully chosen shelf of official guides and trusted ways to
          keep learning.
        </p>
      </div>
      <div className="resource-callout">
        <Terminal size={18} />
        <p>
          When you’re ready to experiment with real code, the official Rust
          Playground lets you compile and run Rust safely in your browser.
        </p>
        <a href="https://play.rust-lang.org/" target="_blank" rel="noreferrer">
          Open Playground <ExternalLink size={14} />
        </a>
      </div>
      <div className="resource-grid">
        {resources.map(({ name, kind, description, url, icon: Icon, tone }) => (
          <a
            className="resource-card"
            key={name}
            href={url}
            target="_blank"
            rel="noreferrer"
          >
            <div className={`resource-card-icon ${tone}`}>
              <Icon size={20} />
            </div>
            <div className="eyebrow">{kind}</div>
            <h2>{name}</h2>
            <p>{description}</p>
            <span className="resource-visit">
              Visit resource <ArrowUpRight size={15} />
            </span>
          </a>
        ))}
      </div>
      <p className="resource-disclaimer">
        These links open official external websites in a new tab.
      </p>
    </>
  );
}
