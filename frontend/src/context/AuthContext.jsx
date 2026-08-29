import { createContext, useEffect, useState, useCallback } from 'react';
import {
  login as loginRequest,
  signup as signupRequest,
  logout as logoutRequest,
  fetchCurrentUser,
  refreshAccessToken,
} from '../services/authService';
import { ACCESS_TOKEN_KEY } from '../utils/constants';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // true while we check for an existing session
  const [authError, setAuthError] = useState(null);

  // On first load, try to silently restore a session using the refresh
  // cookie (if the user has one from a previous visit).
  useEffect(() => {
    const bootstrapSession = async () => {
      const existingToken = localStorage.getItem(ACCESS_TOKEN_KEY);
      try {
        if (existingToken) {
          const currentUser = await fetchCurrentUser();
          setUser(currentUser);
        } else {
          const { user: refreshedUser, accessToken } = await refreshAccessToken();
          localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
          setUser(refreshedUser);
        }
      } catch (error) {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapSession();
  }, []);

  const login = useCallback(async (credentials) => {
    setAuthError(null);
    try {
      const { user: loggedInUser, accessToken } = await loginRequest(credentials);
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      setUser(loggedInUser);
      return loggedInUser;
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed, please try again';
      setAuthError(message);
      throw new Error(message);
    }
  }, []);

  const signup = useCallback(async (details) => {
    setAuthError(null);
    try {
      const { user: newUser, accessToken } = await signupRequest(details);
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
      setUser(newUser);
      return newUser;
    } catch (error) {
      const message = error.response?.data?.message || 'Signup failed, please try again';
      setAuthError(message);
      throw new Error(message);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } catch (error) {
      // even if the server call fails, clear local state so the UI is consistent
    } finally {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      setUser(null);
    }
  }, []);

  const value = {
    user,
    isAuthenticated: !!user,
    isLoading,
    authError,
    login,
    signup,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
