import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculateStreaks, chapterKey, dailyReading, daysBetween, loadChapter, localDateKey,
  normaliseDateKey, recordReading, saveChapter, savedChapterKeys, PLAN_BOOKS,
} from "../src/lib/readingLogic.ts";

const memoryStore = () => {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => (data.has(k) ? data.get(k)! : null),
    setItem: (k: string, v: string) => { data.set(k, v); },
    removeItem: (k: string) => { data.delete(k); },
    size: () => data.size,
  };
};

test("localDateKey uses the local calendar day", () => {
  assert.equal(localDateKey(new Date(2026, 11, 13, 1, 30)), "2026-12-13");
  assert.equal(localDateKey(new Date(2026, 0, 5, 23, 59)), "2026-01-05");
});

test("daysBetween counts whole days, across months and years", () => {
  assert.equal(daysBetween("2026-12-31", "2027-01-01"), 1);
  assert.equal(daysBetween("2026-02-28", "2026-03-01"), 1);
  assert.equal(daysBetween("2028-02-28", "2028-03-01"), 2); // leap year
  assert.equal(daysBetween("2026-12-13", "2026-12-13"), 0);
});

test("normaliseDateKey keeps good keys and repairs old formats", () => {
  assert.equal(normaliseDateKey("2026-12-13"), "2026-12-13");
  assert.equal(normaliseDateKey("Sun Dec 13 2026"), "2026-12-13");
  assert.equal(normaliseDateKey("not a date"), null);
});

test("recordReading adds to today or starts today", () => {
  let h = recordReading([], "2026-12-13");
  assert.deepEqual(h, [{ date: "2026-12-13", chaptersRead: 1 }]);
  h = recordReading(h, "2026-12-13");
  assert.deepEqual(h, [{ date: "2026-12-13", chaptersRead: 2 }]);
  h = recordReading(h, "2026-12-14");
  assert.equal(h.length, 2);
});

test("no reading gives zero streaks", () => {
  assert.deepEqual(calculateStreaks([], "2026-12-13"), { current: 0, longest: 0, totalDays: 0 });
});

test("three days in a row ending today is a streak of 3", () => {
  const h = ["2026-12-11", "2026-12-12", "2026-12-13"].map((date) => ({ date, chaptersRead: 1 }));
  assert.deepEqual(calculateStreaks(h, "2026-12-13"), { current: 3, longest: 3, totalDays: 3 });
});

test("a streak ending yesterday still counts until today is over", () => {
  const h = ["2026-12-11", "2026-12-12"].map((date) => ({ date, chaptersRead: 1 }));
  assert.equal(calculateStreaks(h, "2026-12-13").current, 2);
});

test("a missed day ends the current streak but not the longest", () => {
  const h = ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-10"].map((date) => ({ date, chaptersRead: 1 }));
  assert.deepEqual(calculateStreaks(h, "2026-12-13"), { current: 0, longest: 4, totalDays: 5 });
});

test("streaks run across the new year", () => {
  const h = ["2026-12-30", "2026-12-31", "2027-01-01"].map((date) => ({ date, chaptersRead: 2 }));
  assert.equal(calculateStreaks(h, "2027-01-01").current, 3);
});

test("duplicate days, unsorted days and future days don't inflate streaks", () => {
  const h = [
    { date: "2026-12-13", chaptersRead: 1 },
    { date: "2026-12-12", chaptersRead: 1 },
    { date: "2026-12-13", chaptersRead: 3 },
    { date: "2027-06-01", chaptersRead: 1 },
  ];
  assert.deepEqual(calculateStreaks(h, "2026-12-13"), { current: 2, longest: 2, totalDays: 2 });
});

test("the reading plan always gives a real chapter, every day of a leap year", () => {
  for (let day = 0; day < 366; day++) {
    const date = new Date(2028, 0, 1 + day, 12);
    const r = dailyReading(date);
    const book = PLAN_BOOKS.find((b) => b.name === r.book)!;
    assert.ok(book, `unknown book on day ${day}`);
    assert.ok(r.chapter >= 1 && r.chapter <= book.chapters, `${r.book} ${r.chapter} on day ${day}`);
  }
});

test("the reading plan is the same all day and changes the next day", () => {
  const morning = dailyReading(new Date(2026, 11, 13, 0, 5));
  const night = dailyReading(new Date(2026, 11, 13, 23, 55));
  const next = dailyReading(new Date(2026, 11, 14, 8));
  assert.deepEqual(morning, night);
  assert.notDeepEqual(morning, next);
});

test("saved chapters come back, and the oldest go first when full", () => {
  const store = memoryStore();
  const verses = [{ verse: 1, text: "In the beginning" }];
  for (let i = 1; i <= 5; i++) saveChapter(store, chapterKey("WEB", "Genesis", i), verses, 3);
  assert.equal(loadChapter(store, chapterKey("WEB", "Genesis", 1)), null);
  assert.deepEqual(loadChapter(store, chapterKey("WEB", "Genesis", 5)), verses);
  assert.equal(savedChapterKeys(store).length, 3);
});

test("reading a saved chapter again moves it to the newest", () => {
  const store = memoryStore();
  const v = [{ verse: 1, text: "x" }];
  saveChapter(store, "a", v, 2);
  saveChapter(store, "b", v, 2);
  saveChapter(store, "a", v, 2);
  saveChapter(store, "c", v, 2);
  assert.deepEqual(savedChapterKeys(store), ["a", "c"]);
});

test("a full or broken store never breaks reading", () => {
  const broken = { getItem: () => "{not json", setItem: () => { throw new Error("full"); }, removeItem: () => {} };
  assert.doesNotThrow(() => saveChapter(broken, "k", [{ verse: 1, text: "x" }]));
  assert.equal(loadChapter(broken, "k"), null);
  assert.deepEqual(savedChapterKeys(broken), []);
});
