import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getCsrfCookie } from './api';

// Keeps "who is logged in?" in one place so every page can read it.
// The truth about the user is on the SERVER (session cookie). React only displays it.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Ask the server who we are (401 = nobody is logged in).
  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get('/api/user');
      setUser(data);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function login(email, password) {
    await getCsrfCookie();
    const { data } = await api.post('/login', { email, password });
    setUser(data);
  }

  async function register(form) {
    await getCsrfCookie();
    const { data } = await api.post('/register', form);
    setUser(data);
  }

  async function logout() {
    await api.post('/logout');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
