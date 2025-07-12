import { AuthResponse, Session } from './types';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

class SupabaseClient {
  private baseUrl: string;
  private apiKey: string;

  constructor() {
    this.baseUrl = SUPABASE_URL;
    this.apiKey = SUPABASE_ANON_KEY;
  }

  async signIn(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await fetch(`${this.baseUrl}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': this.apiKey,
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        await this.storeSession(data);
        return { data, error: null };
      } else {
        return { data: null, error: data.error_description || 'Login failed' };
      }
    } catch (error) {
      return { data: null, error: 'Network error' };
    }
  }

  async storeSession(session: Session): Promise<void> {
    await chrome.storage.local.set({ session });
  }

  async getSession(): Promise<Session | null> {
    const result = await chrome.storage.local.get(['session']);
    return result.session || null;
  }

  async signOut(): Promise<void> {
    await chrome.storage.local.remove(['session']);
  }
}

export const supabase = new SupabaseClient();