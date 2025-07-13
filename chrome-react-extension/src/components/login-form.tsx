import React, { useState } from 'react';
import { Button } from '../../../components/ui/button';
import { Input } from '../../../components/ui/input';
import { LoginFormProps } from '../types';

interface LoginFormExtendedProps extends LoginFormProps {
  onBack: () => void;
}

export const LoginForm: React.FC<LoginFormExtendedProps> = ({ onLogin, error, onBack }) => {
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