import { BaseScraper, ScraperResult, BookData, Highlight } from './types';

export class ExampleScraper implements BaseScraper {
  name = 'Example Scraper';
  description = 'Example scraper for demonstration purposes';

  canHandle(url: string): boolean {
    // This is just an example - you would replace this with actual URL patterns
    return url.includes('example.com') || 
           url.includes('demo.reading-platform.com');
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
        func: this.extractExampleData
      });

      if (results && results[0]?.result) {
        const bookData = results[0].result as BookData;
        bookData.source = 'example';
        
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
      console.error('Example scraping error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private extractExampleData(): BookData {
    const bookData: BookData = {
      title: '',
      author: '',
      highlights: [],
      notes: [],
      url: window.location.href,
      pageTitle: document.title,
      source: 'example'
    };

    // Example: Extract book information
    // Replace these selectors with the actual selectors for your platform
    const bookTitleElement = document.querySelector('.book-title, .title, h1');
    if (bookTitleElement) {
      bookData.title = bookTitleElement.textContent?.trim() || '';
    }

    const authorElement = document.querySelector('.author, .book-author');
    if (authorElement) {
      bookData.author = authorElement.textContent?.trim() || '';
    }

    // Example: Extract highlights
    // Replace these selectors with the actual selectors for your platform
    const highlightElements = document.querySelectorAll('.highlight, .quote, .text-highlight');
    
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

    // Example: Extract standalone notes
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