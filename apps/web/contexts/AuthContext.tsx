'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '../lib/auth';
import { useAuth } from '../lib/hooks';


interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: any;
  logout: () => Promise<void>;
}


const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  isLoading: true,
  user: null,
  logout: async () => {},
});


export const useAuthContext = () => useContext(AuthContext);


export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [isInitialized, setIsInitialized] = useState(false);

  
  useEffect(() => {
    
    setIsInitialized(true);
  }, []);

  
  const logout = async () => {
    try {
      await authService.logout();
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  
  const isPublicPage =
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/' ||
    pathname?.startsWith('/_');

  
  useEffect(() => {
    if (isInitialized && !isLoading && !isAuthenticated && !isPublicPage) {
      router.push('/login');
    }
  }, [isInitialized, isLoading, isAuthenticated, isPublicPage, router]);

  
  useEffect(() => {
    if (isInitialized && !isLoading && isAuthenticated &&
      (pathname === '/login' || pathname === '/register')) {
      router.push('/dashboard');
    }
  }, [isInitialized, isLoading, isAuthenticated, pathname, router]);

  
  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isLoading: isLoading || !isInitialized,
        user,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};