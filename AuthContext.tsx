import React, { createContext, useContext, useState, useEffect } from 'react';

interface User {
  id: string;
  email: string;
  hallTicket: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isValidEmail: (email: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('attendance_user');
    return stored ? JSON.parse(stored) : null;
  });

  const isValidEmail = (email: string): boolean => {
    const pattern = /^[A-Za-z0-9]+@anurag\.edu\.in$/;
    return pattern.test(email);
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    if (!isValidEmail(email)) {
      return false;
    }

    // In a real Flask app, this would make an API call
    // For demo purposes, we'll simulate authentication
    const hallTicket = email.split('@')[0];
    const newUser = { id: hallTicket, email, hallTicket };
    
    setUser(newUser);
    localStorage.setItem('attendance_user', JSON.stringify(newUser));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('attendance_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isValidEmail }}>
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