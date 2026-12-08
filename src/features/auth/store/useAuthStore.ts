import { Session, User } from '@supabase/supabase-js';
import * as Haptics from 'expo-haptics';
import { create } from 'zustand';
import { useAcademicStore } from '@/features/academic/store/useAcademicStore';
import { useFinanceStore } from '@/features/finance/store/useFinanceStore';
import {
  ensureStudentProfile,
  fetchStudentProfile,
  UpdateProfileInput,
  updateStudentProfile,
} from '@/features/profile/services/profileService';
import { StudentProfile } from '@/features/profile/types';
import { supabase } from '@/shared/lib/supabase';

export interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
  program: string;
  semester: number;
}

interface ActionResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
}

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: StudentProfile | null;
  isInitialized: boolean;
  isBusy: boolean;
  initialize: () => Promise<() => void>;
  signIn: (email: string, password: string) => Promise<ActionResult>;
  signUp: (input: SignUpInput) => Promise<ActionResult>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  saveProfile: (input: UpdateProfileInput) => Promise<ActionResult>;
}

function mapSupabaseAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos. Verifica tus datos.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Tu correo aún no ha sido confirmado en Supabase.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Este correo ya está en uso. Digita otro o inicia sesión.';
  }
  if (lower.includes('password should be at least')) {
    return 'La contraseña debe tener al menos 6 caracteres.';
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Sin conexión con el servidor. Revisa tu internet.';
  }
  return message;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  profile: null,
  isInitialized: false,
  isBusy: false,

  initialize: async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        let profile: StudentProfile | null = null;
        try {
          profile = await ensureStudentProfile(session.user);
        } catch {
          profile = null;
        }
        set({
          session,
          user: session.user,
          profile,
          isInitialized: true,
        });
      } else {
        set({
          session: null,
          user: null,
          profile: null,
          isInitialized: true,
        });
      }
    } catch {
      set({
        session: null,
        user: null,
        profile: null,
        isInitialized: true,
      });
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (nextSession?.user) {
        let nextProfile: StudentProfile | null = get().profile;
        try {
          nextProfile = await ensureStudentProfile(nextSession.user);
        } catch {
          // Keep existing or null if table isn't ready yet
        }
        set({
          session: nextSession,
          user: nextSession.user,
          profile: nextProfile,
        });
      } else {
        set({
          session: null,
          user: null,
          profile: null,
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  },

  signIn: async (email, password) => {
    set({ isBusy: true });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
      });

      if (error) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        return { ok: false, error: mapSupabaseAuthError(error.message) };
      }

      let profile: StudentProfile | null = null;
      if (data.user) {
        try {
          profile = await ensureStudentProfile(data.user);
        } catch {
          profile = null;
        }
      }

      set({
        session: data.session,
        user: data.user,
        profile,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return { ok: true };
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return {
        ok: false,
        error: err instanceof Error ? mapSupabaseAuthError(err.message) : 'Error al iniciar sesión.',
      };
    } finally {
      set({ isBusy: false });
    }
  },

  signUp: async (input) => {
    set({ isBusy: true });
    try {
      const { data, error } = await supabase.auth.signUp({
        email: input.email.trim().toLowerCase(),
        password: input.password,
        options: {
          data: {
            full_name: input.fullName.trim(),
            program: input.program.trim(),
            semester: input.semester,
            avatar_id: 'avatar_1',
          },
        },
      });

      if (error) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        return { ok: false, error: mapSupabaseAuthError(error.message) };
      }

      // When email confirmation is enabled, Supabase returns a user with an empty
      // identities array instead of an error when the email is already registered.
      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        return {
          ok: false,
          error: 'Este correo ya está en uso. Digita otro o inicia sesión.',
        };
      }

      if (!data.session) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        return {
          ok: true,
          needsEmailConfirmation: true,
        };
      }

      let profile: StudentProfile | null = null;
      if (data.user) {
        try {
          profile = await ensureStudentProfile(data.user);
        } catch {
          profile = {
            id: data.user.id,
            full_name: input.fullName.trim(),
            email: input.email.trim().toLowerCase(),
            program: input.program.trim(),
            semester: input.semester,
            avatar_id: 'avatar_1',
            updated_at: new Date().toISOString(),
          };
        }
      }

      set({
        session: data.session,
        user: data.user,
        profile,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return { ok: true };
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return {
        ok: false,
        error: err instanceof Error ? mapSupabaseAuthError(err.message) : 'No se pudo crear la cuenta.',
      };
    } finally {
      set({ isBusy: false });
    }
  },

  signOut: async () => {
    set({ isBusy: true });
    try {
      await supabase.auth.signOut();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
      useAcademicStore.getState().reset();
      useFinanceStore.getState().reset();
      set({ session: null, user: null, profile: null });
    } finally {
      set({ isBusy: false });
    }
  },

  refreshProfile: async () => {
    const user = get().user;
    if (!user) return;
    try {
      const profile = await fetchStudentProfile(user.id);
      if (profile) {
        set({ profile });
      }
    } catch {
      // Ignore silent refresh error
    }
  },

  saveProfile: async (input) => {
    const user = get().user;
    if (!user) {
      return { ok: false, error: 'No hay una sesión activa.' };
    }
    set({ isBusy: true });
    try {
      const updated = await updateStudentProfile(user.id, input);
      set({ profile: updated });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      return { ok: true };
    } catch (err) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'No se pudo actualizar el perfil.',
      };
    } finally {
      set({ isBusy: false });
    }
  },
}));
