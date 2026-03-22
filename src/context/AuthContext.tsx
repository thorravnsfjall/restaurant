import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { Member } from '../types';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  member: Member | null;
  isAdmin: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null; isAdmin: boolean }>;
  signUp: (email: string, password: string, name: string, phone: string, birthday: string, referralCode: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  refreshMember: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function generateReferralCode(name: string): string {
  const base = name.replace(/\s+/g, '').toUpperCase().slice(0, 4);
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${base}${rand}`;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);

  const getIsAdmin = (u: User | null) =>
    u?.app_metadata?.is_admin === true;

  const isAdmin = getIsAdmin(user);

  const fetchMember = async (u: User) => {
    if (getIsAdmin(u)) {
      setMember(null);
      return;
    }
    const { data } = await supabase
      .from('members')
      .select('*')
      .eq('user_id', u.id)
      .maybeSingle();
    setMember(data);
  };

  const refreshMember = async () => {
    if (user) await fetchMember(user);
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchMember(session.user).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        (async () => {
          await fetchMember(session.user);
        })();
      } else {
        setMember(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message, isAdmin: false };
    const adminFlag = data.user?.app_metadata?.is_admin === true;
    return { error: null, isAdmin: adminFlag };
  };

  const signUp = async (
    email: string,
    password: string,
    name: string,
    phone: string,
    birthday: string,
    referralCode: string
  ) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { error: error.message };
    if (!data.user) return { error: 'Sign up failed. Please try again.' };

    const code = generateReferralCode(name);
    const { error: memberError } = await supabase.from('members').insert({
      user_id: data.user.id,
      name,
      email,
      phone,
      tier: 'House Circle',
      points: 500,
      total_points: 500,
      referral_code: code,
      birthday: birthday || null,
    });

    if (memberError) return { error: memberError.message };

    const { data: newMember } = await supabase
      .from('members')
      .select('*')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (newMember) {
      await supabase.from('points_ledger').insert({
        member_id: newMember.id,
        points_change: 500,
        reason: 'Welcome bonus — Welcome to The Ember Circle!',
      });

      if (referralCode) {
        const { data: referrer } = await supabase
          .from('members')
          .select('id')
          .eq('referral_code', referralCode.toUpperCase())
          .maybeSingle();

        if (referrer) {
          await supabase.from('referrals').insert({
            referrer_id: referrer.id,
            referred_email: email,
            status: 'completed',
            points_awarded: 200,
          });
          await supabase.from('members')
            .update({ points: referrer.id })
            .eq('id', referrer.id);
          await supabase.from('points_ledger').insert({
            member_id: referrer.id,
            points_change: 200,
            reason: `Referral bonus — ${name} joined using your code`,
          });
        }
      }
    }

    return { error: null };
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setMember(null);
  };

  return (
    <AuthContext.Provider value={{ user, session, member, isAdmin, loading, signIn, signUp, signOut, refreshMember }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
