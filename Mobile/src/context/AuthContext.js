import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const savedToken = await AsyncStorage.getItem('token');

      if (userData && savedToken) {
        setUser(JSON.parse(userData));
        setToken(savedToken);
      } else {
        await AsyncStorage.multiRemove(['user', 'token']);
      }

    } catch (e) {
      console.error('Failed to load user', e);
    } finally {
      setLoading(false);
    }
  };

  const login = async (userData, authToken) => {
    await AsyncStorage.multiSet([
      ['user', JSON.stringify(userData)],
      ['token', authToken]
    ]);

    setUser(userData);
    setToken(authToken);
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['user', 'token']);

    setUser(null);
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      login,
      logout,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);