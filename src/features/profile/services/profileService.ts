import { User } from '@supabase/supabase-js';
import { supabase } from '@/shared/lib/supabase';
import { StudentProfile } from '../types';

export interface UpdateProfileInput {
  full_name: string;
  program: string;
  semester: number;
  avatar_id: string;
  avatar_url?: string | null;
  avatar_frame?: string | null;
}

const PROFILE_COLUMNS =
  'id, full_name, email, program, semester, avatar_id, avatar_url, avatar_frame, updated_at';

export async function fetchStudentProfile(
  userId: string
): Promise<StudentProfile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as StudentProfile | null;
}

export async function ensureStudentProfile(
  user: User
): Promise<StudentProfile | null> {
  const existing = await fetchStudentProfile(user.id);
  if (existing) {
    return existing;
  }

  const meta = user.user_metadata ?? {};
  const parsedSemester = Number(meta.semester);
  const semester =
    Number.isInteger(parsedSemester) && parsedSemester >= 1 && parsedSemester <= 10
      ? parsedSemester
      : 1;

  const fallbackProfile = {
    id: user.id,
    full_name:
      typeof meta.full_name === 'string' && meta.full_name.trim()
        ? meta.full_name.trim()
        : 'Estudiante',
    email: user.email ?? '',
    program:
      typeof meta.program === 'string' && meta.program.trim()
        ? meta.program.trim()
        : 'Sin definir',
    semester,
    avatar_id:
      typeof meta.avatar_id === 'string' && meta.avatar_id.trim()
        ? meta.avatar_id
        : 'avatar_1',
    avatar_frame: '#2563EB',
  };

  const { data, error } = await supabase
    .from('profiles')
    .upsert(fallbackProfile, { onConflict: 'id' })
    .select(PROFILE_COLUMNS)
    .single();

  if (error) {
    throw error;
  }

  return data as StudentProfile;
}

export async function updateStudentProfile(
  userId: string,
  input: UpdateProfileInput
): Promise<StudentProfile> {
  const payload: Record<string, unknown> = {
    full_name: input.full_name.trim(),
    program: input.program.trim(),
    semester: input.semester,
    avatar_id: input.avatar_id,
    updated_at: new Date().toISOString(),
  };

  if (input.avatar_url !== undefined) {
    payload.avatar_url = input.avatar_url;
  }
  if (input.avatar_frame !== undefined) {
    payload.avatar_frame = input.avatar_frame;
  }

  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select(PROFILE_COLUMNS)
    .single();

  if (error) {
    throw error;
  }

  return data as StudentProfile;
}

export async function uploadProfileAvatar(
  userId: string,
  localUri: string
): Promise<string> {
  const response = await fetch(localUri);
  const arrayBuffer = await response.arrayBuffer();

  const filePath = `${userId}/avatar.jpg`;
  const { error } = await supabase.storage
    .from('avatars')
    .upload(filePath, arrayBuffer, {
      contentType: 'image/jpeg',
      upsert: true,
    });

  if (error) {
    throw new Error(
      error.message.toLowerCase().includes('bucket')
        ? "Falta ejecutar la migración de foto de perfil (bucket 'avatars') en Supabase."
        : error.message
    );
  }

  const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
  return `${data.publicUrl}?t=${Date.now()}`;
}
