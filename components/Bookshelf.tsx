"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { Reveal } from "@/components/Motion";

type Category = "Reading" | "Engineering" | "Programming" | "2026";
type Motif = "target" | "sun" | "waves" | "cross" | "grid" | "leaves" | "arc";
type Book = {
  title: string;
  author: string;
  category: Category;
  color: string;
  text: string;
  accent?: string;
  w?: number; // spine width, cqw
  h?: number; // height, cqw
  lean?: number;
  motif?: Motif;
  note: string;
  contents?: string[];
};

const B = (
  title: string,
  author: string,
  category: Category,
  color: string,
  text = "#f7ead2",
  extra: Partial<Book> = {},
): Book => ({
  title,
  author,
  category,
  color,
  text,
  note: extra.note ?? `${title} by ${author}. A recommended ${category.toLowerCase()} title for FUTMinna students.`,
  ...extra,
});

/* Shelf 1 — currently reading: a few spines, a stack, face-out covers, decor. */
const READING_SPINES: Book[] = [
  B("Modern Control", "Ogata", "Reading", "#e8e0cf", "#3a2c1c", { w: 2.5, h: 14.6 }),
  B("Root Locus Notes", "MCE 532", "Reading", "#c8a415", "#241a05", { w: 2.1, h: 14.1, lean: 3 }),
];
const READING_STACK: Book[] = [
  B("Machine Vision", "MCE 531", "Reading", "#efe9dc", "#33302a", { note: "Machine vision notes for cameras, features and inspection." }),
  B("A Grammar of Signals", "Oppenheim", "Reading", "#5d7183", "#ffffff"),
  B("Nine Lanterns Over Minna", "Student pick", "Reading", "#571f24", "#f2d49b"),
];
const READING_FACE: Book[] = [
  B("Deep Learning", "Goodfellow et al.", "Reading", "#17202b", "#f4ead8", { accent: "#d8492b", motif: "target", note: "The theory behind neural networks, from optimisation to generative models." }),
  B("Modern Control Engineering", "Katsuhiko Ogata", "Reading", "#8e1f22", "#f6d98a", { accent: "#d9a441", motif: "cross", note: "Feedback, root locus and system response, explained step by step." }),
  B("Signals and Systems", "Oppenheim & Willsky", "Reading", "#f3efe4", "#31556e", { accent: "#c99a2c", motif: "waves", note: "Fourier, Laplace and the language of signals." }),
  B("Python Crash Course", "Eric Matthes", "Reading", "#9dbb7a", "#26351d", { accent: "#8e3324", motif: "cross", note: "Start Python fast, then build real projects." }),
];

/* Shelf 2 — engineering spines + face-out covers. */
const ENGINEERING_SPINES: Book[] = [
  B("Engineering Mechanics", "Hibbeler", "Engineering", "#e9e2d2", "#40382c", { w: 2.7, h: 14.8 }),
  B("Mechanics of Materials", "Hibbeler", "Engineering", "#5b3a6e", "#f4e9ff", { w: 2.3, h: 14.2 }),
  B("Thermodynamics", "Cengel", "Engineering", "#a63a2e", "#ffe9c9", { w: 2.9, h: 15.1 }),
  B("Fluid Mechanics", "Frank White", "Engineering", "#e5ddca", "#4b3b26", { w: 2.2, h: 14.4 }),
  B("Heat Transfer", "Incropera", "Engineering", "#315c4d", "#e8f2df", { w: 2.6, h: 14.9 }),
  B("Machine Design", "Shigley", "Engineering", "#6d4a2f", "#f7ead2", { w: 3.0, h: 15.2 }),
  B("Electric Machinery", "Chapman", "Engineering", "#1f5f57", "#eafff8", { w: 2.4, h: 14.5 }),
  B("Power Systems", "Grainger", "Engineering", "#28425f", "#eaf2ff", { w: 2.5, h: 14.7 }),
  B("Digital Design", "Mano", "Engineering", "#c49a25", "#2b1d04", { w: 2.8, h: 15.0 }),
  B("Embedded Systems", "Mazidi", "Engineering", "#7a2e35", "#ffe8dc", { w: 2.3, h: 14.3 }),
  B("Control Systems", "Nise", "Engineering", "#d8cfb8", "#493b28", { w: 2.6, h: 14.8 }),
  B("Robotics", "Craig", "Engineering", "#38618c", "#ffffff", { w: 2.2, h: 14.1 }),
  B("Mechatronics", "Bolton", "Engineering", "#4d6741", "#f2f7e8", { w: 2.7, h: 15.1 }),
  B("Sensors & Actuators", "Fraden", "Engineering", "#243b35", "#d9f2e4", { w: 2.4, h: 14.6 }),
  B("Numerical Methods", "Chapra", "Engineering", "#8a6d3b", "#fff3d6", { w: 2.5, h: 14.9 }),
  B("Vibration Analysis", "Rao", "Engineering", "#704214", "#ffe9c9", { w: 2.4, h: 14.6 }),
  B("Finite Elements", "Logan", "Engineering", "#40513b", "#e8f2df", { w: 2.6, h: 15.0 }),
  B("Engineering Maths", "Kreyszig", "Engineering", "#31456e", "#e9efff", { w: 2.8, h: 15.2, lean: 5 }),
];
const ENGINEERING_FACE: Book[] = [
  B("Thermodynamics", "Cengel & Boles", "Engineering", "#6d4327", "#f5d98b", { accent: "#e0a83c", motif: "sun", note: "Energy, heat and cycles, explained with real examples." }),
  B("Fluid Mechanics", "Frank White", "Engineering", "#a63a2e", "#ffffff", { accent: "#20365e", motif: "arc", note: "Flow, pressure and pumps for every engineering student." }),
  B("Digital Design", "Mano & Ciletti", "Engineering", "#17705f", "#eafff5", { accent: "#9bd8ae", motif: "grid", note: "Logic gates to registers, the base of embedded systems." }),
];

/* Shelf 3 — programming spines, a stack, face-out covers. */
const PROGRAMMING_SPINES: Book[] = [
  B("Clean Code", "Martin", "Programming", "#ece5d4", "#3d3325", { w: 2.6, h: 14.9 }),
  B("Eloquent JavaScript", "Haverbeke", "Programming", "#b99a22", "#2a2003", { w: 2.3, h: 14.3 }),
  B("You Don't Know JS", "Simpson", "Programming", "#31556e", "#ffffff", { w: 2.5, h: 14.7 }),
  B("React in Action", "Thomas", "Programming", "#8d5a7a", "#fff0f7", { w: 2.2, h: 14.2 }),
  B("Node.js Design", "Casciaro", "Programming", "#2e4a35", "#eaffef", { w: 2.7, h: 15.0 }),
  B("SQL in 10 Minutes", "Forta", "Programming", "#d8cfb8", "#4b3b26", { w: 2.1, h: 14.0 }),
  B("Git Pro", "Chacon", "Programming", "#7a2e35", "#ffe8dc", { w: 2.4, h: 14.6 }),
  B("Algorithms", "Sedgewick", "Programming", "#c46a1b", "#fff3d6", { w: 2.8, h: 15.1 }),
  B("Operating Systems", "Silberschatz", "Programming", "#e5ddca", "#40382c", { w: 2.5, h: 14.8 }),
  B("Computer Networks", "Kurose", "Programming", "#38618c", "#ffffff", { w: 2.6, h: 14.9 }),
  B("Compilers", "Aho et al.", "Programming", "#5b3a6e", "#f4e9ff", { w: 2.3, h: 14.4 }),
  B("AI: A Modern Approach", "Russell", "Programming", "#1f5f57", "#eafff8", { w: 2.9, h: 15.2 }),
  B("Pattern Recognition", "Bishop", "Programming", "#6d4a2f", "#f7ead2", { w: 2.4, h: 14.5 }),
  B("Deep Learning with Python", "Chollet", "Programming", "#31556e", "#ffffff", { w: 2.5, h: 14.8, lean: 6 }),
];
const PROGRAMMING_STACK: Book[] = [
  B("Paper Boats to Code", "Student pick", "Programming", "#f0eadc", "#33302a"),
  B("The Pragmatic Programmer", "Thomas & Hunt", "Programming", "#31556e", "#ffffff", { note: "Habits that make you a better developer every year." }),
  B("Designing Data-Intensive Apps", "Kleppmann", "Programming", "#17705f", "#eafff5", { note: "Databases, queues and systems that scale." }),
  B("A Modest Flood of Bugs", "Debugging notes", "Programming", "#e8e0cf", "#3a2c1c"),
];
const PROGRAMMING_FACE: Book[] = [
  B("Hands-On Machine Learning", "Aurélien Géron", "Programming", "#e0a81c", "#2b1d04", { accent: "#7a2e35", motif: "leaves", note: "Scikit-Learn, Keras and TensorFlow in practice." }),
  B("Introduction to Algorithms", "Cormen et al.", "Programming", "#e8b93c", "#5c1f16", { accent: "#b03a24", motif: "target", note: "The algorithms reference every programmer keeps." }),
];

/* Shelf 4 — 2026 shelf: spines, a stack, face-out covers, gold sphere. */
const SHELF2026_SPINES: Book[] = [
  B("Engineering Drawing", "Bhatt", "2026", "#2b2b28", "#f7ead2", { w: 2.5, h: 14.7 }),
  B("Workshop Practice", "Hajra", "2026", "#7a2e35", "#ffe8dc", { w: 2.2, h: 14.2 }),
  B("Strength of Materials", "Khurmi", "2026", "#315c4d", "#e8f2df", { w: 2.7, h: 15.0 }),
  B("Theory of Machines", "Khurmi", "2026", "#d8a7b8", "#4a2432", { w: 2.3, h: 14.4 }),
  B("Microcontrollers", "Mazidi", "2026", "#4d6741", "#f2f7e8", { w: 2.5, h: 14.8 }),
  B("Arduino Cookbook", "Margolis", "2026", "#a63a2e", "#ffe9c9", { w: 2.4, h: 14.6 }),
  B("Raspberry Pi", "Richardson", "2026", "#28425f", "#eaf2ff", { w: 2.6, h: 14.9 }),
  B("PCB Design", "Mitzner", "2026", "#1f5f57", "#eafff8", { w: 2.3, h: 14.3 }),
  B("KiCad Like a Pro", "Mitzner", "2026", "#6d4327", "#f5d98b", { w: 2.5, h: 14.7 }),
  B("STM32 Guide", "Yiu", "2026", "#28425f", "#eaf2ff", { w: 2.4, h: 14.5, lean: 7 }),
];
const SHELF2026_STACK: Book[] = [
  B("The Plum Jam of Deadlines", "Student life", "2026", "#8e1f22", "#f6d98a"),
  B("Parsnip Court Timetables", "FUTMinna", "2026", "#e0a81c", "#2b1d04"),
  B("Driftwood Parliament", "Essays", "2026", "#315c4d", "#e8f2df"),
  B("Winter Owes Us Money", "Poems", "2026", "#571f24", "#f2d49b"),
];
const SHELF2026_FACE: Book[] = [
  B("Mechatronics", "W. Bolton", "2026", "#c99a2c", "#3a2c1c", { accent: "#8e1f22", motif: "arc", note: "Sensors, actuators and control in one practical text." }),
  B("The Hours Between Lectures", "Student pick", "2026", "#f3efe4", "#33302a", { accent: "#6d4327", motif: "sun" }),
  B("The Office of Odd Gloves", "Bookworm pick", "2026", "#d8a7b8", "#4a2432", { accent: "#7a2e35", motif: "cross" }),
];

const ALL_BOOKS = [
  ...READING_SPINES, ...READING_STACK, ...READING_FACE,
  ...ENGINEERING_SPINES, ...ENGINEERING_FACE,
  ...PROGRAMMING_SPINES, ...PROGRAMMING_STACK, ...PROGRAMMING_FACE,
  ...SHELF2026_SPINES, ...SHELF2026_STACK, ...SHELF2026_FACE,
];

/* Reading guide shown when a book is opened. Topic lists, not a copy of
   any publisher table of contents. */
function contentsFor(book: Book): string[] {
  if (book.contents) return book.contents;
  const byCategory: Record<Category, string[]> = {
    Reading: ["Start with the first chapter and the worked examples", "Mark the formulas and diagrams you will reuse", "Try the end of chapter problems before moving on", "Bring one question to the next community session"],
    Engineering: ["Core principles and definitions", "Worked examples, step by step", "Design problems and real applications", "Revision questions for exams"],
    Programming: ["Setup and first working example", "Core concepts with small exercises", "Build a small project from the chapters", "Common mistakes and how to debug them"],
    "2026": ["Foundations you need this session", "Practical examples for the workshop", "A small build you can finish in a week", "Where to go deeper next"],
  };
  return byCategory[book.category];
}

function MotifArt({ book }: { book: Book }) {
  const a = book.accent ?? book.text;
  if (book.motif === "target")
    return (
      <span className="bs-motif" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="bs-ring" style={{ borderColor: a, inset: `${i * 18}%` }} />
        ))}
      </span>
    );
  if (book.motif === "sun")
    return <span className="bs-sun" style={{ background: `repeating-linear-gradient(180deg, ${a} 0 18%, transparent 18% 30%)` }} aria-hidden="true" />;
  if (book.motif === "waves")
    return <span className="bs-waves" style={{ borderColor: a }} aria-hidden="true" />;
  if (book.motif === "grid")
    return <span className="bs-grid" style={{ backgroundImage: `radial-gradient(${a} 18%, transparent 20%)` }} aria-hidden="true" />;
  if (book.motif === "leaves")
    return <span className="bs-leaves" style={{ color: a }} aria-hidden="true">✿ ❧ ✿<br />❧ ✿ ❧</span>;
  if (book.motif === "arc")
    return <span className="bs-arc" style={{ background: a }} aria-hidden="true" />;
  return <span className="bs-cross" style={{ color: a }} aria-hidden="true">✦</span>;
}

type Origin = { x:number; y:number; w:number; h:number };
type OpenState = { book: Book; origin: Origin | null };
type PickProps = {
  onOpen: (b: Book, e: React.MouseEvent<HTMLButtonElement>) => void;
  dimmed: (b: Book) => boolean;
  index: number;
};

function Spine({ book, onOpen, dimmed }: PickProps & { book: Book }) {
  return (
    <button
      type="button"
      onClick={(e) => onOpen(book, e)}
      aria-label={`Open ${book.title} by ${book.author}`}
      aria-haspopup="dialog"
      className="bs-spine"
      style={{
        background: `linear-gradient(90deg, rgba(0,0,0,.38), rgba(255,255,255,.14) 18%, ${book.color} 42%, rgba(0,0,0,.30))`,
        color: book.text,
        width: `${book.w ?? 2.5}cqw`,
        height: `${book.h ?? 14.6}cqw`,
        opacity: dimmed(book) ? 0.28 : 1,
        transform: book.lean ? `rotate(${book.lean}deg)` : undefined,
      }}
    >
      <span className="bs-spine-band" />
      <span className="bs-spine-title">{book.title}</span>
      <span className="bs-spine-author">{book.author.split(" ").pop()}</span>
      <span className="bs-spine-band bs-spine-band-b" />
    </button>
  );
}

function FaceBook({ book, onOpen, dimmed }: PickProps & { book: Book }) {
  return (
    <button
      type="button"
      onClick={(e) => onOpen(book, e)}
      aria-label={`Open ${book.title} by ${book.author}`}
      aria-haspopup="dialog"
      className="bs-face"
      style={{
        background: `linear-gradient(105deg, rgba(255,255,255,.20), transparent 22%), ${book.color}`,
        color: book.text,
        opacity: dimmed(book) ? 0.28 : 1,
      }}
    >
      <span className="bs-face-edge" />
      <span className="bs-face-author">{book.author}</span>
      <span className="bs-face-title">{book.title}</span>
      <MotifArt book={book} />
    </button>
  );
}

function Stack({ books, onOpen, dimmed }: Omit<PickProps, "index"> & { books: Book[] }) {
  return (
    <div className="bs-stack" role="group" aria-label="Stack of books">
      {books.map((book) => (
        <button
          key={book.title}
          type="button"
          onClick={(e) => onOpen(book, e)}
          aria-label={`Open ${book.title} by ${book.author}`}
          aria-haspopup="dialog"
          className="bs-stack-book"
          style={{
            background: `linear-gradient(180deg, rgba(255,255,255,.22), transparent 45%), ${book.color}`,
            color: book.text,
            opacity: dimmed(book) ? 0.28 : 1,
          }}
        >
          <span>{book.title}</span>
        </button>
      ))}
    </div>
  );
}

function GoldSphere() {
  return (
    <div className="bs-sphere-wrap" aria-hidden="true">
      <div className="bs-sphere" />
      <div className="bs-sphere-base" />
    </div>
  );
}

function Vase() {
  return (
    <svg className="bs-vase" viewBox="0 0 90 150" aria-hidden="true">
      <g stroke="#b79a62" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M45 58 C40 38 30 24 18 12" />
        <path d="M46 58 C46 36 42 20 38 6" />
        <path d="M47 58 C52 38 60 24 72 14" />
        <path d="M45 58 C44 42 48 28 56 18" />
      </g>
      <g fill="#c9ab72">
        <ellipse cx="17" cy="11" rx="4" ry="8" transform="rotate(-28 17 11)" />
        <ellipse cx="38" cy="7" rx="4" ry="8" />
        <ellipse cx="73" cy="13" rx="4" ry="8" transform="rotate(28 73 13)" />
        <ellipse cx="57" cy="17" rx="3.5" ry="7" transform="rotate(18 57 17)" />
      </g>
      <path d="M36 58 h18 l3 14 c10 8 15 20 15 34 0 24 -12 40 -27 40 S18 130 18 106 c0 -14 5 -26 15 -34 z" fill="#e9e2d4" />
      <path d="M36 58 h18 l3 14 c10 8 15 20 15 34 0 24 -12 40 -27 40 c8 -22 8 -58 -9 -88 z" fill="#d8cdb8" opacity=".65" />
      <g fill="#b8a888" opacity=".7">
        <circle cx="34" cy="96" r="1.6" /><circle cx="48" cy="112" r="1.4" /><circle cx="58" cy="92" r="1.5" />
        <circle cx="40" cy="128" r="1.4" /><circle cx="55" cy="130" r="1.2" />
      </g>
    </svg>
  );
}

function OpenBook({ book, origin, onClose }: { book: Book; origin: Origin | null; onClose: () => void }) {
  const [stage, setStage] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 30);
    const t2 = setTimeout(() => setStage(2), 620);
    const t3 = setTimeout(() => setStage(3), 1250);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, []);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const originStyle = origin && stage === 0 ? {
    left: origin.x, top: origin.y, width: origin.w, height: origin.h,
  } as React.CSSProperties : undefined;
  return (
    <div className={`bs-open-stage stage-${stage}`} onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="bs-open-title"
        className="bs-main-book"
        style={originStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="bs-close" onClick={onClose} aria-label="Close book">×</button>
        <div className="bs-spread">
          <div className="bs-page bs-page-left">
            <p className="bs-inside-kicker">{book.category} shelf</p>
            <p className="bs-inside-note">{book.note}</p>
            <p className="bs-inside-foot">Recommended for FUTMinna students by Notion @ FUTMINNA.</p>
          </div>
          <div className="bs-page bs-page-inside">
            <p className="bs-inside-kicker">Inside this pick</p>
            <ol className="bs-contents">
              {contentsFor(book).map((item, i) => (
                <li key={item}><span>{i + 1}</span>{item}</li>
              ))}
            </ol>
          </div>
          <div className="bs-flipping-page" aria-hidden="true" />
          <div className="bs-main-cover" style={{ background: book.color, color: book.text }}>
            <span className="bs-face-edge" />
            <p className="bs-open-author">{book.author}</p>
            <h3 id="bs-open-title" className="bs-open-title">{book.title}</h3>
            <MotifArt book={book} />
            <p className="bs-open-category">{book.category} shelf</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShelfRow({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
  return (
    <div className="bs-row">
      <div className="bs-row-inner">{children}</div>
      <div className="bs-board">
        <span className="bs-label">{label} · {count}</span>
      </div>
    </div>
  );
}

export default function Bookshelf() {
  const [open, setOpen] = useState<OpenState | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"All" | Category>("All");
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState<Book[]>([]);

  const total = ALL_BOOKS.length + added.length;
  const dimmed = useMemo(
    () => (book: Book) => {
      const q = query.trim().toLowerCase();
      const matchesQuery = !q || `${book.title} ${book.author}`.toLowerCase().includes(q);
      const matchesFilter = filter === "All" || book.category === filter;
      return !(matchesQuery && matchesFilter);
    },
    [query, filter],
  );
  const openFromShelf = (book: Book, e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget.getBoundingClientRect();
    const caseEl = e.currentTarget.closest(".bs-case")?.getBoundingClientRect();
    setOpen({ book, origin: caseEl ? { x: btn.left - caseEl.left, y: btn.top - caseEl.top, w: btn.width, h: btn.height } : null });
  };
  const pick = { onOpen: openFromShelf, dimmed };

  function addBook(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const title = String(data.get("title") ?? "").trim();
    if (!title) return;
    const category = String(data.get("category") ?? "Reading") as Category;
    const book = B(title, "Your pick", category, "#315c4d", "#e8f2df", { w: 2.5, h: 14.6 });
    setAdded((prev) => [...prev, book]);
    setOpen({ book, origin: null });
    setAdding(false);
    e.currentTarget.reset();
  }

  return (
    <section id="bookshelf" aria-labelledby="bookshelf-h" className="py-10 sm:py-16">
      <Reveal className="mb-2 text-center">
        <p className="text-[13px] font-semibold uppercase tracking-[1.5px] text-green">For bookworms</p>
        <h2 id="bookshelf-h" className="mx-auto mt-2 max-w-[560px] font-display text-[clamp(27px,4.4vw,38px)] leading-tight">
          Our digital bookshelf
        </h2>
        <p className="mx-auto mt-3 max-w-[540px] text-[15px] leading-relaxed text-muted">
          Engineering and programming books we recommend. Click a book to open it and see what is inside.
        </p>
      </Reveal>

      <Reveal delay={0.1}>
        <div className="bs-shell">
          <div className="bs-header">
            <p className="bs-heading">
              Book Shelf <span>{total} books</span>
            </p>
            <div className="bs-controls">
              <label className="bs-search">
                <span aria-hidden="true">⌕</span>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search"
                  aria-label="Search books"
                />
              </label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as "All" | Category)}
                aria-label="Filter books"
                className="bs-filter"
              >
                <option value="All">Filter</option>
                <option value="Reading">Reading</option>
                <option value="Engineering">Engineering</option>
                <option value="Programming">Programming</option>
                <option value="2026">2026</option>
              </select>
              <button type="button" className="bs-add" onClick={() => setAdding((v) => !v)} aria-expanded={adding}>
                + Add book
              </button>
            </div>
          </div>

          {adding && (
            <form onSubmit={addBook} className="bs-add-form">
              <input name="title" required placeholder="Book title" aria-label="Book title" />
              <select name="category" aria-label="Book category" defaultValue="Reading">
                <option>Reading</option>
                <option>Engineering</option>
                <option>Programming</option>
                <option>2026</option>
              </select>
              <button type="submit">Add to shelf</button>
            </form>
          )}

          <div className="bs-case" role="group" aria-label="Digital bookshelf with engineering and programming books">
            <ShelfRow label="READING" count={READING_SPINES.length + READING_STACK.length + READING_FACE.length + added.length}>
              <div className="bs-group">
                {READING_SPINES.map((b, i) => <Spine key={b.title} book={b} index={i} {...pick} />)}
                {added.map((b, i) => <Spine key={`${b.title}-${i}`} book={b} index={i + 2} {...pick} />)}
              </div>
              <Stack books={READING_STACK} {...pick} />
              <div className="bs-group bs-face-group">
                {READING_FACE.map((b, i) => <FaceBook key={b.title} book={b} index={i} {...pick} />)}
              </div>
              <div className="bs-decor"><GoldSphere /><Vase /></div>
            </ShelfRow>

            <ShelfRow label="ENGINEERING" count={ENGINEERING_SPINES.length + ENGINEERING_FACE.length}>
              <div className="bs-group bs-spine-group">
                {ENGINEERING_SPINES.map((b, i) => <Spine key={b.title} book={b} index={i} {...pick} />)}
              </div>
              <div className="bs-group bs-face-group">
                {ENGINEERING_FACE.map((b, i) => <FaceBook key={b.title} book={b} index={i} {...pick} />)}
              </div>
            </ShelfRow>

            <ShelfRow label="PROGRAMMING" count={PROGRAMMING_SPINES.length + PROGRAMMING_STACK.length + PROGRAMMING_FACE.length}>
              <div className="bs-group bs-spine-group">
                {PROGRAMMING_SPINES.map((b, i) => <Spine key={b.title} book={b} index={i} {...pick} />)}
              </div>
              <Stack books={PROGRAMMING_STACK} {...pick} />
              <div className="bs-group bs-face-group">
                {PROGRAMMING_FACE.map((b, i) => <FaceBook key={b.title} book={b} index={i} {...pick} />)}
              </div>
            </ShelfRow>

            <ShelfRow label="2026" count={SHELF2026_SPINES.length + SHELF2026_STACK.length + SHELF2026_FACE.length}>
              <div className="bs-group">
                {SHELF2026_SPINES.map((b, i) => <Spine key={b.title} book={b} index={i} {...pick} />)}
              </div>
              <Stack books={SHELF2026_STACK} {...pick} />
              <div className="bs-group bs-face-group">
                {SHELF2026_FACE.map((b, i) => <FaceBook key={b.title} book={b} index={i} {...pick} />)}
              </div>
              <div className="bs-decor bs-decor-end"><GoldSphere /></div>
            </ShelfRow>
            {open && <OpenBook book={open.book} origin={open.origin} onClose={() => setOpen(null)} />}
          </div>

          <p className="bs-detail">
            <strong>Click any book to open it.</strong>{" "}
            <span>Title, author and a short reading guide inside.</span>
          </p>
          <p className="bs-show-all">Show all {total} books</p>
        </div>
      </Reveal>
    </section>
  );
}
