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
  // Get random verse
  async getRandomVerse(version: string = 'web'): Promise<RandomVerse> {
    // Get a random book and chapter to fetch a random verse
    const randomBook = Math.floor(Math.random() * BIBLE_BOOKS.length);
    const book = BIBLE_BOOKS[randomBook];
    const randomChapter = Math.floor(Math.random() * book.chapters) + 1;
    
    const url = version === 'web' 
      ? `${API_BASE_URL}/${book.name}%20${randomChapter}`
      : `${API_BASE_URL}/${book.name}%20${randomChapter}?translation=${version}`;
    
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch random verse');
    }
    const data = await response.json();
    
    // Return a random verse from the chapter
    const verses = data.text.split('\n').filter((v: string) => v.trim());
    const randomVerseIndex = Math.floor(Math.random() * verses.length);
    const verseText = verses[randomVerseIndex] || data.text;
    
    return {
      reference: `${book.name} ${randomChapter}:${randomVerseIndex + 1}`,
      text: verseText.replace(/^\d+\s*/, ''), // Remove verse number from beginning
      translation_id: data.translation_id || version,
      translation_name: data.translation_name || this.getVersionName(version),
      translation_note: data.translation_note || ''
    };
  },

  getVersionName(code: string): string {
    const version = BIBLE_VERSIONS.find(v => v.code === code);
    return version?.name || 'World English Bible';
  },

  // Get all books
  async getBooks(): Promise<Book[]> {
    return BIBLE_BOOKS;
  },

  // Get chapter verses
  async getChapter(bookName: string, chapter: number, version: string = 'web'): Promise<Chapter> {
    const url = version === 'web' 
      ? `${API_BASE_URL}/${encodeURIComponent(bookName)}%20${chapter}`
      : `${API_BASE_URL}/${encodeURIComponent(bookName)}%20${chapter}?translation=${version}`;
      
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error('Failed to fetch chapter');
    }
    const data = await response.json();
    
    // Parse verses from the text
    const verses: Verse[] = [];
    const verseLines = data.text.split('\n').filter((line: string) => line.trim());
    
    verseLines.forEach((line: string, index: number) => {
      const verseMatch = line.match(/^(\d+)\s+(.+)$/);
      if (verseMatch) {
        verses.push({
          verse: parseInt(verseMatch[1]),
          text: verseMatch[2]
        });
      } else if (line.trim()) {
        verses.push({
          verse: index + 1,
          text: line.trim()
        });
      }
    });
    
    // Fix known books with missing verses
    const correctedVerses = this.correctMissingVerses(verses, bookName, chapter);
    
    return {
      reference: data.reference,
      verses: correctedVerses,
      text: data.text,
      translation_id: data.translation_id || 'web',
      translation_name: data.translation_name || this.getVersionName(version),
      translation_note: data.translation_note || ''
    };
  },

  // Correct missing verses for specific books
  correctMissingVerses(verses: Verse[], bookName: string, chapter: number): Verse[] {
    const knownCorrections: { [key: string]: { [chapter: number]: number } } = {
      '2 John': { 1: 13 },
      '3 John': { 1: 15 },
      'Jude': { 1: 25 },
      'Philemon': { 1: 25 },
      'Obadiah': { 1: 21 }
    };

    const expectedVerseCount = knownCorrections[bookName]?.[chapter];
    if (!expectedVerseCount) return verses;

    // If we have fewer verses than expected, ensure continuous numbering
    if (verses.length < expectedVerseCount) {
      const correctedVerses: Verse[] = [];
      
      for (let i = 1; i <= expectedVerseCount; i++) {
        const existingVerse = verses.find(v => v.verse === i);
        if (existingVerse) {
          correctedVerses.push(existingVerse);
        } else {
          // For missing verses, try to find unnumbered text that might belong here
          const potentialVerse = verses.find(v => !correctedVerses.some(cv => cv.verse === v.verse));
          if (potentialVerse) {
            correctedVerses.push({
              verse: i,
              text: potentialVerse.text
            });
          } else {
            correctedVerses.push({
              verse: i,
              text: `[Verse ${i} - Please use a different Bible version for complete text]`
            });
          }
        }
      }
      
      return correctedVerses;
    }

    return verses;
  },

  // Search verses
  async searchVerses(query: string): Promise<SearchResult> {
    // For now, return a simple search result
    // Note: bible-api.com doesn't have a direct search endpoint
    const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(query)}`);
    if (!response.ok) {
      return { verses: [] };
    }
    const data = await response.json();
    
    return {
      verses: [{
        reference: data.reference || query,
        text: data.text || 'No results found'
      }]
    };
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