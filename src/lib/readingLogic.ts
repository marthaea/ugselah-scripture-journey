/**
 * Plain reading logic with no React or browser parts, so it can be tested on its own
 * (see tests/readingLogic.test.ts).
 */

export interface ReadingDay {
  /** The reader's own calendar day, as YYYY-MM-DD. */
  date: string;
  chaptersRead: number;
}

/** The reader's local calendar day as YYYY-MM-DD (not the UTC day). */
export function localDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Whole days between two YYYY-MM-DD keys (later minus earlier). Ignores time zones and clock changes. */
export function daysBetween(earlier: string, later: string): number {
  const toDay = (key: string) => {
    const [y, m, d] = key.split("-").map(Number);
    return Date.UTC(y, m - 1, d) / 86400000;
  };
  return Math.round(toDay(later) - toDay(earlier));
}

/** Older versions saved some days in other formats. This brings any saved date back to YYYY-MM-DD. */
export function normaliseDateKey(value: string): string | null {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : localDateKey(parsed);
}

/** Adds one chapter to today's count, starting the day if needed. */
export function recordReading(history: ReadingDay[], today: string): ReadingDay[] {
  const found = history.some((day) => day.date === today);
  if (found) {
    return history.map((day) => (day.date === today ? { ...day, chaptersRead: day.chaptersRead + 1 } : day));
  }
  return [...history, { date: today, chaptersRead: 1 }];
}

export interface StreakSummary {
  current: number;
  longest: number;
  totalDays: number;
}

/**
 * Current streak: days in a row ending today, or ending yesterday if today's reading isn't done yet.
 * Longest streak: the longest run of days in a row at any time.
 * Total days: distinct days with any reading.
 */
export function calculateStreaks(history: ReadingDay[], today: string): StreakSummary {
  const days = [...new Set(history.map((d) => normaliseDateKey(d.date)).filter((d): d is string => d !== null))]
    .filter((d) => daysBetween(d, today) >= 0) // ignore days in the future (a changed phone clock)
    .sort();

  if (days.length === 0) return { current: 0, longest: 0, totalDays: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i++) {
    run = daysBetween(days[i - 1], days[i]) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  let current = 0;
  const last = days[days.length - 1];
  if (daysBetween(last, today) <= 1) {
    current = 1;
    for (let i = days.length - 1; i > 0 && daysBetween(days[i - 1], days[i]) === 1; i--) current++;
  }

  return { current, longest, totalDays: days.length };
}

export const PLAN_BOOKS = [
  { name: "Psalms", chapters: 150, title: "Songs of Praise" },
  { name: "Proverbs", chapters: 31, title: "Wisdom Literature" },
  { name: "Matthew", chapters: 28, title: "Gospel of Matthew" },
  { name: "John", chapters: 21, title: "Gospel of John" },
  { name: "Romans", chapters: 16, title: "Paul's Letter" },
  { name: "1 Corinthians", chapters: 16, title: "Paul's Teaching" },
];

/** Day of the year, 1 to 366, for a local date. */
export function dayOfYear(date: Date): number {
  return daysBetween(`${date.getFullYear()}-01-01`, localDateKey(date)) + 1;
}

/** Today's reading in the simple rotation plan. Always a real chapter of a real book. */
export function dailyReading(date: Date): { book: string; chapter: number; title: string } {
  const day = dayOfYear(date);
  const book = PLAN_BOOKS[day % PLAN_BOOKS.length];
  return { book: book.name, chapter: (day % book.chapters) + 1, title: book.title };
}

// ---- Saved chapters, so reading works offline and when the Bible service is down ----

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface SavedVerse {
  verse: number;
  text: string;
}

const INDEX_KEY = "saved-chapters-index";
/** About 120 chapters is roughly 1 to 2 MB, well inside the browser's limit for this site. */
export const MAX_SAVED_CHAPTERS = 120;

export const chapterKey = (translation: string, book: string, chapter: number) =>
  `saved-chapter:${translation}:${book.toLowerCase()}:${chapter}`;

function readIndex(store: StorageLike): string[] {
  try {
    const parsed = JSON.parse(store.getItem(INDEX_KEY) || "[]");
    return Array.isArray(parsed) ? parsed.filter((k) => typeof k === "string") : [];
  } catch {
    return [];
  }
}

/** Saves a chapter. Keeps the most recent MAX_SAVED_CHAPTERS and drops the oldest. Never throws. */
export function saveChapter(store: StorageLike, key: string, verses: SavedVerse[], max = MAX_SAVED_CHAPTERS): void {
  try {
    const index = readIndex(store).filter((k) => k !== key);
    index.push(key);
    while (index.length > max) {
      const oldest = index.shift();
      if (oldest) store.removeItem(oldest);
    }
    store.setItem(key, JSON.stringify(verses));
    store.setItem(INDEX_KEY, JSON.stringify(index));
  } catch {
    // Storage full or blocked (private browsing). Reading still works online.
  }
}

/** A saved chapter, or null. */
export function loadChapter(store: StorageLike, key: string): SavedVerse[] | null {
  try {
    const raw = store.getItem(key);
    if (!raw) return null;
    const verses = JSON.parse(raw);
    return Array.isArray(verses) && verses.length > 0 ? verses : null;
  } catch {
    return null;
  }
}

/** Every saved chapter key, oldest first. */
export function savedChapterKeys(store: StorageLike): string[] {
  return readIndex(store);
}
