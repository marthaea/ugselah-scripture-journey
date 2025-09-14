// Bible API integration using bible-api.com
const API_BASE_URL = 'https://bible-api.com';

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
const BIBLE_BOOKS = [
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
    const resp = await fetch(`https://bolls.life/get-books/${translation}/`);
    if (!resp.ok) throw new Error('Failed to fetch books');
    const books = await resp.json();
    this._booksCache[translation] = books;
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

  // Get random verse (via Bolls)
  async getRandomVerse(version: string = 'web'): Promise<RandomVerse> {
    const translation = this.mapVersionToBolls(version);
    const books = await this.getBollsBooks(translation);
    const book = books[Math.floor(Math.random() * books.length)];
    const randomChapter = Math.floor(Math.random() * book.chapters) + 1;

    const resp = await fetch(`https://bolls.life/get-text/${translation}/${book.bookid}/${randomChapter}/`);
    if (!resp.ok) throw new Error('Failed to fetch random passage');
    const data = await resp.json(); // array of verses
    const verses = data as Array<{ verse: number; text: string }>;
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

  // Get chapter verses (via Bolls)
  async getChapter(bookName: string, chapter: number, version: string = 'web'): Promise<Chapter> {
    const translation = this.mapVersionToBolls(version);
    const info = await this.getBookId(translation, bookName);
    if (!info) throw new Error(`Unknown book: ${bookName}`);

    const resp = await fetch(`https://bolls.life/get-text/${translation}/${info.id}/${chapter}/`);
    if (!resp.ok) throw new Error('Failed to fetch chapter');
    const data = await resp.json(); // array of verses

    const verses: Verse[] = (data as Array<{ verse: number; text: string }>).map(v => ({
      verse: v.verse,
      text: this.sanitizeHtml(v.text),
    }));

    return {
      reference: `${info.name} ${chapter}`,
      verses,
      text: verses.map(v => `${v.verse} ${v.text}`).join('\n'),
      translation_id: translation,
      translation_name: this.getVersionName(version),
      translation_note: 'Source: bolls.life'
    };
  },

  // Search verses (via Bolls – default to WEB)
  async searchVerses(query: string): Promise<SearchResult> {
    if (!query) return { verses: [] };
    const translation = this.mapVersionToBolls('web');
    const resp = await fetch(`https://bolls.life/v2/find/${translation}?search=${encodeURIComponent(query)}&limit=20&page=1`);
    if (!resp.ok) return { verses: [] };
    const data = await resp.json();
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
  { code: 'oeb-us', name: 'Open English Bible (US)' },
  { code: 'webbe', name: 'World English Bible (UK)' },
];