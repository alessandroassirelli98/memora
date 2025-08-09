# Scrapers

This directory contains the modular scraper system for the ThinkInk Chrome extension. The system is designed to be easily extensible, allowing you to add new scrapers for different reading platforms.

## Architecture

### Core Components

- **`types.ts`**: Defines the interfaces and types used by all scrapers
- **`scraper-manager.ts`**: Manages multiple scrapers and automatically selects the appropriate one
- **`kindle-scraper.ts`**: Extracts highlights and notes from Kindle notebook pages
- **`readwise-scraper.ts`**: Example scraper for Readwise pages (for ThinkInk)

### Key Interfaces

```typescript
interface BaseScraper {
  name: string;
  description: string;
  canHandle(url: string): boolean;
  scrape(): Promise<ScraperResult>;
}
```

## Adding a New Scraper

To add support for a new reading platform, follow these steps:

### 1. Create a New Scraper Class

Create a new file in the `scrapers` directory (e.g., `my-platform-scraper.ts`):

```typescript
import { BaseScraper, ScraperResult, BookData, Highlight } from './types';

export class MyPlatformScraper implements BaseScraper {
  name = 'My Platform Scraper';
  description = 'Extracts highlights and notes from My Platform pages';

  canHandle(url: string): boolean {
    return url.includes('myplatform.com') || 
           url.includes('app.myplatform.com');
  }

  async scrape(): Promise<ScraperResult> {
    try {
      // Get current tab
      const tabs = await new Promise<chrome.tabs.Tab[]>((resolve) => {
        chrome.tabs.query({ active: true, currentWindow: true }, resolve);
      });
      const currentTab = tabs[0];
      
      if (!currentTab?.id) {
        return {
          success: false,
          error: 'No active tab found'
        };
      }

      // Inject content script to extract highlights
      const results = await chrome.scripting.executeScript({
        target: { tabId: currentTab.id },
        func: this.extractData
      });

      if (results && results[0]?.result) {
        const bookData = results[0].result as BookData;
        bookData.source = 'myplatform';
        
        return {
          success: true,
          data: bookData
        };
      }

      return {
        success: false,
        error: 'No data extracted'
      };

    } catch (error) {
      console.error('My Platform scraping error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private extractData(): BookData {
    const bookData: BookData = {
      title: '',
      author: '',
      highlights: [],
      notes: [],
      url: window.location.href,
      pageTitle: document.title,
      source: 'myplatform'
    };

    // Extract book information
    const bookTitleElement = document.querySelector('.book-title, h1');
    if (bookTitleElement) {
      bookData.title = bookTitleElement.textContent?.trim() || '';
    }

    const authorElement = document.querySelector('.author');
    if (authorElement) {
      bookData.author = authorElement.textContent?.trim() || '';
    }

    // Extract highlights
    const highlightElements = document.querySelectorAll('.highlight, .quote');
    
    highlightElements.forEach((highlightElement) => {
      const text = highlightElement.textContent?.trim();
      if (text) {
        const highlightData: Highlight = {
          text: text,
          location: '',
          type: 'highlight',
          color: 'unknown',
          note: ''
        };

        // Look for associated notes
        const noteElement = highlightElement.querySelector('.note');
        if (noteElement) {
          const noteText = noteElement.textContent?.trim();
          if (noteText) {
            highlightData.note = noteText;
          }
        }

        bookData.highlights.push(highlightData);
      }
    });

    // Extract standalone notes
    const noteElements = document.querySelectorAll('.note:not(.highlight .note)');
    
    noteElements.forEach((noteElement) => {
      const text = noteElement.textContent?.trim();
      if (text) {
        bookData.notes.push({
          text: text,
          location: '',
          type: 'note',
          header: ''
        });
      }
    });

    return bookData;
  }
}
```

### 2. Register the Scraper

Add your new scraper to the `ScraperManager` constructor in `scraper-manager.ts`:

```typescript
import { MyPlatformScraper } from './my-platform-scraper';

constructor() {
  // Register all available scrapers
  this.registerScraper(new KindleScraper());
  this.registerScraper(new ReadwiseScraper());
  this.registerScraper(new MyPlatformScraper()); // Add your new scraper
}
```

### 3. Export the Scraper

Add the export to `index.ts`:

```typescript
export * from './types';
export * from './kindle-scraper';
export * from './readwise-scraper';
export * from './my-platform-scraper'; // Add your new scraper
export * from './scraper-manager';
```

## How It Works

1. **Detection**: The `ScraperManager` checks all registered scrapers to see which ones can handle the current URL
2. **Selection**: The first available scraper is selected for extraction
3. **Execution**: The selected scraper injects a content script into the page to extract data
4. **Processing**: The extracted data is standardized into the `BookData` format
5. **Result**: The data is returned with success/error status

## Data Structure

All scrapers must return data in the standardized `BookData` format:

```typescript
interface BookData {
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
```

### Enhanced Metadata Extraction

The Kindle scraper now extracts additional metadata from the page:

- **Total Highlights Count**: Number of highlights in the entire book
- **Total Notes Count**: Number of notes in the entire book  
- **Last Accessed Date**: When the book was last accessed
- **Book Cover URL**: URL to the book cover image
- **Highlight Colors**: Yellow, Pink, Blue, Orange highlights are properly identified
- **Location Information**: Page/location numbers for each highlight/note

## Best Practices

1. **URL Detection**: Use specific URL patterns to avoid false positives
2. **Error Handling**: Always handle errors gracefully and return meaningful error messages
3. **Selectors**: Use multiple CSS selectors to handle different page layouts
4. **Testing**: Test your scraper on various page formats and edge cases
5. **Documentation**: Add comments explaining the extraction logic for complex pages

## Example: Adding Readwise Support

The `readwise-scraper.ts` file demonstrates how to add support for a new platform for ThinkInk. It shows:

- How to detect Readwise URLs
- How to extract book information
- How to find highlights and notes using CSS selectors
- How to handle different page layouts
- How to structure the extracted data

This modular approach makes it easy to add support for new reading platforms without modifying the core application logic. 