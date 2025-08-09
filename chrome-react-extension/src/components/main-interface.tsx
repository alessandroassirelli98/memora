import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/ui/button';
import { AlertCircle } from 'lucide-react';
import { MainInterfaceProps } from '../types';
import { ScrapingInterface } from './scraping-interface';
import { ScraperManager } from '../scrapers';
import { DatabaseService } from '../services/database-service';

export const MainInterface: React.FC<MainInterfaceProps> = ({ onLogout }) => {
  const [currentTab, setCurrentTab] = useState<chrome.tabs.Tab | null>(null);
  const [isScrapablePage, setIsScrapablePage] = useState<boolean>(false);
  const [isScraping, setIsScraping] = useState<boolean>(false);
  const [scraperManager] = useState(() => new ScraperManager());
  const [databaseService] = useState(() => new DatabaseService());

  useEffect(() => {
    // Get current tab information
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      setCurrentTab(tab);
      
      // Check if it's a scrapable page
      const url = tab.url || '';
      const availableScrapers = scraperManager.getScrapers().filter(scraper => scraper.canHandle(url));
      setIsScrapablePage(availableScrapers.length > 0);
    });
  }, [scraperManager]);

  const handleScrape = async (): Promise<void> => {
    setIsScraping(true);
    
    try {
      if (!currentTab?.url) {
        throw new Error('No active tab URL found');
      }

      // Use the scraper manager to handle the extraction
      const result = await scraperManager.scrape(currentTab.url);
      
      if (result.success && result.data) {
        const bookData = result.data;
        console.log('Extracted book data:', bookData);
        
        try {
          // Save the data to the database
          const saveResult = await databaseService.saveBookData(bookData);
          
          let summary = `Extraction completed!\n\nBook: ${bookData.title}\nAuthor: ${bookData.author}\nNew Highlights: ${saveResult.highlightsCount}\nNew Notes: ${saveResult.notesCount}`;
          
          // Add information about skipped items
          if (saveResult.skippedHighlights > 0 || saveResult.skippedNotes > 0) {
            summary += `\nSkipped (already exist): ${saveResult.skippedHighlights} highlights, ${saveResult.skippedNotes} notes`;
          }
          
          summary += `\nSource: ${bookData.source}`;
          
          // Add metadata if available
          if (bookData.metadata) {
            if (bookData.metadata.totalHighlights !== undefined) {
              summary += `\nTotal highlights in book: ${bookData.metadata.totalHighlights}`;
            }
            if (bookData.metadata.totalNotes !== undefined) {
              summary += `\nTotal notes in book: ${bookData.metadata.totalNotes}`;
            }
            if (bookData.metadata.lastAccessed) {
              summary += `\nLast accessed: ${bookData.metadata.lastAccessed}`;
            }
          }
          
          summary += `\n\nBook ID: ${saveResult.bookId}`;
          summary += '\n\nData has been saved to your library!';
          alert(summary);
        } catch (dbError) {
          console.error('Database error:', dbError);
          alert(`Extraction completed but failed to save to database: ${dbError instanceof Error ? dbError.message : 'Unknown error'}`);
        }
      } else {
        throw new Error(result.error || 'Extraction failed');
      }
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
    } catch (error) {
      console.error('Scraping error:', error);
      alert(`Failed to extract highlights: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsScraping(false);
    }
  };

  const handleMainAction = (): void => {
    alert('Main action clicked!');
  };

  if (isScrapablePage) {
    return <ScrapingInterface onScrape={handleScrape} isScraping={isScraping} />;
  }

  return (
    <div className="w-full max-w-sm mx-auto">
      <h3 className="text-lg font-semibold mb-4 text-center tracking-tight">Welcome!</h3>
      
      {currentTab && (
        <div className="mb-4 p-3 bg-card border rounded-lg shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs font-medium">Current Page</span>
          </div>
          <p className="text-xs text-muted-foreground truncate">
            {currentTab.title || 'Unknown page'}
          </p>
        </div>
      )}
      
      <div className="space-y-3">
        <Button onClick={handleMainAction} className="w-full h-9" variant="default">
          Click Me
        </Button>
        <Button onClick={onLogout} className="w-full h-9" variant="destructive">
          Logout
        </Button>
      </div>
    </div>
  );
}; 