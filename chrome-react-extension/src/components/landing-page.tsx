import React from 'react';
import { Button } from '../../../components/ui/button';
import { BookOpen, Sparkles, ArrowRight, Zap } from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
  return (
    <div className="w-full max-w-sm mx-auto text-center">
      <div className="mb-6">
        <div className="flex justify-center mb-4">
          <BookOpen className="w-12 h-12 text-accent mx-auto" />
        </div>
        <h2 className="text-xl font-semibold mb-2 text-foreground tracking-tight">Never Forget What You Read</h2>
        <p className="text-sm text-muted-foreground mb-6 font-light">
          Capture, organize, and review your reading highlights with AI-powered insights.
        </p>
      </div>

      <div className="space-y-3 mb-6">
        <div className="flex items-center gap-3 text-sm">
          <Sparkles className="h-4 w-4 text-accent" />
          <span className="text-left">Highlight text on any webpage</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Zap className="h-4 w-4 text-accent" />
          <span className="text-left">Save to your personal library</span>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <BookOpen className="h-4 w-4 text-accent" />
          <span className="text-left">Access highlights anywhere</span>
        </div>
      </div>

      <Button onClick={onGetStarted} className="w-full h-10 bg-accent text-white hover:bg-accent/90 transition">
        Get Started
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </div>
  );
}; 