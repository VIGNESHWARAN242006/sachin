import React, { createContext, useContext } from 'react';

interface User {
  id: number;
  name: string;
  email: string;
  level: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const MOCK_USER: User = {
  id: 1,
  name: 'Alex Learner',
  email: 'alex@gmail.com',
  level: 'University / Self-Taught'
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return (
    <AuthContext.Provider value={{ 
      user: MOCK_USER, 
      token: 'mock-token', 
      login: () => {}, 
      logout: () => {}, 
      isLoading: false 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
