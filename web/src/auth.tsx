import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { api, getToken, setToken, User } from './api';

type AuthValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
  }) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
};

const AuthContext = createContext<AuthValue>(null!);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Restaure la session au démarrage : un jeton périmé ne doit pas bloquer l'app.
  useEffect(() => {
    if (!getToken()) return setLoading(false);
    api
      .get<User>('/auth/me')
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const handle = async (promise: Promise<{ user: User; token: string }>) => {
    const { user, token } = await promise;
    setToken(token);
    setUser(user);
    return user;
  };

  const value: AuthValue = {
    user,
    loading,
    login: (email, password) => handle(api.post('/auth/login', { email, password })),
    register: (data) => handle(api.post('/auth/register', data)),
    logout: () => {
      setToken(null);
      setUser(null);
    },
    refresh: async () => {
      if (getToken()) setUser(await api.get<User>('/auth/me'));
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
