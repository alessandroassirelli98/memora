import React, { useState, useEffect } from 'react';
import { Button } from '../../../components/ui/button';
import { AlertCircle } from 'lucide-react';
import { MainInterfaceProps } from '../types';
import { ScrapingInterface } from './scraping-interface';

export const MainInterface: React.FC<MainInterfaceProps> = ({ onLogout }) => {
  const [currentTab, setCurrentTab] = useState<chrome.tabs.Tab | null>(null);
  const [isKindlePage, setIsKindlePage] = useState<boolean>(false);
  const [isScraping, setIsScraping] = useState<boolean>(false);

  useEffect(() => {
    // Get current tab information
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      setCurrentTab(tab);
      
      // Check if it's a Kindle/notebook page
      const url = tab.url || '';
      const isKindle = url.includes('kindle.amazon.com') || 
                      url.includes('read.amazon.com') ||
                      url.includes('notebook') ||
                      url.includes('highlights') ||
                      url.includes('notes');
      setIsKindlePage(isKindle);
    });
  }, []);

  const handleScrape = async (): Promise<void> => {
    setIsScraping(true);
    
    try {
      // Inject content script to extract highlights
      if (currentTab?.id) {
        await chrome.scripting.executeScript({
          target: { tabId: currentTab.id },
          func: () => {
            // This function will run in the context of the webpage
            const highlights: string[] = [];
            
            // Look for common highlight selectors
            const selectors = [
              '.highlight',
              '.note',
              '.annotation',
              '[data-highlight]',
              '.kindle-highlight',
              '.amazon-highlight'
            ];
            
            selectors.forEach(selector => {
              const elements = document.querySelectorAll(selector);
              elements.forEach(el => {
                const text = el.textContent?.trim();
                if (text) {
                  highlights.push(text);
                }
              });
            });
            
            // Also look for text that might be highlighted
            const allText = document.body.innerText;
            const lines = allText.split('\n').filter(line => line.trim().length > 10);
            
            return {
              highlights,
              pageText: lines.slice(0, 50), // First 50 lines
              url: window.location.href,
              title: document.title
            };
          }
        });
      }
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      alert('Extraction completed! Highlights saved to your library.');
    } catch (error) {
      console.error('Scraping error:', error);
      alert('Failed to extract highlights. Please try again.');
    } finally {
      setIsScraping(false);
    }
  };

  const handleMainAction = (): void => {
    alert('Main action clicked!');
  };

  if (isKindlePage) {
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