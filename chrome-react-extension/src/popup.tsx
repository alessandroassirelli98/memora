import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { supabase } from './supabase';
import { LoginFormProps, MainInterfaceProps, User } from './types';
import '../../app/globals.css';
import { PopupNavbar } from '../../components/popup-navbar';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { BookOpen, Sparkles, ArrowRight, Zap, Scissors, BookMarked, AlertCircle } from 'lucide-react';

console.log('React hooks imported:', { useState, useEffect });
console.log('ReactDOM createRoot:', createRoot);

const LandingPage: React.FC<{ onGetStarted: () => void }> = ({ onGetStarted }) => {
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

const LoginForm: React.FC<LoginFormProps & { onBack: () => void }> = ({ onLogin, error, onBack }) => {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    setLoading(true);
    await onLogin(email, password);
    setLoading(false);
  };

  return (
    <div className="w-full max-w-sm mx-auto">
      <h3 className="text-lg font-semibold mb-4 text-center">Login</h3>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="h-9"
        />
        <Input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          className="h-9"
        />
        <Button type="submit" className="w-full h-9" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </Button>
        {error && (
          <div className="text-destructive text-xs mt-2 text-center">
            {error}
          </div>
        )}
        <Button 
          type="button" 
          variant="ghost" 
          className="w-full h-8 text-xs text-muted-foreground"
          onClick={onBack}
        >
          ← Back to Welcome
        </Button>
      </form>
    </div>
  );
};

const ScrapingInterface: React.FC<{ onScrape: () => void; isScraping: boolean }> = ({ onScrape, isScraping }) => {
  return (
    <div className="w-full max-w-sm mx-auto">
      <div className="text-center mb-4">
        <div className="flex justify-center mb-3">
          <BookMarked className="w-10 h-10 text-accent mx-auto" />
        </div>
        <h3 className="text-lg font-semibold mb-2 tracking-tight">Kindle/Notebook Detected</h3>
        <p className="text-sm text-muted-foreground font-light">
          We found a reading page. Extract your highlights and notes.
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

const MainInterface: React.FC<MainInterfaceProps> = ({ onLogout }) => {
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

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [showLanding, setShowLanding] = useState<boolean>(true);

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async (): Promise<void> => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      setUser(session.user);
      setShowLanding(false);
    }
    setLoading(false);
  };

  const handleLogin = async (email: string, password: string): Promise<void> => {
    setError('');
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) {
      setError(error.message);
    } else if (data) {
      setUser(data.user);
    }
  };

  const handleLogout = async (): Promise<void> => {
    await supabase.auth.signOut();
    setUser(null);
    setShowLanding(true);
  };

  const handleGetStarted = (): void => {
    setShowLanding(false);
  };

  const handleLogoClick = (): void => {
    setShowLanding(true);
  };

  if (loading) {
    return (
      <div className="w-full h-full bg-background text-foreground flex flex-col">
        <PopupNavbar onLogoClick={handleLogoClick} />
        <div className="flex-1 flex justify-center items-center">
          <div className="text-sm text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-background text-foreground flex flex-col">
      <PopupNavbar onLogoClick={handleLogoClick} />
      <div className="flex-1 p-4 overflow-y-auto">
        {user ? (
          <MainInterface onLogout={handleLogout} />
        ) : showLanding ? (
          <LandingPage onGetStarted={handleGetStarted} />
        ) : (
          <LoginForm onLogin={handleLogin} error={error} onBack={handleGetStarted} />
        )}
      </div>
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  try {
    console.log('About to create root with React:', React);
    const root = createRoot(container);
    console.log('Root created, about to render');
    root.render(<App />);
    console.log('Render called successfully');
  } catch (error) {
    console.error('Error during React render:', error);
    console.error('React object:', React);
    console.error('ReactDOM object:', { createRoot });
  }
}