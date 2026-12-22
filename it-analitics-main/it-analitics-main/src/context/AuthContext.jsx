import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { fetchUserProfile } from '../lib/supabaseSync';

const AuthContext = createContext({
  user: null,
  profile: null,
  session: null,
  loading: true,
  isConfigured: false,
  signUp: async () => {},
  signIn: async () => {},
  signOut: async () => {},
  refreshProfile: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (userId) => {
    if (!userId) {
      setProfile(null);
      return;
    }
    const prof = await fetchUserProfile(userId);
    if (prof && prof.status === 'suspended') {
      await supabase?.auth.signOut();
      setUser(null);
      setSession(null);
      setProfile(null);
      throw new Error('Acesso revogado/suspenso pelo Administrador do sistema.');
    }
    setProfile(prof || { role: 'admin', status: 'active' });
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      const savedUser = localStorage.getItem('local_auth_user');
      const savedProf = localStorage.getItem('local_auth_profile');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
          setProfile(savedProf ? JSON.parse(savedProf) : { role: 'admin', status: 'active' });
        } catch (e) {
          console.error('Erro ao ler sessão local', e);
        }
      }
      setLoading(false);
      return;
    }

    // Carregar sessão existente do Supabase
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        try {
          await loadProfile(session.user.id);
        } catch (e) {
          console.error(e);
        }
      }
      setLoading(false);
    });

    // Escutar mudanças de autenticação (login, logout, refresh token)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          try {
            await loadProfile(session.user.id);
          } catch (e) {
            console.error(e);
          }
        } else {
          setProfile(null);
        }
        setLoading(false);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async ({ email, password, fullName, role = 'manager' }) => {
    if (!supabase) {
      throw new Error('O banco de dados Supabase não está configurado. Verifique as chaves VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.');
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role: role,
        },
      },
    });
    if (error) throw error;
    return data;
  };

  const signIn = async ({ email, password }) => {
    if (!supabase) {
      throw new Error('O banco de dados Supabase não está conectado. Adicione as chaves VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      throw new Error('Email ou senha incorretos. Verifique suas credenciais de acesso.');
    }

    if (data.user) {
      await loadProfile(data.user.id);
    }
    return data;
  };

  const signOut = async () => {
    localStorage.removeItem('local_auth_user');
    localStorage.removeItem('local_auth_profile');
    if (supabase) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        console.error(e);
      }
    }
    setUser(null);
    setProfile(null);
    setSession(null);
  };

  const refreshProfile = async () => {
    if (user && supabase) {
      await loadProfile(user.id);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        session,
        loading,
        isConfigured: isSupabaseConfigured,
        signUp,
        signIn,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
