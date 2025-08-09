import { BaseScraper, ScraperResult, BookData, Highlight } from './types';

export class ReadwiseScraper implements BaseScraper {
  name = 'ThinkInk Readwise Scraper';
  description = 'Extracts highlights and notes from Readwise pages for ThinkInk';

  canHandle(url: string): boolean {
    return url.includes('readwise.io') || 
           url.includes('readwise.com') ||
           url.includes('app.readwise.io');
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
        func: this.extractReadwiseData
      });

      if (results && results[0]?.result) {
        const bookData = results[0].result as BookData;
        bookData.source = 'readwise';
        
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
      console.error('ThinkInk Readwise scraping error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private extractReadwiseData(): BookData {
    const bookData: BookData = {
      title: '',
      author: '',
      highlights: [],
      notes: [],
      url: window.location.href,
      pageTitle: document.title,
      source: 'readwise'
    };

    // Extract book information from Readwise
    const bookTitleElement = document.querySelector('.book-title, h1, .title');
    if (bookTitleElement) {
      bookData.title = bookTitleElement.textContent?.trim() || '';
    }

    const authorElement = document.querySelector('.author, .book-author');
    if (authorElement) {
      bookData.author = authorElement.textContent?.trim() || '';
    }

    // Extract highlights from Readwise
    const highlightElements = document.querySelectorAll('.highlight, .quote, [data-testid="highlight"]');
    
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
        const noteElement = highlightElement.querySelector('.note, .annotation');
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
    const noteElements = document.querySelectorAll('.note:not(.highlight .note), .annotation:not(.highlight .annotation)');
    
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