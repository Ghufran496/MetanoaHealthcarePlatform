import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate, useLocation } from 'react-router-dom';

interface User {
  id: string;
  email: string;
  name?: string;
  avatar?: string;
  role?: string;
  email_confirmed_at?: string;
  last_sign_in_at?: string;
  created_at?: string;
  updated_at?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  const checkAuth = async (): Promise<boolean> => {
    try {
      // Check if token exists in session storage
      const token = sessionStorage.getItem('access_token');
      
      if (!token) {
        setUser(null);
        return false;
      }

      // Verify token with Supabase
      const { data: { user: supabaseUser }, error } = await supabase.auth.getUser(token);
      
      if (error || !supabaseUser) {
        // Token is invalid, remove it
        sessionStorage.removeItem('access_token');
        setUser(null);
        return false;
      }

      // Set user data with complete information from API
      const userData: User = {
        id: supabaseUser.id,
        email: supabaseUser.email || '',
        name: supabaseUser.user_metadata?.name || supabaseUser.email?.split('@')[0] || 'User',
        avatar: supabaseUser.user_metadata?.avatar_url || undefined,
        role: supabaseUser.role,
        email_confirmed_at: supabaseUser.email_confirmed_at,
        last_sign_in_at: supabaseUser.last_sign_in_at,
        created_at: supabaseUser.created_at,
        updated_at: supabaseUser.updated_at,
      };
      
      setUser(userData);
      return true;
    } catch (error) {
      console.error('Auth check error:', error);
      sessionStorage.removeItem('access_token');
      setUser(null);
      return false;
    }
  };

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        console.error('Supabase error:', error);
        return { success: false, error: error.message };
      }

      if (data?.session?.access_token) {
        // Store token in session storage
        sessionStorage.setItem('access_token', data.session.access_token);

        // Set user data with complete information from API response
        const userData: User = {
          id: data.user.id,
          email: data.user.email || '',
          name: data.user.user_metadata?.name || data.user.email?.split('@')[0] || 'User',
          avatar: data.user.user_metadata?.avatar_url || undefined,
          role: data.user.role,
          email_confirmed_at: data.user.email_confirmed_at,
          last_sign_in_at: data.user.last_sign_in_at,
          created_at: data.user.created_at,
          updated_at: data.user.updated_at,
        };

        setUser(userData);
        return { success: true };
      }

      console.error('No session data received');
      return { success: false, error: 'No session data received' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  };

  const logout = async (): Promise<void> => {
    try {
      // Sign out from Supabase
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear session storage and user state
      sessionStorage.removeItem('access_token');
      setUser(null);
      navigate('/login');
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      const isAuthenticated = await checkAuth();

      // Only redirect to login if we're not already on the login page and not authenticated
      if (!isAuthenticated && location.pathname !== '/login') {
        navigate('/login', { state: { from: location } });
      }

      setLoading(false);
    };

    initializeAuth();
  }, [location.pathname]); // Add location.pathname as dependency to properly track route changes

  const value: AuthContextType = {
    user,
    loading,
    login,
    logout,
    checkAuth,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 