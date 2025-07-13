// Chrome extension types
declare global {
  interface Window {
    chrome: typeof chrome;
  }
  
  namespace chrome {
    namespace tabs {
      interface Tab {
        id?: number;
        url?: string;
        title?: string;
      }
      
      function query(queryInfo: { active: boolean; currentWindow: boolean }, callback: (tabs: Tab[]) => void): void;
      function create(createProperties: { url: string }): Promise<Tab>;
    }
    
    namespace scripting {
      interface InjectionResult<T = any> {
        result: T;
      }
      
      function executeScript(injection: {
        target: { tabId: number };
        func: () => any;
      }): Promise<InjectionResult[]>;
    }
  }
}

export interface LoginFormProps {
  onLogin: (email: string, password: string) => Promise<void>;
  error: string;
}

export interface MainInterfaceProps {
  onLogout: () => Promise<void>;
}

export interface User {
  id: string;
  email?: string;
}