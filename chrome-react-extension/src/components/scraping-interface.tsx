import React from 'react';
import { Button } from '../../../components/ui/button';
import { BookMarked, Scissors, BookOpen, Zap } from 'lucide-react';

interface ScrapingInterfaceProps {
  onScrape: () => void;
  isScraping: boolean;
}

export const ScrapingInterface: React.FC<ScrapingInterfaceProps> = ({ onScrape, isScraping }) => {
  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="text-center mb-4">
        <div className="flex justify-center mb-3">
          <BookMarked className="w-10 h-10 text-accent mx-auto" />
        </div>
        <h3 className="text-lg font-semibold mb-2 tracking-tight">Reading Page Detected</h3>
        <p className="text-sm text-muted-foreground font-light">
          We found a supported reading page. Extract your highlights and notes.
        </p>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <Scissors className="h-4 w-4 text-accent" />
          <span>Extract highlights and notes</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <BookOpen className="h-4 w-4 text-accent" />
          <span>Save to your library</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Zap className="h-4 w-4 text-accent" />
          <span>Organize by book/topic</span>
        </div>
      </div>

      <Button 
        onClick={onScrape} 
        disabled={isScraping}
        className="w-full h-10 bg-accent text-white hover:bg-accent/90 transition"
      >
        {isScraping ? (
          <>
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            Extracting...
          </>
        ) : (
          <>
            <Scissors className="mr-2 h-4 w-4" />
            Start Extraction
          </>
        )}
      </Button>
    </div>
  );
}; 