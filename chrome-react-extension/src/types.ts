export interface User {
  id: string;
  email: string;
  [key: string]: any;
}

export interface Session {
  access_token: string;
  refresh_token: string;
  user: User;
  expires_in: number;
  token_type: string;
}

export interface AuthResponse {
  data: Session | null;
  error: string | null;
}

export interface LoginFormProps {
  onLogin: (email: string, password: string) => Promise<void>;
  error: string;
}

export interface MainInterfaceProps {
  onLogout: () => Promise<void>;
}