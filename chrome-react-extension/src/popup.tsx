import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { supabase } from './supabase';
import { LoginFormProps, MainInterfaceProps, User } from './types';

const LoginForm: React.FC<LoginFormProps> = ({ onLogin, error }) => {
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
    <div>
      <h3>Login</h3>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              boxSizing: 'border-box'
            }}
          />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '8px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              boxSizing: 'border-box'
            }}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            background: '#007cba',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: loading ? 'not-allowed' : 'pointer'
          }}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
        {error && (
          <div style={{ color: 'red', fontSize: '12px', marginTop: '5px' }}>
            {error}
          </div>
        )}
      </form>
    </div>
  );
};

const MainInterface: React.FC<MainInterfaceProps> = ({ onLogout }) => {
  const handleMainAction = (): void => {
    alert('Main action clicked!');
  };

  return (
    <div>
      <h3>Welcome!</h3>
      <button
        onClick={handleMainAction}
        style={{
          width: '100%',
          padding: '10px',
          background: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          marginBottom: '10px'
        }}
      >
        Click Me
      </button>
      <button
        onClick={onLogout}
        style={{
          width: '100%',
          padding: '10px',
          background: '#dc3545',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}
      >
        Logout
      </button>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async (): Promise<void> => {
    const session = await supabase.getSession();
    if (session) {
      setUser(session.user);
    }
    setLoading(false);
  };

  const handleLogin = async (email: string, password: string): Promise<void> => {
    setError('');
    const { data, error } = await supabase.signIn(email, password);
    
    if (error) {
      setError(error);
    } else if (data) {
      setUser(data.user);
    }
  };

  const handleLogout = async (): Promise<void> => {
    await supabase.signOut();
    setUser(null);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      {user ? (
        <MainInterface onLogout={handleLogout} />
      ) : (
        <LoginForm onLogin={handleLogin} error={error} />
      )}
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}