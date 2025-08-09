import { BaseScraper, ScraperResult, BookData, Highlight } from './types';
import { DatabaseService } from '../services/database-service';

export class KindleScraper implements BaseScraper {
  name = 'Kindle Scraper';
  description = 'Extracts highlights and notes from Kindle notebook pages';

  canHandle(url: string): boolean {
    return url.includes('kindle.amazon.com') || 
           url.includes('read.amazon.com') ||
           url.includes('notebook') ||
           url.includes('highlights') ||
           url.includes('notes');
  }

  async scrape(): Promise<ScraperResult> {
    try {
      console.log('KindleScraper.scrape() called');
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
        func: this.extractKindleData
      });

      if (results && results[0]?.result) {
        const bookData = results[0].result as BookData;
        bookData.source = 'kindle';

        // --- DB Sync Logic ---
        console.log('Before DB logic');
        const db = new DatabaseService();
        const books = await db.getBooks();
        const existingBook = books.find(
          b => b.title === bookData.title && b.author === bookData.author
        );
        let bookId: string;
        if (existingBook) {
          bookId = existingBook.id!;
          // Always attempt to add all highlights from the page
          const toAdd = bookData.highlights.map(h => ({
            ...h,
            book_id: bookId,
            user_id: existingBook.user_id,
            color: h.color || 'yellow',
          }));
          // Print highlights to be added
          console.log('Highlights to add:', toAdd);
          if (toAdd.length > 0) {
            await db.addHighlights(toAdd);
          }
          // Optionally, update book metadata
          await db.saveBookData({ ...bookData, highlights: [], notes: [] });
        } else {
          // Book does not exist, insert book and all highlights
          await db.saveBookData(bookData);
        }
        console.log('After DB logic');
        // --- End DB Sync Logic ---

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
      console.error('Kindle scraping error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private extractKindleData(): BookData {
    const bookData: BookData = {
      title: '',
      author: '',
      highlights: [],
      notes: [],
      url: window.location.href,
      pageTitle: document.title,
      source: 'kindle'
    };

    // Extract book information
    const bookTitleElement = document.querySelector('h3.a-color-base.kp-notebook-selectable.kp-notebook-metadata');
    if (bookTitleElement) {
      bookData.title = bookTitleElement.textContent?.trim() || '';
    }

    const authorElement = document.querySelector('p.a-spacing-none.a-spacing-top-micro.a-size-base.a-color-secondary.kp-notebook-selectable.kp-notebook-metadata');
    if (authorElement) {
      bookData.author = authorElement.textContent?.trim() || '';
    }

    // Extract metadata about highlights and notes counts
    const highlightsCountElement = document.querySelector('#kp-notebook-highlights-count');
    const notesCountElement = document.querySelector('#kp-notebook-notes-count');
    const lastAccessedElement = document.querySelector('#kp-notebook-annotated-date');
    const bookCoverElement = document.querySelector('.kp-notebook-cover-image-border');
    
    bookData.metadata = {};
    
    if (highlightsCountElement && highlightsCountElement.textContent && highlightsCountElement.textContent !== '--') {
      const count = parseInt(highlightsCountElement.textContent);
      if (!isNaN(count)) {
        bookData.metadata.totalHighlights = count;
      }
    }
    
    if (notesCountElement && notesCountElement.textContent && notesCountElement.textContent !== '--') {
      const count = parseInt(notesCountElement.textContent);
      if (!isNaN(count)) {
        bookData.metadata.totalNotes = count;
      }
    }
    
    if (lastAccessedElement) {
      bookData.metadata.lastAccessed = lastAccessedElement.textContent?.trim();
    }
    
    if (bookCoverElement) {
      bookData.metadata.bookCoverUrl = (bookCoverElement as HTMLImageElement).src;
    }

    // Extract highlights and notes
    const annotationElements = document.querySelectorAll('[id^="QTNFNktRVldNOUs4TTY6QjBDVzFHTjc0UDox"]');
    
                annotationElements.forEach((annotationElement) => {
              const highlightElement = annotationElement.querySelector('.kp-notebook-highlight');
              const noteElement = annotationElement.querySelector('.kp-notebook-note:not(.aok-hidden)');
              const locationElement = annotationElement.querySelector('#kp-annotation-location');
              const headerElement = annotationElement.querySelector('#annotationHighlightHeader, #annotationNoteHeader');
              
              if (highlightElement) {
                const highlightText = highlightElement.querySelector('#highlight')?.textContent?.trim();
                const location = locationElement?.getAttribute('value');
                const headerText = headerElement?.textContent?.trim();
                
                if (highlightText) {
                  // Extract color and type from header text
                  let color = 'unknown';
                  let highlightType = 'highlight';
                  
                  if (headerText) {
                    if (headerText.includes('Yellow highlight')) {
                      color = 'yellow';
                    } else if (headerText.includes('Pink highlight')) {
                      color = 'pink';
                    } else if (headerText.includes('Blue highlight')) {
                      color = 'blue';
                    } else if (headerText.includes('Orange highlight')) {
                      color = 'orange';
                    }
                    
                    if (headerText.includes('highlight')) {
                      highlightType = 'highlight';
                    } else if (headerText.includes('Note')) {
                      highlightType = 'note';
                    }
                  }
                  
                  const highlightData: Highlight = {
                    text: highlightText,
                    location: location || '',
                    type: highlightType as 'highlight' | 'note',
                    color: color,
                    note: ''
                  };

                  // Check if there's an associated note
                  if (noteElement && !noteElement.classList.contains('aok-hidden')) {
                    const noteText = noteElement.querySelector('#note')?.textContent?.trim();
                    if (noteText) {
                      highlightData.note = noteText;
                    }
                  }

                  bookData.highlights.push(highlightData);
                }
              } else if (noteElement && !noteElement.classList.contains('aok-hidden')) {
                // Standalone note without highlight
                const noteText = noteElement.querySelector('#note')?.textContent?.trim();
                const location = locationElement?.getAttribute('value');
                const headerText = headerElement?.textContent?.trim();
                
                if (noteText) {
                  bookData.notes.push({
                    text: noteText,
                    location: location || '',
                    type: 'note',
                    header: headerText || ''
                  });
                }
              }
            });

    // Also try alternative selectors for different Kindle page formats
    const alternativeHighlights = document.querySelectorAll('.kp-notebook-highlight');
    if (alternativeHighlights.length > 0 && bookData.highlights.length === 0) {
      alternativeHighlights.forEach((highlightEl) => {
        const text = highlightEl.textContent?.trim();
        if (text) {
          bookData.highlights.push({
            text: text,
            location: '',
            type: 'highlight',
            color: 'unknown',
            note: ''
          });
        }
      });
    }

    return bookData;
  }
} 