// Bible text comes from bolls.life. Chapters you read are saved on the device, so they open
// again offline or when bolls.life is down (see src/lib/readingLogic.ts).
import { chapterKey, loadChapter, saveChapter, savedChapterKeys, type StorageLike } from './readingLogic';

/** Thrown when the Bible service can't be reached and there's no saved copy to fall back on. */
export class BibleUnavailableError extends Error {
  constructor(message = "We couldn't reach the Bible service just now.") {
    super(message);
    this.name = 'BibleUnavailableError';
  }
}

const deviceStore = (): StorageLike | null => {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null; // storage blocked
  }
};

async function fetchJson(url: string): Promise<unknown> {
  let resp: Response;
  try {
    resp = await fetch(url);
  } catch {
    throw new BibleUnavailableError(); // offline or the service is down
  }
  if (!resp.ok) throw new BibleUnavailableError(`The Bible service answered with an error (${resp.status}).`);
  return resp.json();
}

export interface Verse {
  verse: number;
  text: string;
}

export interface Chapter {
  reference: string;
  verses: Verse[];
  text: string;
  translation_id: string;
  translation_name: string;
  translation_note: string;
  /** True when this came from the copy saved on the device, not from the internet. */
  savedCopy?: boolean;
}

export interface Book {
  name: string;
  chapters: number;
}

export interface RandomVerse {
  reference: string;
  text: string;
  translation_id: string;
  translation_name: string;
  translation_note: string;
}

export interface SearchResult {
  verses: Array<{
    reference: string;
    text: string;
  }>;
}

// Bible books data for navigation
export const BIBLE_BOOKS = [
  { name: "Genesis", chapters: 50 },
  { name: "Exodus", chapters: 40 },
  { name: "Leviticus", chapters: 27 },
  { name: "Numbers", chapters: 36 },
  { name: "Deuteronomy", chapters: 34 },
  { name: "Joshua", chapters: 24 },
  { name: "Judges", chapters: 21 },
  { name: "Ruth", chapters: 4 },
  { name: "1 Samuel", chapters: 31 },
  { name: "2 Samuel", chapters: 24 },
  { name: "1 Kings", chapters: 22 },
  { name: "2 Kings", chapters: 25 },
  { name: "1 Chronicles", chapters: 29 },
  { name: "2 Chronicles", chapters: 36 },
  { name: "Ezra", chapters: 10 },
  { name: "Nehemiah", chapters: 13 },
  { name: "Esther", chapters: 10 },
  { name: "Job", chapters: 42 },
  { name: "Psalms", chapters: 150 },
  { name: "Proverbs", chapters: 31 },
  { name: "Ecclesiastes", chapters: 12 },
  { name: "Song of Solomon", chapters: 8 },
  { name: "Isaiah", chapters: 66 },
  { name: "Jeremiah", chapters: 52 },
  { name: "Lamentations", chapters: 5 },
  { name: "Ezekiel", chapters: 48 },
  { name: "Daniel", chapters: 12 },
  { name: "Hosea", chapters: 14 },
  { name: "Joel", chapters: 3 },
  { name: "Amos", chapters: 9 },
  { name: "Obadiah", chapters: 1 },
  { name: "Jonah", chapters: 4 },
  { name: "Micah", chapters: 7 },
  { name: "Nahum", chapters: 3 },
  { name: "Habakkuk", chapters: 3 },
  { name: "Zephaniah", chapters: 3 },
  { name: "Haggai", chapters: 2 },
  { name: "Zechariah", chapters: 14 },
  { name: "Malachi", chapters: 4 },
  { name: "Matthew", chapters: 28 },
  { name: "Mark", chapters: 16 },
  { name: "Luke", chapters: 24 },
  { name: "John", chapters: 21 },
  { name: "Acts", chapters: 28 },
  { name: "Romans", chapters: 16 },
  { name: "1 Corinthians", chapters: 16 },
  { name: "2 Corinthians", chapters: 13 },
  { name: "Galatians", chapters: 6 },
  { name: "Ephesians", chapters: 6 },
  { name: "Philippians", chapters: 4 },
  { name: "Colossians", chapters: 4 },
  { name: "1 Thessalonians", chapters: 5 },
  { name: "2 Thessalonians", chapters: 3 },
  { name: "1 Timothy", chapters: 6 },
  { name: "2 Timothy", chapters: 4 },
  { name: "Titus", chapters: 3 },
  { name: "Philemon", chapters: 1 },
  { name: "Hebrews", chapters: 13 },
  { name: "James", chapters: 5 },
  { name: "1 Peter", chapters: 5 },
  { name: "2 Peter", chapters: 3 },
  { name: "1 John", chapters: 5 },
  { name: "2 John", chapters: 1 },
  { name: "3 John", chapters: 1 },
  { name: "Jude", chapters: 1 },
  { name: "Revelation", chapters: 22 }
];

export const bibleApi = {
  // Simple in-memory cache for books per translation
  _booksCache: {} as Record<string, Array<{ bookid: number; name: string; chapters: number }>>,

  bollsVersionMap: {
    web: 'WEB',
    webbe: 'WEBBE',
    kjv: 'KJV',
    asv: 'ASV',
    bbe: 'BBE',
    ylt: 'YLT',
    dra: 'DRA',
    darby: 'DARBY',
  } as Record<string, string>,

  mapVersionToBolls(code: string): string {
    const upper = code.toLowerCase();
    return this.bollsVersionMap[upper] || 'WEB';
  },

  sanitizeHtml(html: string): string {
    return html.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
  },

  async getBollsBooks(translation: string) {
    if (this._booksCache[translation]) return this._booksCache[translation];
    // The book list never changes, so a saved copy is always good.
    const store = deviceStore();
    const savedKey = `saved-books:${translation}`;
    try {
      const saved = store?.getItem(savedKey);
      if (saved) {
        const books = JSON.parse(saved);
        if (Array.isArray(books) && books.length > 0) {
          this._booksCache[translation] = books;
          return books;
        }
      }
    } catch {
      // ignore a broken saved copy and fetch again
    }
    const books = (await fetchJson(`https://bolls.life/get-books/${translation}/`)) as Array<{ bookid: number; name: string; chapters: number }>;
    this._booksCache[translation] = books;
    try {
      store?.setItem(savedKey, JSON.stringify(books));
    } catch {
      // storage full or blocked
    }
    return books;
  },

  async getBookId(translation: string, bookName: string): Promise<{ id: number; chapters: number; name: string } | null> {
    const books = await this.getBollsBooks(translation);
    const normalized = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Handle common synonyms
    const synonyms: Record<string, string[]> = {
      'songofsolomon': ['songofsongs', 'canticles'],
      'psalms': ['psalm'],
      '1john': ['1stjohn', 'firstjohn'],
      '2john': ['2ndjohn', 'secondjohn'],
      '3john': ['3rdjohn', 'thirdjohn'],
      '1peter': ['firstpeter'],
      '2peter': ['secondpeter'],
      '1samuel': ['firstsamuel'],
      '2samuel': ['secondsamuel'],
      '1kings': ['firstkings'],
      '2kings': ['secondkings'],
      '1chronicles': ['firstchronicles'],
      '2chronicles': ['secondchronicles'],
      '1thessalonians': ['firstthessalonians'],
      '2thessalonians': ['secondthessalonians'],
      '1corinthians': ['firstcorinthians'],
      '2corinthians': ['secondcorinthians'],
    };

    const target = normalized(bookName);
    let found = books.find((b: any) => normalized(b.name) === target);

    if (!found) {
      const alt = Object.entries(synonyms).find(([k, vals]) => k === target || vals.includes(target));
      if (alt) {
        found = books.find((b: any) => normalized(b.name) === alt[0]);
      }
    }

    return found ? { id: found.bookid, chapters: found.chapters, name: found.name } : null;
  },

  // Get random verse (via Bolls). Offline, picks one from a chapter saved on the device.
  async getRandomVerse(version: string = 'web'): Promise<RandomVerse> {
    try {
      return await this.getRandomVerseOnline(version);
    } catch (error) {
      const fromSaved = this.randomSavedVerse(version);
      if (fromSaved) return fromSaved;
      throw error;
    }
  },

  randomSavedVerse(version: string): RandomVerse | null {
    const store = deviceStore();
    if (!store) return null;
    const translation = this.mapVersionToBolls(version);
    const keys = savedChapterKeys(store).filter((k) => k.startsWith(`saved-chapter:${translation}:`));
    if (keys.length === 0) return null;
    const key = keys[Math.floor(Math.random() * keys.length)];
    const verses = loadChapter(store, key);
    if (!verses) return null;
    const pick = verses[Math.floor(Math.random() * verses.length)];
    const [, , book, chapter] = key.split(':');
    const bookName = BIBLE_BOOKS.find((b) => b.name.toLowerCase() === book)?.name || book;
    return {
      reference: `${bookName} ${chapter}:${pick.verse}`,
      text: pick.text,
      translation_id: translation,
      translation_name: this.getVersionName(version),
      translation_note: 'Saved on this device',
    };
  },

  async getRandomVerseOnline(version: string): Promise<RandomVerse> {
    const translation = this.mapVersionToBolls(version);
    const books = await this.getBollsBooks(translation);
    const book = books[Math.floor(Math.random() * books.length)];
    const randomChapter = Math.floor(Math.random() * book.chapters) + 1;

    const verses = (await fetchJson(`https://bolls.life/get-text/${translation}/${book.bookid}/${randomChapter}/`)) as Array<{ verse: number; text: string }>;
    const pick = verses[Math.floor(Math.random() * verses.length)];

    return {
      reference: `${book.name} ${randomChapter}:${pick.verse}`,
      text: this.sanitizeHtml(pick.text),
      translation_id: translation,
      translation_name: this.getVersionName(version),
      translation_note: 'Source: bolls.life'
    };
  },

  getVersionName(code: string): string {
    const version = BIBLE_VERSIONS.find(v => v.code === code);
    return version?.name || 'World English Bible';
  },

  // Get all books (UI list – keep static canonical order)
  async getBooks(): Promise<Book[]> {
    return BIBLE_BOOKS;
  },

  // Get chapter verses (via Bolls). Saves each chapter on the device; uses that copy when offline.
  async getChapter(bookName: string, chapter: number, version: string = 'web'): Promise<Chapter> {
    const translation = this.mapVersionToBolls(version);
    const store = deviceStore();
    const key = chapterKey(translation, bookName, chapter);
    const build = (verses: Verse[], savedCopy: boolean, name = bookName): Chapter => ({
      reference: `${name} ${chapter}`,
      verses,
      text: verses.map(v => `${v.verse} ${v.text}`).join('\n'),
      translation_id: translation,
      translation_name: this.getVersionName(version),
      translation_note: savedCopy ? 'Saved on this device' : 'Source: bolls.life',
      savedCopy,
    });

    try {
      const info = await this.getBookId(translation, bookName);
      if (!info) throw new Error(`Unknown book: ${bookName}`);
      const data = (await fetchJson(`https://bolls.life/get-text/${translation}/${info.id}/${chapter}/`)) as Array<{ verse: number; text: string }>;
      const verses: Verse[] = data.map(v => ({ verse: v.verse, text: this.sanitizeHtml(v.text) }));
      if (verses.length === 0) throw new BibleUnavailableError('The Bible service sent an empty chapter.');
      if (store) saveChapter(store, key, verses);
      return build(verses, false, info.name);
    } catch (error) {
      const saved = store ? loadChapter(store, key) : null;
      if (saved) return build(saved, true);
      throw error instanceof BibleUnavailableError ? error : new BibleUnavailableError();
    }
  },

  // Search verses (via Bolls – default to WEB)
  async searchVerses(query: string): Promise<SearchResult> {
    if (!query) return { verses: [] };
    const translation = this.mapVersionToBolls('web');
    // Search needs the internet. SearchBar shows the outage message if this throws.
    const data = (await fetchJson(`https://bolls.life/v2/find/${translation}?search=${encodeURIComponent(query)}&limit=20&page=1`)) as { results?: unknown[] };
    const results = (data.results || []).map((r: any) => ({
      reference: `${r.book} ${r.chapter}:${r.verse}`,
      text: this.sanitizeHtml(r.text)
    }));
    return { verses: results };
  }
};

export const BIBLE_VERSIONS = [
  { code: 'web', name: 'World English Bible' },
  { code: 'kjv', name: 'King James Version' },
  { code: 'asv', name: 'American Standard Version' },
  { code: 'bbe', name: 'Bible in Basic English' },
  { code: 'darby', name: 'Darby Bible' },
  { code: 'dra', name: 'Douay-Rheims 1899' },
  { code: 'ylt', name: 'Young\'s Literal Translation' },
  { code: 'webbe', name: 'World English Bible (UK)' },
];