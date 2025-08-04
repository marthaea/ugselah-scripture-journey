// A Bíblia Digital API integration
const API_BASE_URL = 'https://www.abibliadigital.com.br/api';

export interface Verse {
  number: number;
  text: string;
}

export interface Chapter {
  book: {
    abbrev: {
      pt: string;
      en: string;
    };
    name: string;
    author: string;
    group: string;
    chapters: number;
  };
  chapter: {
    number: number;
    verses: number;
  };
  verses: Verse[];
}

export interface Book {
  abbrev: {
    pt: string;
    en: string;
  };
  author: string;
  chapters: number;
  group: string;
  name: string;
  testament: string;
}

export interface RandomVerse {
  book: {
    abbrev: {
      pt: string;
      en: string;
    };
    name: string;
    author: string;
    group: string;
    chapters: number;
  };
  chapter: number;
  number: number;
  text: string;
}

export interface SearchResult {
  occurrence: number;
  version: string;
  verses: Array<{
    book: {
      abbrev: {
        pt: string;
        en: string;
      };
      name: string;
      author: string;
      group: string;
      chapters: number;
    };
    chapter: number;
    number: number;
    text: string;
  }>;
}

export const bibleApi = {
  // Get random verse
  async getRandomVerse(version: string = 'nvi'): Promise<RandomVerse> {
    const response = await fetch(`${API_BASE_URL}/verses/${version}/random`);
    if (!response.ok) {
      throw new Error('Failed to fetch random verse');
    }
    return response.json();
  },

  // Get all books
  async getBooks(): Promise<Book[]> {
    const response = await fetch(`${API_BASE_URL}/books`);
    if (!response.ok) {
      throw new Error('Failed to fetch books');
    }
    return response.json();
  },

  // Get chapter verses
  async getChapter(version: string, bookAbbrev: string, chapter: number): Promise<Chapter> {
    const response = await fetch(`${API_BASE_URL}/verses/${version}/${bookAbbrev}/${chapter}`);
    if (!response.ok) {
      throw new Error('Failed to fetch chapter');
    }
    return response.json();
  },

  // Search verses
  async searchVerses(query: string, version: string = 'nvi'): Promise<SearchResult> {
    const response = await fetch(`${API_BASE_URL}/verses/search?version=${version}&search=${encodeURIComponent(query)}`);
    if (!response.ok) {
      throw new Error('Failed to search verses');
    }
    return response.json();
  }
};

export const BIBLE_VERSIONS = [
  { code: 'nvi', name: 'Nova Versão Internacional' },
  { code: 'acf', name: 'Almeida Corrigida Fiel' },
  { code: 'naa', name: 'Nova Almeida Atualizada' },
  { code: 'aa', name: 'Almeida Atualizada' },
];