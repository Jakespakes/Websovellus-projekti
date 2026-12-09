import { createContext, useContext, useEffect, useState } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
        try {
            const response = await axios.get('/api/auth/profile',
              {
            withCredentials: true
            });
            setUser(response.data.user ?? response.data);
        } catch (err) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    }

    fetchUser();
  }, []);

  async function login(email, password) {
    const response = await axios.post(
        '/api/auth/login',
        { email, password },
        { withCredentials: true }
    );

    setUser(response.data.user);
    console.log(response.data.user)
    return response.data;
  }

  async function register(username, email, password) {
    const response = await axios.post(
        '/api/auth/register',
        { username, email, password },
        { withCredentials: true }
    );

    return response.data;
  }

  async function logout() {
    await axios.post('/api/auth/logout', 
      {},
      {
        withCredentials: true
      });
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() { 
  return useContext(AuthContext); 
}
