import type { User } from '@supabase/supabase-js';
import type { Profile, UserRole } from '@/types/database.types';
import { createClient } from './server';

export interface CurrentUserContext {
  user: User;
  profile: Profile | null;
  roles: string[];
}

/**
 * Server-side helper to verify user identity against Supabase Auth.
 * Always calls getUser() rather than trusting unverified session tokens.
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  return user;
}

/**
 * Loads the verified auth user along with their profile and assigned roles.
 */
export async function getCurrentUserContext(): Promise<CurrentUserContext | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase.from('user_roles').select('role').eq('user_id', user.id),
  ]);

  const typedRoles = (roleRows ?? []) as Array<Pick<UserRole, 'role'>>;

  return {
    user,
    profile: (profile as Profile | null) ?? null,
    roles: typedRoles.map((r) => r.role),
  };
}
