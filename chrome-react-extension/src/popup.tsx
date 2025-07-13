import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { supabase } from './supabase';
import { User } from './types';
import '../../app/globals.css';
import { PopupNavbar } from '../../components/popup-navbar';
import { LandingPage, LoginForm, MainInterface } from './components';

console.log('React hooks imported:', { useState, useEffect });
console.log('ReactDOM createRoot:', createRoot);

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
    // If user is logged in, log them out first
    if (user) {
      handleLogout();
    } else {
      setShowLanding(true);
    }
  };

  const handleSignIn = (): void => {
    setShowLanding(false);
  };

  const handleNavbarLogout = (): void => {
    // Log out the user and show landing page
    handleLogout();
  };

  if (loading) {
    return (
      <div className="w-full h-full bg-background text-foreground flex flex-col">
        <PopupNavbar onLogoClick={handleLogoClick} onSignIn={handleSignIn} onLogout={handleNavbarLogout} />
        <div className="flex-1 flex justify-center items-center">
          <div className="text-sm text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-background text-foreground flex flex-col">
      <PopupNavbar onLogoClick={handleLogoClick} onSignIn={handleSignIn} onLogout={handleNavbarLogout} />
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