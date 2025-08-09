export interface Highlight {
  text: string;
  location: string;
  type: 'highlight' | 'note';
  color?: string;
  note?: string;
}

export interface Note {
  text: string;
  location: string;
  type: 'note';
  header?: string;
}

export interface BookData {
  title: string;
  author: string;
  highlights: Highlight[];
  notes: Note[];
  url: string;
  pageTitle: string;
  source: string;
  metadata?: {
    totalHighlights?: number;
    totalNotes?: number;
    lastAccessed?: string;
    bookCoverUrl?: string;
  };
}

export interface ScraperResult {
  success: boolean;
  data?: BookData;
  error?: string;
}

export interface BaseScraper {
  name: string;
  description: string;
  canHandle(url: string): boolean;
  scrape(): Promise<ScraperResult>;
} 