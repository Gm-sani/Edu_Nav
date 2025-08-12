import React, { createContext, useContext, useState, useEffect } from 'react';
import { useGetProfileQuery } from '../services/applicationsApi';
import { applicationsApi } from '../services/applicationsApi';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));

  // Preload profile data when user is logged in
  const { data: profileData } = useGetProfileQuery(undefined, {
    skip: !token,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [token]);

  useEffect(() => {
    // Update user data when profile is loaded
    if (profileData?.user) {
      setUser(profileData.user);
    }
  }, [profileData]);

  const login = (userData, userToken) => {
    // Clear any existing cache before setting new user
    setUser(null);
    setToken(null);
    
    // Clear RTK Query cache
    if (window.store) {
      window.store.dispatch(applicationsApi.util.resetApiState());
    }
    
    // Small delay to ensure cache is cleared
    setTimeout(() => {
      setUser(userData);
      setToken(userToken);
    }, 100);
  };

  const logout = () => {
    // Clear cache when logging out
    setUser(null);
    setToken(null);
    
    // Invalidate all cached data
    if (window.store) {
      window.store.dispatch(applicationsApi.util.resetApiState());
    }
  };

  const updateUser = (userData) => {
    setUser(userData);
  };

  const value = {
    user,
    token,
    login,
    logout,
    updateUser,
    isAuthenticated: !!token
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 